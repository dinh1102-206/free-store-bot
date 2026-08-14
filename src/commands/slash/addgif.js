const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const Gif = require('../../models/Gif');
const GuildConfig = require('../../models/GuildConfig');
const { successEmbed, errorEmbed } = require('../../utils/embeds');
const { hasPermission } = require('../../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('addgif')
    .setDescription('Thêm GIF vào danh sách ngẫu nhiên')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption(opt => opt.setName('url').setDescription('Đường dẫn GIF/ảnh').setRequired(true)),
  async execute(interaction) {
    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (!hasPermission(interaction.member, config, 'admin')) {
      return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng lệnh này.')], ephemeral: true });
    }

    const url = interaction.options.getString('url');
    if (!/^https?:\/\/.+/i.test(url)) {
      return interaction.reply({ embeds: [errorEmbed('URL không hợp lệ.')], ephemeral: true });
    }

    await Gif.create({ guildId: interaction.guild.id, url, addedBy: interaction.user.id });
    await interaction.reply({ embeds: [successEmbed('Đã thêm GIF vào danh sách.')], ephemeral: true });
  },
};
