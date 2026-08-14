const { ActivityType } = require('discord.js');
const { seedDefaultGifs } = require('../utils/gifPicker');
const { startAutoCloseWatcher } = require('../utils/autoClose');

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`[Bot] Đăng nhập thành công: ${client.user.tag}`);
    client.user.setActivity('THE IEC STORE | /help', { type: ActivityType.Watching });

    for (const guild of client.guilds.cache.values()) {
      await seedDefaultGifs(guild.id).catch(err => console.error(`[Seed GIF] ${guild.id}:`, err.message));
    }

    startAutoCloseWatcher(client);
    console.log('[Bot] Auto-close watcher đã khởi động.');
  },
};
