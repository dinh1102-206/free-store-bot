const { SlashCommandBuilder } = require('discord.js');
const { getPermissionLevel } = require('../../utils/permissions');
const { baseEmbed } = require('../../utils/embeds');
const { buildHelpFields } = require('../../utils/helpData');
const GuildConfig = require('../../models/GuildConfig');
const { COLORS } = require('../../config/config');

module.exports = {
  data: new SlashCommandBuilder().setName('help').setDescription('Xem danh sách lệnh của bot'),
  async execute(interaction) {
    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    const level = getPermissionLevel(interaction.member, config);

    const embed = baseEmbed({
      title: `📖 Danh sách lệnh — ${config?.storeName || 'THE IEC STORE'}`,
      description: `Quyền hạn của bạn: **${level.toUpperCase()}**`,
      color: COLORS.PRIMARY,
      fields: buildHelpFields(level),
      footer: 'THE IEC Store Bot V5.0',
    });

    await interaction.reply({ embeds: [embed] });
  },
};
