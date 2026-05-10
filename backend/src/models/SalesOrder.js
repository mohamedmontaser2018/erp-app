const mongoose = require('mongoose');

const lineSchema = new mongoose.Schema({
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    quantity: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
}, { _id: false });

const salesOrderSchema = new mongoose.Schema({
    soNumber: { type: String, required: true, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    status: { type: String, enum: ['draft', 'confirmed', 'partially_delivered', 'delivered', 'closed'], default: 'draft' },
    lines: [lineSchema],
    currency: { type: String, default: 'USD' },
    promisedDate: { type: Date, default: null },
}, { timestamps: true });

salesOrderSchema.index({ soNumber: 'text' });

module.exports = mongoose.model('SalesOrder', salesOrderSchema);
