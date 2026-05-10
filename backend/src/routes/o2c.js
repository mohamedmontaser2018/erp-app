const express = require('express');
const SalesOrder = require('../models/SalesOrder');
const Delivery = require('../models/Delivery');
const ARInvoice = require('../models/ARInvoice');
const InventoryMovement = require('../models/InventoryMovement');
const { protect } = require('../middleware/auth');
const { mirrorDoc } = require('../services/firestoreMirror');

const router = express.Router();

router.get('/sales-orders', protect, async (_req, res) => {
    const data = await SalesOrder.find().populate('customer lines.item').sort({ createdAt: -1 });
    res.json(data);
});

router.post('/sales-orders', protect, async (req, res) => {
    const doc = await SalesOrder.create({
        ...req.body,
        soNumber: req.body.soNumber || `SO-${Date.now()}`,
    });
    await mirrorDoc('sales_orders', doc._id, doc.toObject());
    res.status(201).json(doc);
});

router.post('/deliveries', protect, async (req, res) => {
    const delivery = await Delivery.create({
        ...req.body,
        deliveryNumber: req.body.deliveryNumber || `DL-${Date.now()}`,
    });

    for (const line of delivery.lines) {
        await InventoryMovement.create({
            item: line.item,
            movementType: 'issue',
            quantity: -Math.abs(line.quantity),
            referenceType: 'Delivery',
            referenceId: delivery._id,
            warehouse: delivery.warehouse || 'MAIN',
        });
    }

    await SalesOrder.findByIdAndUpdate(delivery.salesOrder, { status: 'delivered' });
    await mirrorDoc('deliveries', delivery._id, delivery.toObject());
    res.status(201).json(delivery);
});

router.post('/ar-invoices', protect, async (req, res) => {
    const doc = await ARInvoice.create({
        ...req.body,
        invoiceNumber: req.body.invoiceNumber || `AR-${Date.now()}`,
    });
    await mirrorDoc('ar_invoices', doc._id, doc.toObject());
    res.status(201).json(doc);
});

router.get('/ar-invoices', protect, async (_req, res) => {
    const data = await ARInvoice.find().populate('customer salesOrder').sort({ createdAt: -1 });
    res.json(data);
});

module.exports = router;
