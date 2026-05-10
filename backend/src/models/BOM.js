const mongoose = require('mongoose');

const componentSchema = new mongoose.Schema({
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    quantity: { type: Number, required: true, min: 0 },
}, { _id: false });

const bomSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true },
    productItem: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    components: [componentSchema],
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('BOM', bomSchema);
