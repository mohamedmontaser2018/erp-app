const dotenv = require('dotenv');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config();

async function run() {
    await connectDB();
    const email = 'admin@erp.com';
    const password = 'Admin@123456';
    let user = await User.findOne({ email }).select('+password');
    if (!user) {
        user = await User.create({
            name: 'ERP Admin',
            email,
            password,
            role: 'admin',
        });
        console.log('Admin created:', user.email);
    } else {
        user.role = 'admin';
        user.password = password;
        await user.save();
        console.log('Admin updated:', user.email);
    }
    process.exit(0);
}

run().catch((e) => {
    console.error(e);
    process.exit(1);
});
