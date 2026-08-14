const { SlashCommandBuilder } = require('discord.js');
const Order = require('../../models/Order');
const GuildConfig = require('../../models/GuildConfig');
const { baseEmbed, errorEmbed } = require('../../utils/embeds');
const { hasPermission } = require('../../utils/permissions');
const { COLORS } = require('../../config/config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('cancel')
    .setDescription('Hủy đơn hàng gần nhất trong ticket này')
    .addStringOption(opt => opt.setName('lydo').setDescription('Lý do hủy').setRequired(false)),
  async execute(interaction) {
    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (!hasPermission(interaction.member, config, 'support')) {
      return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng lệnh này.')], ephemeral: true });
    }

    const order = await Order.findOne({ channelId: interaction.channel.id, status: { $in: ['pending', 'paid'] } }).sort({
      createdAt: -1,
    });
    if (!order) {
      return interaction.reply({ embeds: [errorEmbed('Không tìm thấy đơn hàng có thể hủy trong kênh này.')], ephemeral: true });
    }

    const reason = interaction.options.getString('lydo') || 'Không rõ lý do';
    order.status = 'cancelled';
    order.cancelledAt = new Date();
    order.cancelReason = reason;
    await order.save();

    await interaction.reply({
      embeds: [baseEmbed({ description: `Đơn \`${order.orderCode}\` đã bị hủy.\nLý do: ${reason}`, color: COLORS.DANGER })],
    });
  },
};
