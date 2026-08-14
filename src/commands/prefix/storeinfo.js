const { baseEmbed } = require('../../utils/embeds');
const { getRandomGif } = require('../../utils/gifPicker');
const Order = require('../../models/Order');
const { COLORS } = require('../../config/config');

module.exports = {
  name: 'storeinfo',
  aliases: ['info', 'shop'],
  permission: 'customer',
  cooldown: 5,
  async execute(message, args, client, config) {
    const guildId = message.guild.id;
    const totalOrders = await Order.countDocuments({ guildId });
    const completedOrders = await Order.countDocuments({ guildId, status: 'completed' });
    const gif = await getRandomGif(guildId);

    const embed = baseEmbed({
      title: `🏪 ${config?.storeName || 'THE IEC STORE'}`,
      description: config?.storeDescription || 'Uy tín tạo nên thương hiệu.',
      color: COLORS.PRIMARY,
      fields: [
        { name: '📦 Tổng đơn hàng', value: `${totalOrders}`, inline: true },
        { name: '✅ Đã hoàn thành', value: `${completedOrders}`, inline: true },
        { name: '👥 Thành viên server', value: `${message.guild.memberCount}`, inline: true },
      ],
      gif,
      footer: 'THE IEC Store Bot V5.0',
    });
    await message.reply({ embeds: [embed] });
  },
};
