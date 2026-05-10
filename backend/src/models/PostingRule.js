const mongoose = require('mongoose');

const postingRuleSchema = new mongoose.Schema({
    documentType: {
        type: String,
        enum: ['APInvoice', 'ARInvoice', 'GoodsReceipt', 'Delivery', 'Manual'],
        required: true,
    },
    description: { type: String, default: '' },
    debitAccount: { type: mongoose.Schema.Types.ObjectId, ref: 'GLAccount', required: true },
    creditAccount: { type: mongoose.Schema.Types.ObjectId, ref: 'GLAccount', required: true },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

postingRuleSchema.index({ documentType: 1, isActive: 1 });

module.exports = mongoose.model('PostingRule', postingRuleSchema);
