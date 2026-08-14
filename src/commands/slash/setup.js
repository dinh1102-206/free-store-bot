const { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const { baseEmbed, errorEmbed } = require('../../utils/embeds');
const { hasPermission } = require('../../utils/permissions');
const GuildConfig = require('../../models/GuildConfig');
const { COLORS } = require('../../config/config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Cấu hình hệ thống THE IEC Store Bot')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction) {
    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (!hasPermission(interaction.member, config, 'admin')) {
      return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng lệnh này.')], ephemeral: true });
    }

    const select = new StringSelectMenuBuilder()
      .setCustomId('setup_main_select')
      .setPlaceholder('Chọn mục cần cấu hình...')
      .addOptions([
        { label: 'Kênh gửi Ticket Panel', value: 'panel_channel', emoji: '🎫' },
        { label: 'Danh mục chứa Ticket', value: 'ticket_category', emoji: '📁' },
        { label: 'Role Support', value: 'support_role', emoji: '🛠️' },
        { label: 'Role Admin', value: 'admin_role', emoji: '👑' },
        { label: 'Kênh Log', value: 'log_channel', emoji: '📝' },
        { label: 'Kênh Bảng giá', value: 'menu_channel', emoji: '💰' },
        { label: 'Thời gian tự đóng Ticket', value: 'auto_close', emoji: '⏱️' },
      ]);

    const embed = baseEmbed({
      title: '⚙️ Cấu hình THE IEC Store Bot',
      description: 'Chọn một mục bên dưới để cấu hình. Mỗi lựa chọn sẽ mở ra bước tiếp theo.',
      color: COLORS.PRIMARY,
      footer: 'Chỉ Admin mới thấy và dùng được menu này',
    });

    await interaction.reply({ embeds: [embed], components: [new ActionRowBuilder().addComponents(select)], ephemeral: true });
  },
};
