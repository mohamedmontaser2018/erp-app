const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    creditLimit: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

customerSchema.index({ code: 'text', name: 'text' });

module.exports = mongoose.model('Customer', customerSchema);
