const fs = require('fs');
const path = require('path');
const { getSeed } = require('../src/services/seedService');
const { generateTotp } = require('../src/crypto/totp');

const LOG_FILE = '/cron/last_code.txt';

function logLine(line) {
  fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
  fs.appendFileSync(LOG_FILE, line + '\n', 'utf8');
  console.log(line);
}

function formatTimestamp(date) {
  const pad = (n) => n.toString().padStart(2, '0');
  const year = date.getUTCFullYear();
  const month = pad(date.getUTCMonth() + 1);
  const day = pad(date.getUTCDate());
  const hour = pad(date.getUTCHours());
  const minute = pad(date.getUTCMinutes());
  const second = pad(date.getUTCSeconds());
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

function main() {
  try {
    const seedHex = getSeed();

    if (!seedHex) {
      logLine('Seed not decrypted yet');
      return;
    }

    const code = generateTotp(seedHex);
    const ts = formatTimestamp(new Date());
    const line = `${ts} - 2FA Code: ${code}`;
    logLine(line);
  } catch (err) {
    console.error('cron error:', err.message || err);
  }
}

main();
