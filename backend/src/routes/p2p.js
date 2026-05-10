const express = require('express');
const PurchaseRequest = require('../models/PurchaseRequest');
const PurchaseOrder = require('../models/PurchaseOrder');
const GoodsReceipt = require('../models/GoodsReceipt');
const APInvoice = require('../models/APInvoice');
const InventoryMovement = require('../models/InventoryMovement');
const { protect, adminOnly } = require('../middleware/auth');
const { mirrorDoc } = require('../services/firestoreMirror');

const router = express.Router();

// Purchase Requests (PR)
router.get('/purchase-requests', protect, async (_req, res) => {
    const rows = await PurchaseRequest.find()
        .populate('requester lines.item approvalTrail.by')
        .sort({ createdAt: -1 });
    res.json(rows);
});

router.post('/purchase-requests', protect, async (req, res) => {
    const pr = await PurchaseRequest.create({
        ...req.body,
        prNumber: req.body.prNumber || `PR-${Date.now()}`,
        requester: req.user._id,
        status: 'draft',
    });
    await mirrorDoc('purchase_requests', pr._id, pr.toObject());
    res.status(201).json(pr);
});

router.post('/purchase-requests/:id/submit', protect, async (req, res) => {
    const pr = await PurchaseRequest.findById(req.params.id);
    if (!pr) return res.status(404).json({ message: 'PR not found' });
    pr.status = 'submitted';
    pr.approvalTrail.push({ action: 'submit', by: req.user._id, note: req.body.note || '' });
    await pr.save();
    await mirrorDoc('purchase_requests', pr._id, pr.toObject());
    res.json(pr);
});

router.post('/purchase-requests/:id/approve', protect, adminOnly, async (req, res) => {
    const pr = await PurchaseRequest.findById(req.params.id);
    if (!pr) return res.status(404).json({ message: 'PR not found' });
    pr.status = req.body.approve === false ? 'rejected' : 'approved';
    pr.approvalTrail.push({
        action: req.body.approve === false ? 'reject' : 'approve',
        by: req.user._id,
        note: req.body.note || '',
    });
    await pr.save();
    await mirrorDoc('purchase_requests', pr._id, pr.toObject());
    res.json(pr);
});

router.get('/purchase-orders', protect, async (_req, res) => {
    const data = await PurchaseOrder.find().populate('purchaseRequest supplier lines.item approvalTrail.by').sort({ createdAt: -1 });
    res.json(data);
});

router.post('/purchase-orders', protect, async (req, res) => {
    if (req.body.purchaseRequest) {
        const pr = await PurchaseRequest.findById(req.body.purchaseRequest);
        if (!pr) return res.status(404).json({ message: 'PR not found' });
        if (pr.status !== 'approved') return res.status(400).json({ message: 'PR must be approved before PO creation' });
        pr.status = 'converted_to_po';
        await pr.save();
    }

    const po = await PurchaseOrder.create({
        ...req.body,
        poNumber: req.body.poNumber || `PO-${Date.now()}`,
        status: 'draft',
    });
    await mirrorDoc('purchase_orders', po._id, po.toObject());
    res.status(201).json(po);
});

router.post('/purchase-orders/:id/submit', protect, async (req, res) => {
    const po = await PurchaseOrder.findById(req.params.id);
    if (!po) return res.status(404).json({ message: 'PO not found' });
    po.status = 'submitted';
    po.approvalTrail.push({ action: 'submit', by: req.user._id, note: req.body.note || '' });
    await po.save();
    await mirrorDoc('purchase_orders', po._id, po.toObject());
    res.json(po);
});

router.post('/purchase-orders/:id/approve', protect, adminOnly, async (req, res) => {
    const po = await PurchaseOrder.findById(req.params.id);
    if (!po) return res.status(404).json({ message: 'PO not found' });
    po.status = req.body.approve === false ? 'rejected' : 'approved';
    po.approvalTrail.push({
        action: req.body.approve === false ? 'reject' : 'approve',
        by: req.user._id,
        note: req.body.note || '',
    });
    await po.save();
    await mirrorDoc('purchase_orders', po._id, po.toObject());
    res.json(po);
});

router.post('/goods-receipts', protect, async (req, res) => {
    const receipt = await GoodsReceipt.create({
        ...req.body,
        grNumber: req.body.grNumber || `GR-${Date.now()}`,
    });

    for (const line of receipt.lines) {
        await InventoryMovement.create({
            item: line.item,
            movementType: 'receipt',
            quantity: line.quantity,
            referenceType: 'GoodsReceipt',
            referenceId: receipt._id,
            warehouse: receipt.warehouse || 'MAIN',
        });
    }

    await PurchaseOrder.findByIdAndUpdate(receipt.purchaseOrder, { status: 'received' });
    await mirrorDoc('goods_receipts', receipt._id, receipt.toObject());
    res.status(201).json(receipt);
});

router.post('/ap-invoices', protect, async (req, res) => {
    const doc = await APInvoice.create({
        ...req.body,
        invoiceNumber: req.body.invoiceNumber || `AP-${Date.now()}`,
    });
    await mirrorDoc('ap_invoices', doc._id, doc.toObject());
    res.status(201).json(doc);
});

router.get('/ap-invoices', protect, async (_req, res) => {
    const data = await APInvoice.find().populate('supplier purchaseOrder').sort({ createdAt: -1 });
    res.json(data);
});

module.exports = router;
