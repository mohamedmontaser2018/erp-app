const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { mirrorDoc } = require('../services/firestoreMirror');

const router = express.Router();

function signToken(id) {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
}

router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ message: 'User already exists' });
        const user = await User.create({ name, email, password, role: role || 'buyer' });
        await mirrorDoc('users', user._id, user.toObject());
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            themePreference: user.themePreference,
            token: signToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email }).select('+password');
        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            themePreference: user.themePreference,
            token: signToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/me', protect, (req, res) => {
    res.json(req.user);
});

router.put('/preferences/theme', protect, async (req, res) => {
    try {
        const { themePreference } = req.body;
        if (!['system', 'light', 'dark'].includes(themePreference)) {
            return res.status(400).json({ message: 'Invalid theme preference' });
        }
        const user = await User.findByIdAndUpdate(req.user._id, { themePreference }, { new: true }).select('-password');
        await mirrorDoc('users', user._id, user.toObject());
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
