/**
 * BotForge Database Schema & Connector Builder
 */
const DatabaseTool = {
  activeDb: 'sqlite',

  schemas: {
    sqlite: `-- SQLite Schema for BotForge
CREATE TABLE IF NOT EXISTS users (
  user_id TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  xp INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  balance INTEGER DEFAULT 100,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS guild_settings (
  guild_id TEXT PRIMARY KEY,
  prefix TEXT DEFAULT '!',
  welcome_channel_id TEXT,
  log_channel_id TEXT,
  auto_role_id TEXT
);

CREATE TABLE IF NOT EXISTS warnings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  moderator_id TEXT NOT NULL,
  reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tickets (
  channel_id TEXT PRIMARY KEY,
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  status TEXT DEFAULT 'open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`,

    postgres: `-- PostgreSQL Schema for BotForge
CREATE TABLE IF NOT EXISTS users (
  user_id VARCHAR(32) PRIMARY KEY,
  username VARCHAR(64) NOT NULL,
  xp BIGINT DEFAULT 0,
  level INT DEFAULT 1,
  balance BIGINT DEFAULT 100,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS guild_settings (
  guild_id VARCHAR(32) PRIMARY KEY,
  prefix VARCHAR(8) DEFAULT '!',
  welcome_channel_id VARCHAR(32),
  log_channel_id VARCHAR(32),
  auto_role_id VARCHAR(32)
);

CREATE TABLE IF NOT EXISTS warnings (
  id SERIAL PRIMARY KEY,
  guild_id VARCHAR(32) NOT NULL,
  user_id VARCHAR(32) NOT NULL,
  moderator_id VARCHAR(32) NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);`,

    mongodb: `// Mongoose Schemas (MongoDB)
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  username: String,
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  balance: { type: Number, default: 100 }
}, { timestamps: true });

const GuildSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  prefix: { type: String, default: '!' },
  logChannelId: String,
  welcomeChannelId: String,
  autoRoleId: String
});

module.exports = {
  User: mongoose.model('User', UserSchema),
  Guild: mongoose.model('Guild', GuildSchema)
};`
  },

  init() {
    this.bindEvents();
    this.updatePreview();
  },

  bindEvents() {
    document.querySelectorAll('.db-select-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.db-select-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.activeDb = btn.dataset.db;
        this.updatePreview();
      });
    });
  },

  updatePreview() {
    const codeEl = document.getElementById('database-schema-preview');
    if (codeEl) {
      const code = this.schemas[this.activeDb] || this.schemas.sqlite;
      const lang = this.activeDb === 'mongodb' ? 'javascript' : 'sql';
      codeEl.innerHTML = CodePreviewer.highlight(code, lang);
    }
  }
};

window.DatabaseTool = DatabaseTool;
