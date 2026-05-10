const admin = require('firebase-admin');

function initFirebase() {
    if (admin.apps.length) return admin;
    try {
        const serviceAccount = require('./firebase-adminsdk.json');
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
        });
        console.log('Firebase initialized');
    } catch (error) {
        console.warn('Firebase not initialized:', error.message);
    }
    return admin;
}

module.exports = initFirebase();
