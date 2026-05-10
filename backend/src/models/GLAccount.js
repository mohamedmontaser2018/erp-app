const mongoose = require('mongoose');

const glAccountSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true },
    type: { type: String, enum: ['asset', 'liability', 'equity', 'revenue', 'expense'], required: true },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

glAccountSchema.index({ code: 'text', name: 'text' });

module.exports = mongoose.model('GLAccount', glAccountSchema);
