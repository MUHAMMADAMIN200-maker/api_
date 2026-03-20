const admin = require('firebase-admin');

try {
    const serviceAccount = require('./serviceAccountKey.json');
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
    console.log('Firebase Admin initialized successfully');
} catch (error) {
    console.warn('Firebase Admin Warning: Please add serviceAccountKey.json to /server/config/ to enable Google Logins.');
}

module.exports = admin;
