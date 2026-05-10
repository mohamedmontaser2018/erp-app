const express = require('express');
const { protect } = require('../middleware/auth');
const Item = require('../models/Item');
const Supplier = require('../models/Supplier');
const Customer = require('../models/Customer');
const PurchaseOrder = require('../models/PurchaseOrder');
const GoodsReceipt = require('../models/GoodsReceipt');
const APInvoice = require('../models/APInvoice');
const SalesOrder = require('../models/SalesOrder');
const Delivery = require('../models/Delivery');
const ARInvoice = require('../models/ARInvoice');
const InventoryMovement = require('../models/InventoryMovement');
const JournalEntry = require('../models/JournalEntry');
const PostingRule = require('../models/PostingRule');

const router = express.Router();

router.post('/full-cycle-demo', protect, async (_req, res) => {
    try {
        let item = await Item.findOne();
        let supplier = await Supplier.findOne();
        let customer = await Customer.findOne();

        if (!item || !supplier || !customer) {
            return res.status(400).json({
                message: 'Need at least one item, supplier, and customer before running full cycle',
            });
        }

        const qty = 5;
        const buyPrice = item.standardCost || 10;
        const sellPrice = item.salesPrice || 15;

        const po = await PurchaseOrder.create({
            poNumber: `PO-${Date.now()}`,
            supplier: supplier._id,
            status: 'approved',
            lines: [{ item: item._id, quantity: qty, price: buyPrice }],
        });

        const gr = await GoodsReceipt.create({
            grNumber: `GR-${Date.now()}`,
            purchaseOrder: po._id,
            warehouse: 'MAIN',
            lines: [{ item: item._id, quantity: qty }],
        });
        await InventoryMovement.create({
            item: item._id,
            movementType: 'receipt',
            quantity: qty,
            referenceType: 'GoodsReceipt',
            referenceId: gr._id,
            warehouse: 'MAIN',
        });

        const ap = await APInvoice.create({
            invoiceNumber: `AP-${Date.now()}`,
            supplier: supplier._id,
            purchaseOrder: po._id,
            amount: qty * buyPrice,
            status: 'open',
        });

        const so = await SalesOrder.create({
            soNumber: `SO-${Date.now()}`,
            customer: customer._id,
            status: 'confirmed',
            lines: [{ item: item._id, quantity: qty, price: sellPrice }],
        });

        const dl = await Delivery.create({
            deliveryNumber: `DL-${Date.now()}`,
            salesOrder: so._id,
            warehouse: 'MAIN',
            status: 'delivered',
            lines: [{ item: item._id, quantity: qty }],
        });
        await InventoryMovement.create({
            item: item._id,
            movementType: 'issue',
            quantity: -qty,
            referenceType: 'Delivery',
            referenceId: dl._id,
            warehouse: 'MAIN',
        });

        const ar = await ARInvoice.create({
            invoiceNumber: `AR-${Date.now()}`,
            customer: customer._id,
            salesOrder: so._id,
            amount: qty * sellPrice,
            status: 'open',
        });

        const apRule = await PostingRule.findOne({ documentType: 'APInvoice', isActive: true });
        const arRule = await PostingRule.findOne({ documentType: 'ARInvoice', isActive: true });
        const journalEntries = [];

        if (apRule) {
            journalEntries.push(await JournalEntry.create({
                entryNumber: `JE-${Date.now()}-AP`,
                referenceType: 'APInvoice',
                referenceId: ap._id,
                description: 'Auto AP posting',
                status: 'posted',
                lines: [
                    { account: apRule.debitAccount, debit: ap.amount, credit: 0, costCenter: 'GENERAL' },
                    { account: apRule.creditAccount, debit: 0, credit: ap.amount, costCenter: 'GENERAL' },
                ],
            }));
        }

        if (arRule) {
            journalEntries.push(await JournalEntry.create({
                entryNumber: `JE-${Date.now()}-AR`,
                referenceType: 'ARInvoice',
                referenceId: ar._id,
                description: 'Auto AR posting',
                status: 'posted',
                lines: [
                    { account: arRule.debitAccount, debit: ar.amount, credit: 0, costCenter: 'GENERAL' },
                    { account: arRule.creditAccount, debit: 0, credit: ar.amount, costCenter: 'GENERAL' },
                ],
            }));
        }

        res.status(201).json({
            message: 'Full cycle executed',
            po, goodsReceipt: gr, apInvoice: ap, so, delivery: dl, arInvoice: ar, journalEntries,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
