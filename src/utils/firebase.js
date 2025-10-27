const admin = require('firebase-admin');
const serviceAccount = require('../../firebase.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: '715111933759.appspot.com' // Ex: meusite.appspot.com
});

const bucket = admin.storage().bucket();

module.exports = bucket;
