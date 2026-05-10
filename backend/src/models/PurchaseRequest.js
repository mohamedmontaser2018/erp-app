const mongoose = require('mongoose');

const lineSchema = new mongoose.Schema({
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    quantity: { type: Number, required: true, min: 0 },
    estimatedPrice: { type: Number, required: true, min: 0 },
}, { _id: false });

const approvalSchema = new mongoose.Schema({
    action: { type: String, enum: ['submit', 'approve', 'reject'], required: true },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    at: { type: Date, default: Date.now },
    note: { type: String, default: '' },
}, { _id: false });

const purchaseRequestSchema = new mongoose.Schema({
    prNumber: { type: String, required: true, unique: true },
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    department: { type: String, default: 'General' },
    status: {
        type: String,
        enum: ['draft', 'submitted', 'approved', 'rejected', 'converted_to_po'],
        default: 'draft',
    },
    lines: [lineSchema],
    approvalTrail: [approvalSchema],
}, { timestamps: true });

module.exports = mongoose.model('PurchaseRequest', purchaseRequestSchema);
