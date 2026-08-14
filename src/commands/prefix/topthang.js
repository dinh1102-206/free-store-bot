const { baseEmbed } = require('../../utils/embeds');
const Order = require('../../models/Order');
const { COLORS } = require('../../config/config');

module.exports = {
  name: 'topthang',
  aliases: ['top'],
  permission: 'customer',
  cooldown: 10,
  async execute(message, args, client) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const guildId = message.guild.id;

    const results = await Order.aggregate([
      { $match: { guildId, status: 'completed', completedAt: { $gte: startOfMonth } } },
      { $group: { _id: '$customerId', total: { $sum: '$price' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
      { $limit: 10 },
    ]);

    if (results.length === 0) {
      return message.reply({
        embeds: [baseEmbed({ description: 'Chưa có đơn hàng nào hoàn thành trong tháng này.', color: COLORS.WARNING })],
      });
    }

    const medals = ['🥇', '🥈', '🥉'];
    const lines = results.map((r, i) => `${medals[i] || `**${i + 1}.**`} <@${r._id}> — ${r.total.toLocaleString('vi-VN')}đ (${r.count} đơn)`);

    const embed = baseEmbed({
      title: `🏆 Top khách chi tiêu tháng ${now.getMonth() + 1}/${now.getFullYear()}`,
      description: lines.join('\n'),
      color: COLORS.PRIMARY,
      footer: 'THE IEC Store Bot V5.0',
    });
    await message.reply({ embeds: [embed] });
  },
};
