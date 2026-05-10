const express = require('express');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');
const { mirrorDoc } = require('../services/firestoreMirror');

const router = express.Router();

// Current profile
router.get('/profile', protect, async (req, res) => {
    res.json(req.user);
});

// Update current profile
router.put('/profile', protect, async (req, res) => {
    try {
        const { name, themePreference } = req.body;
        const update = {};
        if (name) update.name = name;
        if (themePreference && ['system', 'light', 'dark'].includes(themePreference)) {
            update.themePreference = themePreference;
        }
        const user = await User.findByIdAndUpdate(req.user._id, update, { new: true }).select('-password');
        await mirrorDoc('users', user._id, user.toObject());
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin: list users
router.get('/', protect, adminOnly, async (_req, res) => {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
});

// Admin: create user
router.post('/', protect, adminOnly, async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ message: 'Email already in use' });
        const user = await User.create({
            name,
            email,
            password: password || 'ChangeMe@123',
            role: role || 'buyer',
        });
        await mirrorDoc('users', user._id, user.toObject());
        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
