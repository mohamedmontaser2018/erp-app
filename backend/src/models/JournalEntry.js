const mongoose = require('mongoose');

const lineSchema = new mongoose.Schema({
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'GLAccount', required: true },
    debit: { type: Number, default: 0, min: 0 },
    credit: { type: Number, default: 0, min: 0 },
    costCenter: { type: String, default: 'GENERAL' },
    memo: { type: String, default: '' },
}, { _id: false });

const journalEntrySchema = new mongoose.Schema({
    entryNumber: { type: String, required: true, unique: true },
    postingDate: { type: Date, default: Date.now },
    referenceType: { type: String, default: '' },
    referenceId: { type: mongoose.Schema.Types.ObjectId, default: null },
    description: { type: String, default: '' },
    lines: [lineSchema],
    status: { type: String, enum: ['draft', 'posted'], default: 'posted' },
}, { timestamps: true });

module.exports = mongoose.model('JournalEntry', journalEntrySchema);
