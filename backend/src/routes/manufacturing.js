const express = require('express');
const WorkOrder = require('../models/WorkOrder');
const BOM = require('../models/BOM');
const InventoryMovement = require('../models/InventoryMovement');
const { protect } = require('../middleware/auth');
const { mirrorDoc } = require('../services/firestoreMirror');

const router = express.Router();

router.get('/work-orders', protect, async (_req, res) => {
    const data = await WorkOrder.find().populate({
        path: 'bom',
        populate: [{ path: 'productItem' }, { path: 'components.item' }],
    }).sort({ createdAt: -1 });
    res.json(data);
});

router.post('/work-orders', protect, async (req, res) => {
    const doc = await WorkOrder.create({
        ...req.body,
        woNumber: req.body.woNumber || `WO-${Date.now()}`,
    });
    await mirrorDoc('work_orders', doc._id, doc.toObject());
    res.status(201).json(doc);
});

router.post('/work-orders/:id/release', protect, async (req, res) => {
    const wo = await WorkOrder.findById(req.params.id).populate({
        path: 'bom',
        populate: { path: 'components.item' },
    });
    if (!wo) return res.status(404).json({ message: 'Work order not found' });

    for (const component of wo.bom.components) {
        await InventoryMovement.create({
            item: component.item._id,
            movementType: 'production_issue',
            quantity: -Math.abs(component.quantity * wo.quantityPlanned),
            referenceType: 'WorkOrder',
            referenceId: wo._id,
            warehouse: 'MAIN',
        });
    }

    wo.status = 'released';
    await wo.save();
    await mirrorDoc('work_orders', wo._id, wo.toObject());
    res.json(wo);
});

router.post('/work-orders/:id/complete', protect, async (req, res) => {
    const wo = await WorkOrder.findById(req.params.id).populate({
        path: 'bom',
        populate: { path: 'productItem' },
    });
    if (!wo) return res.status(404).json({ message: 'Work order not found' });

    await InventoryMovement.create({
        item: wo.bom.productItem._id,
        movementType: 'production_receipt',
        quantity: wo.quantityPlanned,
        referenceType: 'WorkOrder',
        referenceId: wo._id,
        warehouse: 'MAIN',
    });

    wo.status = 'completed';
    wo.quantityCompleted = wo.quantityPlanned;
    await wo.save();
    await mirrorDoc('work_orders', wo._id, wo.toObject());
    res.json(wo);
});

router.get('/boms', protect, async (_req, res) => {
    const boms = await BOM.find().populate('productItem components.item').sort({ createdAt: -1 });
    res.json(boms);
});

module.exports = router;
