# BotForge — Discord & Telegram Bot Developer Toolkit

<div align="center">

![BotForge Logo](assets/logo.svg)

### *"Design. Configure. Generate. Ship."*

A visual developer toolkit for designing Discord and Telegram bot projects, configuring permissions, designing embed messages, and generating production-ready code templates.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/Platforms-Discord%20%7C%20Telegram-5865F2)](https://github.com)
[![Runtime](https://img.shields.io/badge/Runtimes-Node.js%20%7C%20TypeScript%20%7C%20Python-38bdf8)](https://github.com)
[![GitHub Pages](https://img.shields.io/badge/Deployment-GitHub%20Pages%20Ready-10b981)](https://github.com)

</div>

---

## ⚡ Overview

**BotForge** is NOT a bot itself. It is a visual development platform built for developers to design bot architecture, configure subsystems, inspect permissions, design Discord UI components, and generate structured starter codebases with zero backend dependencies.

### 🌟 Core Highlights
- **AI Bot Architect & Assistant (NEW):** Integrated multi-provider AI engine supporting **Anthropic Claude** (`claude-3-5-sonnet`, `claude-3-5-haiku`, `claude-3-opus`), **OpenAI** (`gpt-4o`, `gpt-4o-mini`), and **OpenRouter** cloud models. Type any bot idea or command description in natural language (Arabic/English) to automatically generate full architectures, commands, and code fixes!
- **100% Client-Side:** Operates completely in the browser using Vanilla JavaScript, HTML5, and CSS3. Zero server uploads, API keys are kept securely in client `LocalStorage`.
- **Multi-Platform Support:** Full support for Discord (discord.js v14, TypeScript, Disnake) and Telegram (aiogram 3.x, Telegraf v4).
- **Interactive Visual Designers:** Real-time Discord message & embed designer, interactive button builder, and select menu architect.
- **Genuine Code Generation:** Every generator constructs meaningful, runnable source code, event handlers, command files, and database connectors.
- **Client-Side ZIP Export:** Export your entire generated project as a valid `.zip` archive directly from your browser.
- **LocalStorage Workspace:** Save, load, duplicate, and export projects without creating an account.

---

## 🚀 Key Features

### 1. 8-Step Multi-Step Project Builder
1. **Target Platform:** Discord vs. Telegram
2. **Language:** Node.js (JavaScript), TypeScript, or Python
3. **Framework Selection:** discord.js v14, TypeScript, Disnake, aiogram 3.x, or Telegraf v4
4. **Project Details:** Name, description, and command prefix
5. **Feature Matrix:** Moderation, Management, Support, Community, Utility, Fun, and Minecraft integrations
6. **Database Engine:** SQLite, PostgreSQL, MongoDB, or Flat JSON
7. **Structure Preview:** Real-time visual file tree inspection
8. **Generated Code Explorer:** Multi-file code browser with syntax highlighting, line numbers, individual file download, and full ZIP bundle export

### 2. Command Builders
- **Discord Slash Command Builder:** Define command names, descriptions, options, permissions, and ephemeral flags. Generates handler templates in JS, TS, or Python.
- **Telegram Command Builder:** Define commands, admin-only filters, descriptions, and callback handlers in aiogram 3.x or Telegraf.

### 3. Component & Embed Designers
- **Visual Embed Message Designer:** Live simulated Discord chat message rendering with color picker, author tags, thumbnail, multi-column fields, images, and footers. Instant discord.js v14 snippet and JSON export.
- **Action Row Button Builder:** Style Primary (Blurple), Secondary (Grey), Success (Green), Danger (Red), and Link buttons with custom IDs, emojis, and disabled states.
- **Select Menu Builder:** String select menus with custom placeholders, option arrays, emojis, and code generation.

### 4. Subsystem Architects
- **Moderation Suite:** Configure log channels, auto-muting, auto-banning thresholds, and anti-spam filters.
- **Ticket Desk:** Create interactive button-based support ticket channels with permissions and transcript support.
- **Welcome & Auto Role System:** Greeting cards, avatar rendering, and automated role assignment on member join.
- **Audit Logging System:** Event dispatchers for message deletes, edits, member leaves, and role modifications.

### 5. Developer Utilities
- **Permission Bitfield Calculator:** Visual checklist calculating Discord permission integers and generating valid OAuth2 bot invite links.
- **Database Schema Generator:** Instant DDL schemas for SQLite, PostgreSQL, and Mongoose document models.
- **Global Command Palette (Ctrl + K):** Instant search across all tools, templates, documentation, and commands.

---

## 📂 Project Structure

\`\`\`
botforge/
│
├── index.html                  # Main application entry point
├── README.md                   # Project documentation
├── LICENSE                     # MIT License
├── .gitignore                  # Git ignore rules
│
├── assets/
│   ├── favicon.svg             # Application favicon
│   ├── logo.svg                # Modern SVG brand identity
│   └── icons/                  # Icon assets
│
├── css/
│   ├── main.css                # CSS variables, typography, layouts, buttons, cards
│   ├── components.css          # Wizard, Discord simulator, code viewer, palette
│   ├── animations.css          # Keyframes, glow pulses, terminal typewriter
│   └── responsive.css          # Media queries for tablet & mobile drawer
│
├── data/
│   ├── platforms.json          # Discord & Telegram platform specifications
│   ├── frameworks.json         # Framework runtimes and dependencies
│   ├── features.json           # Categorized features catalog
│   ├── permissions.json        # Permission flags & bitfield metadata
│   ├── database.json           # Database drivers and config specs
│   └── templates.json          # 8 rich pre-configured project templates
│
└── js/
    ├── app.js                  # App lifecycle, dashboard metrics, terminal sim
    ├── router.js               # Client-side hash routing
    ├── storage.js              # LocalStorage workspace manager
    ├── generator.js            # Synthesizes project files and source code
    ├── project.js              # 8-step Project Wizard controller
    ├── templates.js            # Template library manager
    ├── preview.js              # Syntax highlighting & file tree explorer
    ├── export.js               # Single file & pure JS ZIP archiver
    ├── search.js               # Global Ctrl+K command palette
    ├── clipboard.js            # Safe copy utility with toast alerts
    └── tools/
        ├── discord.js          # Discord slash command generator
        ├── telegram.js         # Telegram command handler generator
        ├── embeds.js           # Discord embed visualizer & live simulator
        ├── buttons.js          # Button & Select Menu action row builder
        ├── commands.js         # Unified command creator
        ├── permissions.js      # Bitfield calculator & invite builder
        ├── moderation.js       # Moderation suite handler
        ├── tickets.js          # Support ticket channel handler
        ├── logging.js          # Audit logging dispatcher
        └── database.js         # Database schemas & connection snippets
\`\`\`

---

## 💻 Local Testing Instructions

Because BotForge is a zero-dependency static application, you can test it locally with any simple HTTP server:

### Option 1: Python HTTP Server (Recommended)
\`\`\`bash
# From the project root folder:
python -m http.server 8000
\`\`\`
Then open your browser to: [http://localhost:8000](http://localhost:8000)

### Option 2: Node.js (npx serve / live-server)
\`\`\`bash
npx -y serve .
\`\`\`

### Option 3: VS Code Live Server
Right-click \`index.html\` and click **"Open with Live Server"**.

---

## 🌐 GitHub Pages Deployment Instructions

BotForge requires zero compilation or build steps and deploys directly to GitHub Pages:

1. Create a new repository on GitHub named **\`botforge\`**.
2. Push your project files to the repository:
   \`\`\`bash
   git init
   git add .
   git commit -m "feat: initial commit of BotForge Developer Toolkit"
   git branch -M main
   git remote add origin https://github.com/<your-username>/botforge.git
   git push -u origin main
   \`\`\`
3. Go to your repository on GitHub and open **Settings** > **Pages**.
4. Under **Source**, choose **Deploy from a branch**.
5. Select the **\`main\`** branch and **\`/(root)\`** folder, then click **Save**.
6. Your live site will be active in minutes at:  
   \`https://<your-username>.github.io/botforge/\`

---

## 🗺️ Roadmap & Versioning

- **v1.0 (Current):**
  - Developer Dashboard, 8-Step Project Wizard
  - Full Discord (discord.js v14) & Telegram (aiogram 3.x, Telegraf) support
  - Slash Command Builder, Embed Message Designer, Button & Select Menu Builder
  - Moderation, Ticket, Welcome, and Logging subsystem builders
  - 8 Pre-configured Starter Templates
  - Permission Bitfield Calculator & Database Schema Generator
  - LocalStorage project persistence & Pure client-side ZIP / JSON export

- **v1.1:**
  - Additional sub-command group builders
  - Advanced NoSQL migration generators
  - Webhook tester simulator

- **v1.2:**
  - Disnake & Python Telegram Bot advanced cogs generator
  - Minecraft Bedrock RCON interactive controller

- **v2.0:**
  - Optional cloud workspace sync
  - Team collaboration & shared template marketplace

---

## 🏷️ GitHub Metadata

- **Repository Name:** `botforge`
- **Description:** "Discord & Telegram bot developer toolkit for visual project design and code generation."
- **Suggested Topics:**  
  `discord-bot`, `telegram-bot`, `bot-development`, `discord-js`, `nodejs`, `python`, `aiogram`, `developer-tools`, `automation`, `code-generator`, `web-app`, `javascript`, `open-source`

---

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.
