const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const Gif = require('../../models/Gif');
const GuildConfig = require('../../models/GuildConfig');
const { successEmbed, errorEmbed } = require('../../utils/embeds');
const { hasPermission } = require('../../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('removegif')
    .setDescription('Xóa GIF khỏi danh sách')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption(opt => opt.setName('target').setDescription('Index (số thứ tự) hoặc URL của GIF').setRequired(true)),
  async execute(interaction) {
    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (!hasPermission(interaction.member, config, 'admin')) {
      return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng lệnh này.')], ephemeral: true });
    }

    const target = interaction.options.getString('target');
    const guildId = interaction.guild.id;

    if (/^\d+$/.test(target)) {
      const gifs = await Gif.find({ guildId }).sort({ createdAt: 1 });
      const index = Number(target) - 1;
      if (index < 0 || index >= gifs.length) {
        return interaction.reply({ embeds: [errorEmbed(`Index không hợp lệ. Có ${gifs.length} GIF.`)], ephemeral: true });
      }
      await Gif.deleteOne({ _id: gifs[index]._id });
      return interaction.reply({ embeds: [successEmbed(`Đã xóa GIF #${target}.`)], ephemeral: true });
    }

    const deleted = await Gif.findOneAndDelete({ guildId, url: target });
    if (!deleted) return interaction.reply({ embeds: [errorEmbed('Không tìm thấy GIF với URL này.')], ephemeral: true });
    await interaction.reply({ embeds: [successEmbed('Đã xóa GIF.')], ephemeral: true });
  },
};
