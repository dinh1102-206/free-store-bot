const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Product = require('../models/Product');
const { baseEmbed } = require('./embeds');
const { getRandomGif } = require('./gifPicker');
const { COLORS } = require('../config/config');

async function buildMenuPayload(guildId, storeName, storeDescription) {
  const products = await Product.find({ guildId }).sort({ price: 1 });
  const gif = await getRandomGif(guildId);

  if (products.length === 0) {
    const embed = baseEmbed({
      title: `🛍️ ${storeName || 'THE IEC STORE'}`,
      description: 'Hiện chưa có sản phẩm nào. Admin dùng `!setprice` hoặc `/menusetup` để thêm.',
      color: COLORS.WARNING,
      gif,
    });
    return { embeds: [embed], components: [] };
  }

  const lines = products.map(
    p => `${p.emoji} **${p.name}** — ${p.price.toLocaleString('vi-VN')}đ${p.description ? `\n> ${p.description}` : ''}`
  );

  const embed = baseEmbed({
    title: `🛍️ ${storeName || 'THE IEC STORE'}`,
    description: `${storeDescription || 'Uy tín tạo nên thương hiệu.'}\n\n${lines.join('\n\n')}`,
    color: COLORS.PRIMARY,
    gif,
    footer: 'Nhấn nút bên dưới để mở ticket mua hàng',
  });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('create_ticket').setLabel('Mua ngay').setEmoji('🛒').setStyle(ButtonStyle.Success)
  );

  return { embeds: [embed], components: [row] };
}

module.exports = { buildMenuPayload };
