const { getSeed } = require('./seedService');
const { generateTotp, secondsRemainingInStep } = require('../crypto/totp');

async function generate2FAHandler(req, res) {
  try {
    const seedHex = getSeed();
    if (!seedHex) {
      return res.status(500).json({ error: 'Seed not decrypted yet' });
    }

    const code = generateTotp(seedHex);
    const valid_for = secondsRemainingInStep();

    return res.json({ code, valid_for });
  } catch (err) {
    console.error('generate-2fa error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = generate2FAHandler;
