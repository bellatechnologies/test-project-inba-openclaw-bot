# gtasks — Google Tasks CLI

A command-line tool that fetches your tasks from the Google Tasks API and prints them to the terminal.

```
📋 My Tasks
  ──────────
  ☐ Buy groceries  (18 Apr 2026 [Today])
  ☐ Review PR #42
  ✓ Send invoice

── 3 task(s) across 1 list(s) ──
```

---

## Tech Stack

**Language:** Node.js

**Rationale:** Node.js was chosen because:
- The Google Tasks API has a first-party Node.js client (`googleapis`) that handles OAuth2, token refresh, and API versioning automatically.
- No compilation step — runs immediately with `node`.
- Lightweight for a CLI: no framework overhead, minimal dependencies.
- JavaScript is expressive enough for terminal output formatting (ANSI codes, async/await).

**Dependencies:**
- [`googleapis`](https://www.npmjs.com/package/googleapis) — Official Google API client (Tasks, OAuth2)
- [`dotenv`](https://www.npmjs.com/package/dotenv) — Load credentials from `.env` file

---

## Prerequisites

- Node.js ≥ 16
- A Google Cloud project with the **Google Tasks API** enabled
- OAuth2 credentials (client ID + secret)

---

## Setup

### 1. Enable the Google Tasks API

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Navigate to **APIs & Services → Library**
4. Search for **"Google Tasks API"** and click **Enable**

### 2. Create OAuth2 Credentials

1. Go to **APIs & Services → Credentials**
2. Click **Create Credentials → OAuth client ID**
3. Application type: **Desktop app** (or Web app if you set a redirect URI)
4. Download the credentials JSON — you'll need `client_id` and `client_secret`

### 3. Configure the App

```bash
cp .env.example .env
```

Edit `.env` and fill in your credentials:

```env
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth2callback
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Authorize

```bash
node src/index.js auth
```

This will print a URL. Open it in your browser, sign in with your Google account, and paste the authorization code back into the terminal.

The token is saved to `~/.gtasks-token.json` and reused automatically on future runs.

---

## Usage

```bash
# List all tasks (default command)
node src/index.js list

# Or just:
node src/index.js

# Show help
node src/index.js --help
```

### Output

Tasks are grouped by list. Pending tasks appear first; completed tasks are shown dimmed at the bottom. Overdue tasks are flagged.

---

## Project Structure

```
src/
├── index.js    — CLI entry point and command routing
├── auth.js     — Google OAuth2 flow and token management
├── tasks.js    — Google Tasks API client (data layer)
└── display.js  — Terminal output formatting (presentation layer)
```

Each file has a single responsibility:
- `auth.js` handles credentials and token lifecycle
- `tasks.js` handles all API calls — no display logic
- `display.js` handles all output — no API calls
- `index.js` wires them together and routes commands

---

## Version Control

This project follows the **[nvie Git branching model](https://nvie.com/posts/a-successful-git-branching-model/)**:

- `main` — stable, production-ready code
- `develop` — integration branch for features
- `feature/*` — individual feature branches, branched from `develop`
- `release/*` — release preparation branches
- `hotfix/*` — urgent fixes branched from `main`

Commit messages follow the **[Conventional Commits](https://www.conventionalcommits.org/)** specification:

```
feat: add task list filtering by status
fix: handle expired OAuth token gracefully
chore: update googleapis dependency
docs: improve setup instructions in README
```

---

## License

MIT
