const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    sku: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    uom: { type: String, default: 'EA' },
    standardCost: { type: Number, default: 0 },
    salesPrice: { type: Number, default: 0 },
    reorderPoint: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

itemSchema.index({ sku: 'text', name: 'text', description: 'text' });

module.exports = mongoose.model('Item', itemSchema);
