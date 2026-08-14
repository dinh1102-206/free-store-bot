const { successEmbed, errorEmbed } = require('../../utils/embeds');
const Product = require('../../models/Product');

module.exports = {
  name: 'setprice',
  aliases: ['giagoc'],
  permission: 'admin',
  cooldown: 3,
  async execute(message, args, client) {
    if (args.length < 2) {
      return message.reply({ embeds: [errorEmbed('Cú pháp: `!setprice <tên sản phẩm> <giá>`\nVD: `!setprice Nitro Boost 50000`')] });
    }

    const price = Number(args[args.length - 1].replace(/[.,]/g, ''));
    if (Number.isNaN(price) || price < 0) {
      return message.reply({ embeds: [errorEmbed('Giá không hợp lệ. Nhập số nguyên, VD: `50000`.')] });
    }

    const name = args.slice(0, -1).join(' ');
    const product = await Product.findOneAndUpdate({ guildId: message.guild.id, name }, { price }, { upsert: true, new: true });

    await message.reply({ embeds: [successEmbed(`Đã đặt giá **${product.name}** = ${price.toLocaleString('vi-VN')}đ`)] });
  },
};
