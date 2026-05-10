const mongoose = require('mongoose');

const lineSchema = new mongoose.Schema({
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    quantity: { type: Number, required: true, min: 0 },
}, { _id: false });

const goodsReceiptSchema = new mongoose.Schema({
    grNumber: { type: String, required: true, unique: true },
    purchaseOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'PurchaseOrder', required: true },
    lines: [lineSchema],
    warehouse: { type: String, default: 'MAIN' },
}, { timestamps: true });

module.exports = mongoose.model('GoodsReceipt', goodsReceiptSchema);
