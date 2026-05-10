const express = require('express');
const { protect } = require('../middleware/auth');

const router = express.Router();

function buildSuggestions(prompt) {
    const text = (prompt || '').toLowerCase();
    const suggestions = [];

    if (text.includes('pr') || text.includes('purchase request')) {
        suggestions.push('Create PR: use Purchasing > PR section, then Submit for approval.');
        suggestions.push('Approval flow: submitted -> approved/rejected -> convert to PO.');
    }
    if (text.includes('po') || text.includes('purchase order')) {
        suggestions.push('Create PO from approved PR, then Submit/Approve PO before goods receipt.');
    }
    if (text.includes('inventory') || text.includes('stock')) {
        suggestions.push('Use Inventory transactions: receipt, issue, transfer, adjustment.');
    }
    if (text.includes('invoice') || text.includes('ar') || text.includes('ap')) {
        suggestions.push('Post AP/AR invoice then run accounting posting to create journal entry.');
    }
    if (text.includes('cost') || text.includes('costing')) {
        suggestions.push('Configure costing method (FIFO/AVG/STANDARD) and overhead in costing settings.');
    }
    if (text.includes('approve') || text.includes('approval')) {
        suggestions.push('Approval actions are available on PR and PO with audit trail.');
    }

    if (!suggestions.length) {
        suggestions.push('Try: "create PR", "approve PO", "inventory transfer", "post AP invoice".');
    }
    return suggestions;
}

router.post('/assist', protect, async (req, res) => {
    const { prompt } = req.body;
    const suggestions = buildSuggestions(prompt);
    res.json({
        prompt: prompt || '',
        reply: 'Here are recommended ERP actions based on your request.',
        suggestions,
    });
});

module.exports = router;
