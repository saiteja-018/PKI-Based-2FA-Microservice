const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PRIVATE_KEY_PATH =
  process.env.STUDENT_PRIVATE_KEY_PATH ||
  path.join(__dirname, '..', '..', 'student_private.pem');

function decryptSeed(encryptedSeedB64) {
  // Defensive: ensure we operate on a string input
  if (typeof encryptedSeedB64 !== 'string') {
    encryptedSeedB64 = String(encryptedSeedB64 || '');
  }
  const privateKeyPem = fs.readFileSync(PRIVATE_KEY_PATH, 'utf8');

  const buffer = Buffer.from(encryptedSeedB64, 'base64');

  const decrypted = crypto.privateDecrypt(
    {
      key: privateKeyPem,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: 'sha256'
    },
    buffer
  );

  // Expect a UTF-8 64-char hex string payload
  const seedHex = decrypted.toString('utf8').trim();
  if (seedHex.length !== 64) {
    throw new Error(`Unexpected seed length: ${seedHex.length}`);
  }

  if (!/^[0-9a-f]{64}$/.test(seedHex)) {
    throw new Error('Seed is not valid lowercase hex');
  }

  return seedHex;
}

module.exports = {
  decryptSeed
};
