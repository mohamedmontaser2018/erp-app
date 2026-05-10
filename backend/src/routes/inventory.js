const express = require('express');
const InventoryMovement = require('../models/InventoryMovement');
const Item = require('../models/Item');
const { protect } = require('../middleware/auth');
const { mirrorDoc } = require('../services/firestoreMirror');

const router = express.Router();

router.get('/movements', protect, async (_req, res) => {
    const data = await InventoryMovement.find().populate('item').sort({ createdAt: -1 }).limit(300);
    res.json(data);
});

router.post('/transactions', protect, async (req, res) => {
    const { item, quantity, warehouse, note, movementType = 'adjustment' } = req.body;
    if (!['receipt', 'issue', 'adjustment', 'transfer', 'production_receipt', 'production_issue'].includes(movementType)) {
        return res.status(400).json({ message: 'Invalid movement type' });
    }
    const normalizedQty = movementType === 'issue' || movementType === 'production_issue'
        ? -Math.abs(Number(quantity || 0))
        : Number(quantity || 0);
    const doc = await InventoryMovement.create({
        item,
        quantity: normalizedQty,
        movementType,
        warehouse: warehouse || 'MAIN',
        note: note || '',
        referenceType: 'ManualTransaction',
    });
    await mirrorDoc('inventory_movements', doc._id, doc.toObject());
    res.status(201).json(doc);
});

router.post('/adjustments', protect, async (req, res) => {
    const { item, quantity, warehouse, note } = req.body;
    const doc = await InventoryMovement.create({
        item,
        quantity: Number(quantity || 0),
        movementType: 'adjustment',
        warehouse: warehouse || 'MAIN',
        note: note || '',
        referenceType: 'ManualAdjustment',
    });
    await mirrorDoc('inventory_movements', doc._id, doc.toObject());
    res.status(201).json(doc);
});

router.get('/stock', protect, async (_req, res) => {
    const stock = await InventoryMovement.aggregate([
        { $group: { _id: '$item', onHand: { $sum: '$quantity' } } },
    ]);

    const items = await Item.find({ _id: { $in: stock.map((s) => s._id) } });
    const map = new Map(items.map((i) => [String(i._id), i]));

    res.json(stock.map((s) => ({
        itemId: s._id,
        sku: map.get(String(s._id))?.sku,
        name: map.get(String(s._id))?.name,
        onHand: s.onHand,
    })));
});

module.exports = router;
