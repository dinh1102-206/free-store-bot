const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const config = require('./config/config');
const connectDatabase = require('./database/connect');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
  partials: [Partials.Channel],
});

client.slashCommands = new Collection();
client.prefixCommands = new Collection();
client.prefixAliases = new Collection();

// Nạp slash commands
const slashDir = path.join(__dirname, 'commands', 'slash');
for (const file of fs.readdirSync(slashDir).filter(f => f.endsWith('.js'))) {
  const command = require(path.join(slashDir, file));
  client.slashCommands.set(command.data.name, command);
}

// Nạp prefix commands
const prefixDir = path.join(__dirname, 'commands', 'prefix');
for (const file of fs.readdirSync(prefixDir).filter(f => f.endsWith('.js'))) {
  const command = require(path.join(prefixDir, file));
  client.prefixCommands.set(command.name, command);
  (command.aliases || []).forEach(alias => client.prefixAliases.set(alias, command.name));
}

// Nạp events
const eventsDir = path.join(__dirname, 'events');
for (const file of fs.readdirSync(eventsDir).filter(f => f.endsWith('.js'))) {
  const event = require(path.join(eventsDir, file));
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args, client));
  } else {
    client.on(event.name, (...args) => event.execute(...args, client));
  }
}

async function main() {
  if (!config.TOKEN) throw new Error('Thiếu DISCORD_TOKEN trong .env');
  if (!config.MONGODB_URI) throw new Error('Thiếu MONGODB_URI trong .env');

  await connectDatabase(config.MONGODB_URI);
  console.log('[Database] Kết nối MongoDB thành công.');

  await client.login(config.TOKEN);
}

process.on('unhandledRejection', err => console.error('[UnhandledRejection]', err));
process.on('uncaughtException', err => console.error('[UncaughtException]', err));

main().catch(err => {
  console.error('[Fatal]', err.message);
  process.exit(1);
});
