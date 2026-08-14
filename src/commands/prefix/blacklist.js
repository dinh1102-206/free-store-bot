const { successEmbed, errorEmbed, baseEmbed } = require('../../utils/embeds');
const Blacklist = require('../../models/Blacklist');
const { COLORS } = require('../../config/config');

module.exports = {
  name: 'blacklist',
  aliases: ['bl'],
  permission: 'admin',
  cooldown: 3,
  async execute(message, args, client) {
    const target = message.mentions.users.first();
    if (!target) return message.reply({ embeds: [errorEmbed('Cú pháp: `!blacklist @user [lý do]`')] });

    const existing = await Blacklist.findOne({ guildId: message.guild.id, userId: target.id });
    if (existing) {
      await Blacklist.deleteOne({ _id: existing._id });
      return message.reply({ embeds: [successEmbed(`Đã gỡ blacklist cho ${target}.`)] });
    }

    const reason = args.slice(1).join(' ') || 'Không rõ lý do';
    await Blacklist.create({ guildId: message.guild.id, userId: target.id, reason, blacklistedBy: message.author.id });
    await message.reply({ embeds: [baseEmbed({ description: `🚫 Đã blacklist ${target}.\nLý do: ${reason}`, color: COLORS.DANGER })] });
  },
};
