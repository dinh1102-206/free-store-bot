const GuildConfig = require('../models/GuildConfig');
const Product = require('../models/Product');
const { successEmbed, errorEmbed } = require('../utils/embeds');
const { hasPermission } = require('../utils/permissions');

module.exports = async function modalHandler(interaction, client) {
  const { customId } = interaction;
  const config = await GuildConfig.findOne({ guildId: interaction.guild.id });

  if (!hasPermission(interaction.member, config, 'admin')) {
    return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng chức năng này.')], ephemeral: true });
  }

  if (customId === 'setup_autoclose_modal') {
    const minutes = Number(interaction.fields.getTextInputValue('minutes'));
    if (Number.isNaN(minutes) || minutes < 5) {
      return interaction.reply({ embeds: [errorEmbed('Vui lòng nhập số phút hợp lệ (tối thiểu 5).')], ephemeral: true });
    }
    await GuildConfig.findOneAndUpdate({ guildId: interaction.guild.id }, { autoCloseMinutes: minutes }, { upsert: true });
    return interaction.reply({
      embeds: [successEmbed(`Ticket sẽ tự đóng sau **${minutes} phút** không hoạt động.`)],
      ephemeral: true,
    });
  }

  if (customId === 'menusetup_add_modal') {
    const name = interaction.fields.getTextInputValue('name');
    const priceRaw = interaction.fields.getTextInputValue('price');
    const description = interaction.fields.getTextInputValue('description') || '';
    const emoji = interaction.fields.getTextInputValue('emoji') || '🛒';

    const price = Number(priceRaw.replace(/[.,]/g, ''));
    if (Number.isNaN(price) || price < 0) {
      return interaction.reply({ embeds: [errorEmbed('Giá không hợp lệ.')], ephemeral: true });
    }

    await Product.findOneAndUpdate(
      { guildId: interaction.guild.id, name },
      { price, description, emoji },
      { upsert: true, new: true }
    );

    return interaction.reply({
      embeds: [successEmbed(`Đã thêm/cập nhật sản phẩm **${name}** — ${price.toLocaleString('vi-VN')}đ`)],
      ephemeral: true,
    });
  }
};
