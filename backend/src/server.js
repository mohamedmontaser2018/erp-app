const dotenv = require('dotenv');
const connectDB = require('./config/db');
require('./config/firebase');
const app = require('./app');

dotenv.config();

async function start() {
    try {
        await connectDB();
        const port = process.env.PORT || 7000;
        app.listen(port, () => console.log(`ERP API running on port ${port}`));
    } catch (error) {
        console.error('Startup failed:', error.message);
        process.exit(1);
    }
}

start();
