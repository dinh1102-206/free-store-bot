const { SlashCommandBuilder } = require('discord.js');
const Order = require('../../models/Order');
const Ticket = require('../../models/Ticket');
const GuildConfig = require('../../models/GuildConfig');
const { generateId } = require('../../utils/idGenerator');
const { baseEmbed, errorEmbed } = require('../../utils/embeds');
const { hasPermission } = require('../../utils/permissions');
const { COLORS } = require('../../config/config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('add')
    .setDescription('Tạo đơn hàng mới trong ticket này')
    .addStringOption(opt => opt.setName('sanpham').setDescription('Tên sản phẩm').setRequired(true))
    .addIntegerOption(opt => opt.setName('gia').setDescription('Giá (VNĐ)').setRequired(true).setMinValue(0)),
  async execute(interaction) {
    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (!hasPermission(interaction.member, config, 'support')) {
      return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng lệnh này.')], ephemeral: true });
    }

    const ticket = await Ticket.findOne({ channelId: interaction.channel.id, status: 'open' });
    if (!ticket) {
      return interaction.reply({ embeds: [errorEmbed('Lệnh này chỉ dùng được trong kênh ticket đang mở.')], ephemeral: true });
    }

    const product = interaction.options.getString('sanpham');
    const price = interaction.options.getInteger('gia');
    const orderCode = generateId('DH-');

    const order = await Order.create({
      guildId: interaction.guild.id,
      orderCode,
      channelId: interaction.channel.id,
      customerId: ticket.ownerId,
      staffId: interaction.user.id,
      product,
      price,
    });

    const embed = baseEmbed({
      title: `🧾 Đơn hàng mới — ${order.orderCode}`,
      color: COLORS.PRIMARY,
      fields: [
        { name: 'Sản phẩm', value: product, inline: true },
        { name: 'Giá', value: `${price.toLocaleString('vi-VN')}đ`, inline: true },
        { name: 'Khách hàng', value: `<@${ticket.ownerId}>`, inline: true },
        { name: 'Trạng thái', value: '⏳ Đang chờ thanh toán', inline: false },
      ],
      footer: 'Dùng /thanhtoan sau khi khách đã chuyển khoản',
    });

    await interaction.reply({ embeds: [embed] });
  },
};
