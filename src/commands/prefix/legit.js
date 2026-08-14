const { baseEmbed } = require('../../utils/embeds');
const Order = require('../../models/Order');
const { COLORS } = require('../../config/config');

module.exports = {
  name: 'legit',
  aliases: ['uytin', 'check'],
  permission: 'customer',
  cooldown: 5,
  async execute(message, args, client) {
    const target = message.mentions.users.first();
    if (!target) {
      return message.reply({ embeds: [baseEmbed({ description: 'Vui lòng tag người cần kiểm tra. VD: `!legit @user`', color: COLORS.WARNING })] });
    }

    const guildId = message.guild.id;
    const asCustomer = await Order.countDocuments({ guildId, customerId: target.id, status: 'completed' });
    const asStaff = await Order.countDocuments({ guildId, staffId: target.id, status: 'completed' });
    const spentAgg = await Order.aggregate([
      { $match: { guildId, customerId: target.id, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$price' } } },
    ]);
    const totalSpent = spentAgg[0]?.total || 0;

    const embed = baseEmbed({
      title: `🔍 Kiểm tra uy tín — ${target.tag}`,
      color: asCustomer + asStaff > 0 ? COLORS.SUCCESS : COLORS.WARNING,
      fields: [
        { name: '🛒 Đơn đã mua', value: `${asCustomer}`, inline: true },
        { name: '🛠️ Đơn đã xử lý', value: `${asStaff}`, inline: true },
        { name: '💰 Tổng chi tiêu', value: `${totalSpent.toLocaleString('vi-VN')}đ`, inline: true },
      ],
      thumbnail: target.displayAvatarURL(),
      footer: asCustomer + asStaff > 0 ? 'LEGIT ✅ — Đã có giao dịch thành công' : 'Chưa có giao dịch nào được ghi nhận',
    });
    await message.reply({ embeds: [embed] });
  },
};
