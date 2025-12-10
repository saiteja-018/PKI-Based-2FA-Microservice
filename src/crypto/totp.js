const crypto = require('crypto');

const TIME_STEP = 30; // seconds
const DIGITS = 6;

// RFC4648 base32 alphabet without padding
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function bufferToBase32(buf) {
  let bits = '';
  for (const byte of buf) {
    bits += byte.toString(2).padStart(8, '0');
  }

  let base32 = '';
  for (let i = 0; i < bits.length; i += 5) {
    const chunk = bits.slice(i, i + 5);
    if (chunk.length < 5) {
      const padded = chunk.padEnd(5, '0');
      base32 += BASE32_ALPHABET[parseInt(padded, 2)];
    } else {
      base32 += BASE32_ALPHABET[parseInt(chunk, 2)];
    }
  }

  return base32;
}

function base32ToBuffer(base32) {
  let bits = '';
  for (const char of base32) {
    const idx = BASE32_ALPHABET.indexOf(char.toUpperCase());
    if (idx === -1) {
      throw new Error('Invalid base32 character');
    }
    bits += idx.toString(2).padStart(5, '0');
  }

  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    const byte = bits.slice(i, i + 8);
    bytes.push(parseInt(byte, 2));
  }

  return Buffer.from(bytes);
}

function hexToBase32(hexStr) {
  const buf = Buffer.from(hexStr, 'hex');
  return bufferToBase32(buf);
}

function hotpFromKey(keyBuf, counter, digits = DIGITS) {
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeBigUInt64BE(BigInt(counter));

  const hmac = crypto.createHmac('sha1', keyBuf);
  hmac.update(counterBuf);
  const hmacResult = hmac.digest();

  const offset = hmacResult[hmacResult.length - 1] & 0x0f;
  const code =
    ((hmacResult[offset] & 0x7f) << 24) |
    ((hmacResult[offset + 1] & 0xff) << 16) |
    ((hmacResult[offset + 2] & 0xff) << 8) |
    (hmacResult[offset + 3] & 0xff);

  return (code % 10 ** digits).toString().padStart(digits, '0');
}

function generateTotp(seedHex, timestampMs = Date.now()) {
  // Spec: convert 64-char hex seed to base32 first
  const base32 = hexToBase32(seedHex);
  const key = base32ToBuffer(base32);

  const counter = Math.floor(timestampMs / 1000 / TIME_STEP);
  return hotpFromKey(key, counter, DIGITS);
}

function verifyTotp(seedHex, code, window = 1, timestampMs = Date.now()) {
  const base32 = hexToBase32(seedHex);
  const key = base32ToBuffer(base32);
  const currentCounter = Math.floor(timestampMs / 1000 / TIME_STEP);

  for (let offset = -window; offset <= window; offset += 1) {
    const candidate = hotpFromKey(key, currentCounter + offset, DIGITS);
    if (candidate === code) {
      return true;
    }
  }

  return false;
}

function secondsRemainingInStep(timestampMs = Date.now()) {
  const elapsed = Math.floor(timestampMs / 1000) % TIME_STEP;
  return TIME_STEP - elapsed;
}

module.exports = {
  generateTotp,
  verifyTotp,
  secondsRemainingInStep,
  hexToBase32
};
