// make_commit_proof.js
// Generate commit proof:
// 1. Get latest commit hash from git
// 2. Sign with student_private.pem using RSA-PSS SHA-256 (max salt length)
// 3. Encrypt signature with instructor_public.pem using RSA-OAEP SHA-256
// 4. Print commit hash + base64 encrypted signature

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

// ---- 1. Get latest commit hash ----
function getLatestCommitHash() {
  const output = execSync('git log -1 --format=%H').toString().trim();
  if (!/^[0-9a-f]{40}$/.test(output)) {
    throw new Error(`Invalid commit hash: ${output}`);
  }
  return output;
}

// ---- 2. Load keys ----
function loadKeys() {
  const studentPrivatePath = path.join(__dirname, 'student_private.pem');
  const instructorPublicPath = path.join(__dirname, 'instructor_public.pem');

  if (!fs.existsSync(studentPrivatePath)) {
    throw new Error('student_private.pem not found in project root');
  }
  if (!fs.existsSync(instructorPublicPath)) {
    throw new Error('instructor_public.pem not found in project root');
  }

  const studentPrivateKey = fs.readFileSync(studentPrivatePath, 'utf8');
  const instructorPublicKey = fs.readFileSync(instructorPublicPath, 'utf8');

  return { studentPrivateKey, instructorPublicKey };
}

// ---- 3. Sign commit hash with RSA-PSS SHA-256 ----
function signCommitHash(commitHash, privateKeyPem) {
  // IMPORTANT: sign ASCII string of the hash, not hex bytes
  const data = Buffer.from(commitHash, 'utf8');

  const signature = crypto.sign('sha256', data, {
    key: privateKeyPem,
    padding: crypto.constants.RSA_PKCS1_PSS_PADDING,
    saltLength: crypto.constants.RSA_PSS_SALTLEN_MAX_SIGN,
  });

  return signature; // Buffer
}

// ---- 4. Encrypt signature with instructor public key using RSA-OAEP SHA-256 ----
function encryptSignature(signatureBuffer, instructorPublicPem) {
  const ciphertext = crypto.publicEncrypt(
    {
      key: instructorPublicPem,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: 'sha256',
    },
    signatureBuffer
  );

  return ciphertext; // Buffer
}

// ---- Main ----
function main() {
  try {
    console.log('Generating commit proof...');

    const commitHash = getLatestCommitHash();
    console.log('Latest commit hash:', commitHash);

    const { studentPrivateKey, instructorPublicKey } = loadKeys();

    const signature = signCommitHash(commitHash, studentPrivateKey);
    console.log('Signature length (bytes):', signature.length);

    const encryptedSignature = encryptSignature(signature, instructorPublicKey);
    const encryptedSignatureB64 = encryptedSignature.toString('base64');

    console.log('\n===== COMMIT PROOF =====');
    console.log('Commit Hash:');
    console.log(commitHash);
    console.log('\nEncrypted Signature (Base64, SINGLE LINE):');
    console.log(encryptedSignatureB64);
    console.log('========================\n');

    console.log('Copy the commit hash and encrypted signature into your submission.');
  } catch (err) {
    console.error('Error generating commit proof:');
    console.error(err.message);
    process.exit(1);
  }
}

main();
