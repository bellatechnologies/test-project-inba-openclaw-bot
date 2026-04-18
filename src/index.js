#!/usr/bin/env node

/**
 * gtasks — Fetch and display Google Tasks in the terminal
 *
 * Usage:
 *   node src/index.js list        # List all tasks (default)
 *   node src/index.js auth        # Run OAuth authorization flow
 *   node src/index.js --help      # Show help
 */

'use strict';

require('dotenv').config();

const { getAuthClient } = require('./auth');
const { fetchAllTasks } = require('./tasks');
const { renderAllTasks } = require('./display');

const COMMANDS = {
  list: cmdList,
  auth: cmdAuth,
  '--help': cmdHelp,
  '-h': cmdHelp,
  help: cmdHelp,
};

async function cmdList() {
  try {
    const auth = await getAuthClient();
    const allTasks = await fetchAllTasks(auth);
    renderAllTasks(allTasks);
  } catch (err) {
    if (err.message.includes('GOOGLE_CLIENT_ID') || err.message.includes('GOOGLE_CLIENT_SECRET')) {
      console.error('\n❌ Setup required:', err.message);
    } else if (err.code === 'ENOENT' && err.path && err.path.includes('token')) {
      console.error('\n❌ Not authorized yet. Run: node src/index.js auth\n');
    } else {
      console.error('\n❌ Error:', err.message);
      if (process.env.DEBUG) console.error(err.stack);
    }
    process.exit(1);
  }
}

async function cmdAuth() {
  const { getAuthClient } = require('./auth');
  try {
    await getAuthClient();
  } catch (err) {
    console.error('❌ Auth failed:', err.message);
    process.exit(1);
  }
}

function cmdHelp() {
  console.log(`
gtasks — Google Tasks CLI

Usage:
  node src/index.js [command]

Commands:
  list       Fetch and display all tasks (default)
  auth       Authorize with Google (run once during setup)
  help       Show this help message

Setup:
  1. Copy .env.example to .env
  2. Fill in GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
  3. Run: node src/index.js auth
  4. Run: node src/index.js list

See README.md for full setup instructions.
`);
}

// Entry point
const command = process.argv[2] || 'list';
const handler = COMMANDS[command];

if (!handler) {
  console.error(`❌ Unknown command: "${command}". Run with --help for usage.`);
  process.exit(1);
}

handler();
