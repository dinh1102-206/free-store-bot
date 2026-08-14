const {
  ActionRowBuilder,
  ChannelSelectMenuBuilder,
  RoleSelectMenuBuilder,
  ChannelType,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require('discord.js');
const GuildConfig = require('../models/GuildConfig');
const Product = require('../models/Product');
const { addUserToTicket } = require('./ticketHandler');
const { successEmbed, errorEmbed } = require('../utils/embeds');
const { hasPermission } = require('../utils/permissions');

const CHANNEL_FIELDS = {
  panel_channel: { dbField: 'ticketPanelChannelId', label: 'kênh gửi Ticket Panel', types: [ChannelType.GuildText] },
  log_channel: { dbField: 'logChannelId', label: 'kênh Log', types: [ChannelType.GuildText] },
  menu_channel: { dbField: 'menuChannelId', label: 'kênh Bảng giá', types: [ChannelType.GuildText] },
  ticket_category: { dbField: 'ticketCategoryId', label: 'danh mục chứa Ticket', types: [ChannelType.GuildCategory] },
};

const ROLE_FIELDS = {
  support_role: { dbField: 'supportRoleId', label: 'Role Support' },
  admin_role: { dbField: 'adminRoleId', label: 'Role Admin' },
};

module.exports = async function selectMenuHandler(interaction, client) {
  const { customId } = interaction;
  const config = await GuildConfig.findOne({ guildId: interaction.guild.id });

  const isSetupFlow =
    customId === 'setup_main_select' || customId.startsWith('setup_channel_select:') || customId.startsWith('setup_role_select:');
  if (isSetupFlow && !hasPermission(interaction.member, config, 'admin')) {
    return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng chức năng này.')], ephemeral: true });
  }

  if (customId === 'setup_main_select') {
    const value = interaction.values[0];

    if (CHANNEL_FIELDS[value]) {
      const field = CHANNEL_FIELDS[value];
      const select = new ChannelSelectMenuBuilder()
        .setCustomId(`setup_channel_select:${value}`)
        .setPlaceholder(`Chọn ${field.label}...`)
        .setChannelTypes(field.types);
      return interaction.reply({
        content: `Chọn ${field.label}:`,
        components: [new ActionRowBuilder().addComponents(select)],
        ephemeral: true,
      });
    }

    if (ROLE_FIELDS[value]) {
      const field = ROLE_FIELDS[value];
      const select = new RoleSelectMenuBuilder().setCustomId(`setup_role_select:${value}`).setPlaceholder(`Chọn ${field.label}...`);
      return interaction.reply({
        content: `Chọn ${field.label}:`,
        components: [new ActionRowBuilder().addComponents(select)],
        ephemeral: true,
      });
    }

    if (value === 'auto_close') {
      const modal = new ModalBuilder().setCustomId('setup_autoclose_modal').setTitle('Thời gian tự đóng Ticket');
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder()
            .setCustomId('minutes')
            .setLabel('Số phút không hoạt động trước khi tự đóng')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('1440')
            .setRequired(true)
        )
      );
      return interaction.showModal(modal);
    }
    return;
  }

  if (customId.startsWith('setup_channel_select:')) {
    const key = customId.split(':')[1];
    const field = CHANNEL_FIELDS[key];
    const channel = interaction.values[0];
    await GuildConfig.findOneAndUpdate({ guildId: interaction.guild.id }, { [field.dbField]: channel }, { upsert: true });
    return interaction.reply({ embeds: [successEmbed(`Đã cập nhật ${field.label}: <#${channel}>`)], ephemeral: true });
  }

  if (customId.startsWith('setup_role_select:')) {
    const key = customId.split(':')[1];
    const field = ROLE_FIELDS[key];
    const role = interaction.values[0];
    await GuildConfig.findOneAndUpdate({ guildId: interaction.guild.id }, { [field.dbField]: role }, { upsert: true });
    return interaction.reply({ embeds: [successEmbed(`Đã cập nhật ${field.label}: <@&${role}>`)], ephemeral: true });
  }

  if (customId === 'add_user_select') {
    if (!hasPermission(interaction.member, config, 'support')) {
      return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng chức năng này.')], ephemeral: true });
    }
    const userId = interaction.values[0];
    const user = await client.users.fetch(userId);
    const result = await addUserToTicket(interaction.channel, user);
    if (result.error) return interaction.reply({ embeds: [errorEmbed(result.error)], ephemeral: true });
    return interaction.reply({ embeds: [successEmbed(`Đã thêm ${user} vào ticket.`)] });
  }

  if (customId === 'menusetup_remove_select') {
    if (!hasPermission(interaction.member, config, 'admin')) {
      return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng chức năng này.')], ephemeral: true });
    }
    const productId = interaction.values[0];
    const deleted = await Product.findByIdAndDelete(productId);
    if (!deleted) return interaction.reply({ embeds: [errorEmbed('Sản phẩm không tồn tại (có thể đã bị xóa).')], ephemeral: true });
    return interaction.reply({ embeds: [successEmbed(`Đã xóa sản phẩm **${deleted.name}**.`)], ephemeral: true });
  }
};
