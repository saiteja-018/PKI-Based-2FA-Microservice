const { decryptSeed } = require('../crypto/rsa');
const { saveSeed } = require('./seedService');

async function decryptSeedHandler(req, res) {
  try {
    const { encrypted_seed } = req.body || {};
    if (!encrypted_seed) {
      return res.status(400).json({ error: 'encrypted_seed is required' });
    }

    const seedHex = decryptSeed(encrypted_seed);
    saveSeed(seedHex);

    return res.json({ status: 'ok' });
  } catch (err) {
    console.error('decrypt-seed error:', err);
    return res.status(500).json({ error: 'Decryption failed' });
  }
}

module.exports = decryptSeedHandler;
