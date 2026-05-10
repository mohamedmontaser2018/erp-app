const mongoose = require('mongoose');

const inventoryMovementSchema = new mongoose.Schema({
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    movementType: { type: String, enum: ['receipt', 'issue', 'adjustment', 'transfer', 'production_receipt', 'production_issue'], required: true },
    quantity: { type: Number, required: true },
    referenceType: { type: String, default: '' },
    referenceId: { type: mongoose.Schema.Types.ObjectId, default: null },
    warehouse: { type: String, default: 'MAIN' },
    note: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('InventoryMovement', inventoryMovementSchema);
