// make_seed_request.js
const fs = require('fs');
const path = require('path');

const studentId = '24p35a4231';
const githubRepoUrl = 'https://github.com/saiteja-018/PKI-Based-2FA-Microservice';

const publicKeyPath = path.join(__dirname, 'student_public.pem');
const publicKeyPem = fs.readFileSync(publicKeyPath, 'utf8');

// Convert real newlines to literal \n for JSON
const publicKeyOneLine = publicKeyPem.replace(/\r?\n/g, '\\n');

const payload = {
  student_id: studentId,
  github_repo_url: githubRepoUrl,
  public_key: publicKeyOneLine,
};

console.log(JSON.stringify(payload, null, 2));
