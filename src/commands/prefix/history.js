const { baseEmbed } = require('../../utils/embeds');
const { getPermissionLevel } = require('../../utils/permissions');
const Order = require('../../models/Order');
const { COLORS } = require('../../config/config');

module.exports = {
  name: 'history',
  aliases: ['lichsu'],
  permission: 'customer',
  cooldown: 5,
  async execute(message, args, client, config) {
    const target = message.mentions.users.first() || message.author;
    const level = getPermissionLevel(message.member, config);
    if (target.id !== message.author.id && !['support', 'admin', 'owner'].includes(level)) {
      return message.reply({ embeds: [baseEmbed({ description: 'Bạn chỉ có thể xem lịch sử của chính mình.', color: COLORS.DANGER })] });
    }

    const orders = await Order.find({ guildId: message.guild.id, customerId: target.id }).sort({ createdAt: -1 }).limit(10);
    if (orders.length === 0) {
      return message.reply({ embeds: [baseEmbed({ description: `${target} chưa có đơn hàng nào.`, color: COLORS.WARNING })] });
    }

    const statusEmoji = { pending: '⏳', paid: '💳', completed: '✅', cancelled: '❌' };
    const lines = orders.map(
      o => `${statusEmoji[o.status]} \`${o.orderCode}\` — **${o.product}** — ${o.price.toLocaleString('vi-VN')}đ — <t:${Math.floor(o.createdAt.getTime() / 1000)}:d>`
    );

    const embed = baseEmbed({
      title: `📜 Lịch sử đơn hàng — ${target.tag}`,
      description: lines.join('\n'),
      color: COLORS.PRIMARY,
      footer: `Hiển thị ${orders.length} đơn gần nhất`,
    });
    await message.reply({ embeds: [embed] });
  },
};
