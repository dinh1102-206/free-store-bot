const GuildConfig = require('../models/GuildConfig');
const Ticket = require('../models/Ticket');
const { getPermissionLevel, LEVELS } = require('../utils/permissions');
const { checkCooldown } = require('../utils/cooldown');
const { errorEmbed } = require('../utils/embeds');
const { PREFIX } = require('../config/config');

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot || !message.guild) return;

    const openTicket = await Ticket.findOne({ channelId: message.channel.id, status: 'open' });
    if (openTicket) {
      openTicket.lastActivity = new Date();
      await openTicket.save().catch(() => {});
    }

    const config = await GuildConfig.findOne({ guildId: message.guild.id });
    const prefix = config?.prefix || PREFIX;
    if (!message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).trim().split(/\s+/);
    const commandName = args.shift().toLowerCase();
    if (!commandName) return;

    const command = client.prefixCommands.get(commandName) || client.prefixCommands.get(client.prefixAliases.get(commandName));
    if (!command) return;

    const level = getPermissionLevel(message.member, config);
    if (LEVELS[level] < LEVELS[command.permission || 'customer']) {
      return message.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng lệnh này.')] });
    }

    const cooldownKey = `${message.author.id}-${commandName}`;
    const remaining = checkCooldown(cooldownKey, command.cooldown ?? 3);
    if (remaining > 0) {
      return message.reply({ embeds: [errorEmbed(`Vui lòng đợi ${remaining}s trước khi dùng lại lệnh này.`)] });
    }

    try {
      await command.execute(message, args, client, config);
    } catch (err) {
      console.error(`[Prefix:${commandName}]`, err);
      message.reply({ embeds: [errorEmbed(`Lỗi khi thực hiện lệnh: ${err.message}`)] });
    }
  },
};
