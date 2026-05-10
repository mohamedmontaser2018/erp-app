const express = require('express');
const { protect } = require('../middleware/auth');
const { liveSearch } = require('../services/searchService');

const router = express.Router();

router.get('/live', protect, async (req, res) => {
    try {
        const q = req.query.q || '';
        const results = await liveSearch(q);
        res.json(results);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
