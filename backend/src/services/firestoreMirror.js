const admin = require('../config/firebase');

function isReady() {
    return Array.isArray(admin.apps) && admin.apps.length > 0;
}

async function mirrorDoc(collection, id, data) {
    if (!isReady()) return false;
    try {
        await admin.firestore().collection(collection).doc(String(id)).set({
            ...data,
            _id: String(id),
            mirroredAt: new Date().toISOString(),
        }, { merge: true });
        return true;
    } catch (error) {
        console.warn(`[Firestore Mirror] ${collection}/${id}:`, error.message);
        return false;
    }
}

module.exports = { mirrorDoc };
