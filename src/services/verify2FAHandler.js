const { getSeed } = require('./seedService');
const { verifyTotp } = require('../crypto/totp');

async function verify2FAHandler(req, res) {
  try {
    const { code } = req.body || {};
    if (!code) {
      return res.status(400).json({ error: 'Missing code' });
    }

    const seedHex = getSeed();
    if (!seedHex) {
      return res.status(500).json({ error: 'Seed not decrypted yet' });
    }

    const valid = verifyTotp(seedHex, code, 1);

    return res.json({ valid });
  } catch (err) {
    console.error('verify-2fa error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = verify2FAHandler;
