const mongoose = require('mongoose');

const lineSchema = new mongoose.Schema({
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    quantity: { type: Number, required: true, min: 0 },
}, { _id: false });

const deliverySchema = new mongoose.Schema({
    deliveryNumber: { type: String, required: true, unique: true },
    salesOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder', required: true },
    lines: [lineSchema],
    status: { type: String, enum: ['picking', 'shipped', 'delivered'], default: 'picking' },
    warehouse: { type: String, default: 'MAIN' },
}, { timestamps: true });

module.exports = mongoose.model('Delivery', deliverySchema);
