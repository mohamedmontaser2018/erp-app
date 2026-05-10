const express = require('express');
const Item = require('../models/Item');
const Supplier = require('../models/Supplier');
const Customer = require('../models/Customer');
const BOM = require('../models/BOM');
const { protect } = require('../middleware/auth');
const { mirrorDoc } = require('../services/firestoreMirror');

const router = express.Router();

router.get('/items', protect, async (_req, res) => res.json(await Item.find().sort({ createdAt: -1 })));
router.post('/items', protect, async (req, res) => {
    const doc = await Item.create(req.body);
    await mirrorDoc('items', doc._id, doc.toObject());
    res.status(201).json(doc);
});

router.get('/suppliers', protect, async (_req, res) => res.json(await Supplier.find().sort({ createdAt: -1 })));
router.post('/suppliers', protect, async (req, res) => {
    const doc = await Supplier.create(req.body);
    await mirrorDoc('suppliers', doc._id, doc.toObject());
    res.status(201).json(doc);
});

router.get('/customers', protect, async (_req, res) => res.json(await Customer.find().sort({ createdAt: -1 })));
router.post('/customers', protect, async (req, res) => {
    const doc = await Customer.create(req.body);
    await mirrorDoc('customers', doc._id, doc.toObject());
    res.status(201).json(doc);
});

router.get('/boms', protect, async (_req, res) => res.json(await BOM.find().populate('productItem components.item').sort({ createdAt: -1 })));
router.post('/boms', protect, async (req, res) => {
    const doc = await BOM.create(req.body);
    await mirrorDoc('boms', doc._id, doc.toObject());
    res.status(201).json(doc);
});

module.exports = router;
