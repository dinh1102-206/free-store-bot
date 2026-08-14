const {
  ActionRowBuilder,
  UserSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  StringSelectMenuBuilder,
} = require('discord.js');
const { createTicket, closeTicket, claimTicket } = require('./ticketHandler');
const { successEmbed, errorEmbed } = require('../utils/embeds');
const { hasPermission } = require('../utils/permissions');
const GuildConfig = require('../models/GuildConfig');
const Product = require('../models/Product');

module.exports = async function buttonHandler(interaction, client) {
  const { customId } = interaction;
  const config = await GuildConfig.findOne({ guildId: interaction.guild.id });

  if (customId === 'create_ticket') {
    await interaction.deferReply({ ephemeral: true });
    const result = await createTicket(interaction.guild, interaction.user);
    if (result.error) return interaction.editReply({ embeds: [errorEmbed(result.error)] });
    return interaction.editReply({ embeds: [successEmbed(`Ticket của bạn đã được tạo: ${result.channel}`)] });
  }

  if (customId === 'close_ticket') {
    await interaction.deferReply();
    const result = await closeTicket(interaction.channel, interaction.user);
    if (result.error) return interaction.editReply({ embeds: [errorEmbed(result.error)] });
    return interaction.deleteReply().catch(() => {});
  }

  if (customId === 'claim_ticket') {
    if (!hasPermission(interaction.member, config, 'support')) {
      return interaction.reply({ embeds: [errorEmbed('Chỉ nhân viên hỗ trợ mới có thể claim ticket.')], ephemeral: true });
    }
    const result = await claimTicket(interaction.channel, interaction.user);
    if (result.error) return interaction.reply({ embeds: [errorEmbed(result.error)], ephemeral: true });
    return interaction.reply({ embeds: [successEmbed(`${interaction.user} đã claim ticket này.`)] });
  }

  if (customId === 'add_user_ticket') {
    if (!hasPermission(interaction.member, config, 'support')) {
      return interaction.reply({
        embeds: [errorEmbed('Chỉ nhân viên hỗ trợ mới có thể thêm người vào ticket.')],
        ephemeral: true,
      });
    }
    const row = new ActionRowBuilder().addComponents(
      new UserSelectMenuBuilder().setCustomId('add_user_select').setPlaceholder('Chọn người cần thêm vào ticket').setMaxValues(1)
    );
    return interaction.reply({ content: 'Chọn người bạn muốn thêm:', components: [row], ephemeral: true });
  }

  if (customId === 'menusetup_add') {
    if (!hasPermission(interaction.member, config, 'admin')) {
      return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng chức năng này.')], ephemeral: true });
    }
    const modal = new ModalBuilder().setCustomId('menusetup_add_modal').setTitle('Thêm sản phẩm');
    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('name').setLabel('Tên sản phẩm').setStyle(TextInputStyle.Short).setRequired(true)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('price').setLabel('Giá (VNĐ)').setStyle(TextInputStyle.Short).setRequired(true)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('description')
          .setLabel('Mô tả')
          .setStyle(TextInputStyle.Paragraph)
          .setRequired(false)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId('emoji').setLabel('Emoji').setStyle(TextInputStyle.Short).setRequired(false)
      )
    );
    return interaction.showModal(modal);
  }

  if (customId === 'menusetup_remove') {
    if (!hasPermission(interaction.member, config, 'admin')) {
      return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng chức năng này.')], ephemeral: true });
    }
    const products = await Product.find({ guildId: interaction.guild.id });
    if (products.length === 0) {
      return interaction.reply({ embeds: [errorEmbed('Chưa có sản phẩm nào để xóa.')], ephemeral: true });
    }
    const select = new StringSelectMenuBuilder()
      .setCustomId('menusetup_remove_select')
      .setPlaceholder('Chọn sản phẩm cần xóa')
      .addOptions(
        products.slice(0, 25).map(p => ({
          label: p.name,
          value: p._id.toString(),
          description: `${p.price.toLocaleString('vi-VN')}đ`,
        }))
      );
    return interaction.reply({ components: [new ActionRowBuilder().addComponents(select)], ephemeral: true });
  }
};
