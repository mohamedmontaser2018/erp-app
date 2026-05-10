const mongoose = require('mongoose');

const workOrderSchema = new mongoose.Schema({
    woNumber: { type: String, required: true, unique: true },
    bom: { type: mongoose.Schema.Types.ObjectId, ref: 'BOM', required: true },
    quantityPlanned: { type: Number, required: true, min: 0 },
    quantityCompleted: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['planned', 'released', 'in_progress', 'completed', 'closed'], default: 'planned' },
    plannedStartDate: { type: Date, default: null },
    plannedEndDate: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('WorkOrder', workOrderSchema);
