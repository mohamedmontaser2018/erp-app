const express = require('express');
const { protect } = require('../middleware/auth');
const GLAccount = require('../models/GLAccount');
const PostingRule = require('../models/PostingRule');
const JournalEntry = require('../models/JournalEntry');
const CostingSetting = require('../models/CostingSetting');
const APInvoice = require('../models/APInvoice');
const ARInvoice = require('../models/ARInvoice');
const { mirrorDoc } = require('../services/firestoreMirror');

const router = express.Router();

function nextEntryNumber() {
    return `JE-${Date.now()}`;
}

async function createJournalFromDocument(documentType, documentId) {
    let amount = 0;
    if (documentType === 'APInvoice') {
        const doc = await APInvoice.findById(documentId);
        if (!doc) throw new Error('AP invoice not found');
        amount = doc.amount;
    } else if (documentType === 'ARInvoice') {
        const doc = await ARInvoice.findById(documentId);
        if (!doc) throw new Error('AR invoice not found');
        amount = doc.amount;
    } else {
        throw new Error('Unsupported document type');
    }

    const rule = await PostingRule.findOne({ documentType, isActive: true });
    if (!rule) throw new Error(`No active posting rule for ${documentType}`);

    const costing = await CostingSetting.findOne({ key: 'default' });
    const costCenter = costing?.defaultCostCenter || 'GENERAL';

    const entry = await JournalEntry.create({
        entryNumber: nextEntryNumber(),
        referenceType: documentType,
        referenceId: documentId,
        description: `Auto posting for ${documentType}`,
        status: 'posted',
        lines: [
            { account: rule.debitAccount, debit: amount, credit: 0, costCenter, memo: `${documentType} debit` },
            { account: rule.creditAccount, debit: 0, credit: amount, costCenter, memo: `${documentType} credit` },
        ],
    });

    await mirrorDoc('journal_entries', entry._id, entry.toObject());
    return entry;
}

router.get('/accounts', protect, async (_req, res) => {
    const rows = await GLAccount.find().sort({ code: 1 });
    res.json(rows);
});

router.post('/accounts', protect, async (req, res) => {
    const row = await GLAccount.create(req.body);
    await mirrorDoc('gl_accounts', row._id, row.toObject());
    res.status(201).json(row);
});

router.get('/posting-rules', protect, async (_req, res) => {
    const rows = await PostingRule.find().populate('debitAccount creditAccount').sort({ createdAt: -1 });
    res.json(rows);
});

router.post('/posting-rules', protect, async (req, res) => {
    const row = await PostingRule.create(req.body);
    await mirrorDoc('posting_rules', row._id, row.toObject());
    res.status(201).json(row);
});

router.get('/costing-settings', protect, async (_req, res) => {
    let row = await CostingSetting.findOne({ key: 'default' });
    if (!row) row = await CostingSetting.create({ key: 'default' });
    res.json(row);
});

router.put('/costing-settings', protect, async (req, res) => {
    const row = await CostingSetting.findOneAndUpdate(
        { key: 'default' },
        { ...req.body, key: 'default' },
        { upsert: true, new: true }
    );
    await mirrorDoc('costing_settings', row._id, row.toObject());
    res.json(row);
});

router.get('/journal-entries', protect, async (_req, res) => {
    const rows = await JournalEntry.find().populate('lines.account').sort({ postingDate: -1, createdAt: -1 });
    res.json(rows);
});

router.post('/transactions/manual', protect, async (req, res) => {
    const { referenceType = 'Manual', referenceId = null, description = '', lines = [] } = req.body;
    if (!Array.isArray(lines) || lines.length < 2) {
        return res.status(400).json({ message: 'At least 2 lines required' });
    }
    const debit = lines.reduce((s, l) => s + Number(l.debit || 0), 0);
    const credit = lines.reduce((s, l) => s + Number(l.credit || 0), 0);
    if (debit <= 0 || credit <= 0 || Math.abs(debit - credit) > 0.001) {
        return res.status(400).json({ message: 'Debit and credit must balance and be > 0' });
    }
    const entry = await JournalEntry.create({
        entryNumber: nextEntryNumber(),
        postingDate: new Date(),
        referenceType,
        referenceId,
        description,
        status: 'posted',
        lines,
    });
    await mirrorDoc('journal_entries', entry._id, entry.toObject());
    res.status(201).json(entry);
});

router.post('/transactions/post-document', protect, async (req, res) => {
    try {
        const { documentType, documentId } = req.body;
        const entry = await createJournalFromDocument(documentType, documentId);
        res.status(201).json(entry);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
