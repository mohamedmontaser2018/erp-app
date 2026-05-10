const mongoose = require('mongoose');

const apInvoiceSchema = new mongoose.Schema({
    invoiceNumber: { type: String, required: true, unique: true },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
    purchaseOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'PurchaseOrder', default: null },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    status: { type: String, enum: ['open', 'paid', 'cancelled'], default: 'open' },
    dueDate: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('APInvoice', apInvoiceSchema);
