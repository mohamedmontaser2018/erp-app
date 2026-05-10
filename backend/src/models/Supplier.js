const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    paymentTermsDays: { type: Number, default: 30 },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

supplierSchema.index({ code: 'text', name: 'text' });

module.exports = mongoose.model('Supplier', supplierSchema);
