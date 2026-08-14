const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const Gif = require('../../models/Gif');
const GuildConfig = require('../../models/GuildConfig');
const { baseEmbed, errorEmbed } = require('../../utils/embeds');
const { hasPermission } = require('../../utils/permissions');
const { COLORS } = require('../../config/config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('listgif')
    .setDescription('Xem danh sách GIF hiện có')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction) {
    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (!hasPermission(interaction.member, config, 'admin')) {
      return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng lệnh này.')], ephemeral: true });
    }

    const gifs = await Gif.find({ guildId: interaction.guild.id }).sort({ createdAt: 1 });
    if (gifs.length === 0) {
      return interaction.reply({ embeds: [baseEmbed({ description: 'Chưa có GIF nào.', color: COLORS.WARNING })], ephemeral: true });
    }

    const lines = gifs.map((g, i) => `**${i + 1}.** ${g.url}`);
    const chunks = [];
    let current = '';
    for (const line of lines) {
      if ((current + '\n' + line).length > 3800) {
        chunks.push(current);
        current = '';
      }
      current += (current ? '\n' : '') + line;
    }
    if (current) chunks.push(current);

    await interaction.reply({
      embeds: [baseEmbed({ title: `🖼️ Danh sách GIF (${gifs.length})`, description: chunks[0], color: COLORS.PRIMARY })],
      ephemeral: true,
    });
    for (let i = 1; i < chunks.length; i++) {
      await interaction.followUp({ embeds: [baseEmbed({ description: chunks[i], color: COLORS.PRIMARY })], ephemeral: true });
    }
  },
};
