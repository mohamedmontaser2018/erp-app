const mongoose = require('mongoose');

const lineSchema = new mongoose.Schema({
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    quantity: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
}, { _id: false });

const approvalSchema = new mongoose.Schema({
    action: { type: String, enum: ['submit', 'approve', 'reject'], required: true },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    at: { type: Date, default: Date.now },
    note: { type: String, default: '' },
}, { _id: false });

const purchaseOrderSchema = new mongoose.Schema({
    poNumber: { type: String, required: true, unique: true },
    purchaseRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'PurchaseRequest', default: null },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
    status: {
        type: String,
        enum: ['draft', 'submitted', 'approved', 'rejected', 'partially_received', 'received', 'closed'],
        default: 'draft',
    },
    lines: [lineSchema],
    currency: { type: String, default: 'USD' },
    expectedDate: { type: Date, default: null },
    approvalTrail: [approvalSchema],
}, { timestamps: true });

purchaseOrderSchema.index({ poNumber: 'text' });

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);
