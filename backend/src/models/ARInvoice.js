const mongoose = require('mongoose');

const arInvoiceSchema = new mongoose.Schema({
    invoiceNumber: { type: String, required: true, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    salesOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder', default: null },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    status: { type: String, enum: ['open', 'paid', 'cancelled'], default: 'open' },
    dueDate: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('ARInvoice', arInvoiceSchema);
