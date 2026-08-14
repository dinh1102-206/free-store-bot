const { baseEmbed } = require('../../utils/embeds');
const Order = require('../../models/Order');
const { COLORS } = require('../../config/config');

module.exports = {
  name: 'order',
  aliases: ['donhang'],
  permission: 'customer',
  cooldown: 5,
  async execute(message, args, client) {
    const order = await Order.findOne({ channelId: message.channel.id }).sort({ createdAt: -1 });
    if (!order) {
      return message.reply({ embeds: [baseEmbed({ description: 'Không tìm thấy đơn hàng nào trong kênh này.', color: COLORS.WARNING })] });
    }

    const statusText = { pending: '⏳ Đang chờ', paid: '💳 Đã thanh toán', completed: '✅ Hoàn thành', cancelled: '❌ Đã hủy' };
    const embed = baseEmbed({
      title: `🧾 Đơn hàng ${order.orderCode}`,
      color: COLORS.PRIMARY,
      fields: [
        { name: 'Sản phẩm', value: order.product, inline: true },
        { name: 'Giá', value: `${order.price.toLocaleString('vi-VN')}đ`, inline: true },
        { name: 'Trạng thái', value: statusText[order.status], inline: true },
        { name: 'Khách hàng', value: `<@${order.customerId}>`, inline: true },
        { name: 'Nhân viên', value: `<@${order.staffId}>`, inline: true },
      ],
    });
    await message.reply({ embeds: [embed] });
  },
};
