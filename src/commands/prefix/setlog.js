const { successEmbed, errorEmbed } = require('../../utils/embeds');
const GuildConfig = require('../../models/GuildConfig');

module.exports = {
  name: 'setlog',
  aliases: [],
  permission: 'admin',
  cooldown: 3,
  async execute(message, args, client) {
    const channel = message.mentions.channels.first();
    if (!channel) return message.reply({ embeds: [errorEmbed('Cú pháp: `!setlog #kênh`')] });

    await GuildConfig.findOneAndUpdate({ guildId: message.guild.id }, { logChannelId: channel.id }, { upsert: true });
    await message.reply({ embeds: [successEmbed(`Đã đặt kênh log: ${channel}`)] });
  },
};
