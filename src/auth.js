/**
 * auth.js — Google OAuth2 flow for Google Tasks API
 *
 * Run this once to authorize the app:
 *   node src/auth.js
 *
 * It will open a browser URL, then wait for the code to be pasted.
 */

'use strict';

require('dotenv').config();

const { google } = require('googleapis');
const fs = require('fs');
const http = require('http');
const path = require('path');
const readline = require('readline');

const TOKEN_PATH = process.env.TOKEN_PATH
  ? path.resolve(process.env.TOKEN_PATH)
  : path.join(process.env.HOME || '.', '.gtasks-token.json');

const SCOPES = [
  'https://www.googleapis.com/auth/tasks.readonly',
];

/**
 * Build and return an authorized OAuth2 client.
 * If a saved token exists, uses it. Otherwise starts the auth flow.
 */
async function getAuthClient() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/oauth2callback';

  if (!clientId || !clientSecret) {
    throw new Error(
      'Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET.\n' +
      'Copy .env.example to .env and fill in your Google OAuth credentials.\n' +
      'See README.md for setup instructions.'
    );
  }

  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);

  // Try to load saved token
  if (fs.existsSync(TOKEN_PATH)) {
    const token = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
    oauth2Client.setCredentials(token);
    // Auto-refresh is handled by the library when the token is expired
    return oauth2Client;
  }

  // No saved token — run the auth flow
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent',
  });

  console.log('\n🔐 Authorization required.\n');
  console.log('Open this URL in your browser:\n');
  console.log('  ' + authUrl);
  console.log();

  const code = await promptForCode();
  const { tokens } = await oauth2Client.getToken(code.trim());
  oauth2Client.setCredentials(tokens);

  fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
  console.log(`\n✅ Token saved to ${TOKEN_PATH}\n`);

  return oauth2Client;
}

/**
 * Prompt the user to paste the authorization code from the browser.
 */
function promptForCode() {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.question('Paste the authorization code here: ', (code) => {
      rl.close();
      resolve(code);
    });
  });
}

module.exports = { getAuthClient };

// Allow running standalone: node src/auth.js
if (require.main === module) {
  getAuthClient()
    .then(() => console.log('✅ Authorization complete. You can now run: node src/index.js list'))
    .catch((err) => {
      console.error('❌ Auth failed:', err.message);
      process.exit(1);
    });
}
