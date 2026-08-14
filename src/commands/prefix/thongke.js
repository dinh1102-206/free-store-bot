const { baseEmbed } = require('../../utils/embeds');
const Order = require('../../models/Order');
const Ticket = require('../../models/Ticket');
const { COLORS } = require('../../config/config');

module.exports = {
  name: 'thongke',
  aliases: ['stats'],
  permission: 'customer',
  cooldown: 10,
  async execute(message, args, client) {
    const guildId = message.guild.id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [totalOrders, completedOrders, pendingOrders, cancelledOrders, revenueAgg, monthRevenueAgg, todayOrders, openTickets] =
      await Promise.all([
        Order.countDocuments({ guildId }),
        Order.countDocuments({ guildId, status: 'completed' }),
        Order.countDocuments({ guildId, status: { $in: ['pending', 'paid'] } }),
        Order.countDocuments({ guildId, status: 'cancelled' }),
        Order.aggregate([{ $match: { guildId, status: 'completed' } }, { $group: { _id: null, total: { $sum: '$price' } } }]),
        Order.aggregate([
          { $match: { guildId, status: 'completed', completedAt: { $gte: startOfMonth } } },
          { $group: { _id: null, total: { $sum: '$price' } } },
        ]),
        Order.countDocuments({ guildId, createdAt: { $gte: startOfDay } }),
        Ticket.countDocuments({ guildId, status: 'open' }),
      ]);

    const totalRevenue = revenueAgg[0]?.total || 0;
    const monthRevenue = monthRevenueAgg[0]?.total || 0;

    const embed = baseEmbed({
      title: '📊 Thống kê cửa hàng',
      color: COLORS.PRIMARY,
      fields: [
        { name: '📦 Tổng đơn hàng', value: `${totalOrders}`, inline: true },
        { name: '✅ Hoàn thành', value: `${completedOrders}`, inline: true },
        { name: '⏳ Đang xử lý', value: `${pendingOrders}`, inline: true },
        { name: '❌ Đã hủy', value: `${cancelledOrders}`, inline: true },
        { name: '🎫 Ticket đang mở', value: `${openTickets}`, inline: true },
        { name: '📅 Đơn hôm nay', value: `${todayOrders}`, inline: true },
        { name: '💰 Tổng doanh thu', value: `${totalRevenue.toLocaleString('vi-VN')}đ`, inline: false },
        { name: '📈 Doanh thu tháng này', value: `${monthRevenue.toLocaleString('vi-VN')}đ`, inline: false },
      ],
      footer: 'THE IEC Store Bot V5.0',
    });
    await message.reply({ embeds: [embed] });
  },
};
