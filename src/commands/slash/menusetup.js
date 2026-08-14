const { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { baseEmbed, errorEmbed } = require('../../utils/embeds');
const { hasPermission } = require('../../utils/permissions');
const Product = require('../../models/Product');
const GuildConfig = require('../../models/GuildConfig');
const { COLORS } = require('../../config/config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('menusetup')
    .setDescription('Cấu hình bảng giá sản phẩm')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction) {
    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (!hasPermission(interaction.member, config, 'admin')) {
      return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng lệnh này.')], ephemeral: true });
    }

    const products = await Product.find({ guildId: interaction.guild.id }).sort({ price: 1 });
    const lines = products.length
      ? products.map(p => `${p.emoji} **${p.name}** — ${p.price.toLocaleString('vi-VN')}đ`).join('\n')
      : 'Chưa có sản phẩm nào.';

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('menusetup_add').setLabel('Thêm sản phẩm').setEmoji('➕').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('menusetup_remove').setLabel('Xóa sản phẩm').setEmoji('🗑️').setStyle(ButtonStyle.Danger)
    );

    const embed = baseEmbed({
      title: '💰 Cấu hình bảng giá',
      description: lines,
      color: COLORS.PRIMARY,
      footer: 'Dùng nút bên dưới hoặc lệnh !setprice để chỉnh sửa nhanh',
    });

    await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
  },
};
