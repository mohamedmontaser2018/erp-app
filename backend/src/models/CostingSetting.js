const mongoose = require('mongoose');

const costingSettingSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true, default: 'default' },
    method: { type: String, enum: ['FIFO', 'AVG', 'STANDARD'], default: 'AVG' },
    overheadRatePercent: { type: Number, default: 0, min: 0 },
    defaultCostCenter: { type: String, default: 'GENERAL' },
    autoPostAccounting: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('CostingSetting', costingSettingSchema);
