const { SlashCommandBuilder } = require('discord.js');
const Order = require('../../models/Order');
const GuildConfig = require('../../models/GuildConfig');
const { successEmbed, errorEmbed } = require('../../utils/embeds');
const { hasPermission } = require('../../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder().setName('thanhtoan').setDescription('Xác nhận đã thanh toán cho đơn hàng gần nhất trong ticket này'),
  async execute(interaction) {
    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (!hasPermission(interaction.member, config, 'support')) {
      return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng lệnh này.')], ephemeral: true });
    }

    const order = await Order.findOne({ channelId: interaction.channel.id, status: 'pending' }).sort({ createdAt: -1 });
    if (!order) {
      return interaction.reply({
        embeds: [errorEmbed('Không tìm thấy đơn hàng đang chờ thanh toán trong kênh này.')],
        ephemeral: true,
      });
    }

    order.status = 'paid';
    order.paidAt = new Date();
    await order.save();

    await interaction.reply({
      embeds: [successEmbed(`Đã xác nhận thanh toán cho đơn \`${order.orderCode}\` (${order.price.toLocaleString('vi-VN')}đ).`)],
    });
  },
};
