const { SlashCommandBuilder } = require('discord.js');
const Order = require('../../models/Order');
const GuildConfig = require('../../models/GuildConfig');
const { successEmbed, errorEmbed } = require('../../utils/embeds');
const { hasPermission } = require('../../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder().setName('done').setDescription('Hoàn thành đơn hàng gần nhất trong ticket này'),
  async execute(interaction) {
    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (!hasPermission(interaction.member, config, 'support')) {
      return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng lệnh này.')], ephemeral: true });
    }

    const order = await Order.findOne({ channelId: interaction.channel.id, status: { $in: ['paid', 'pending'] } }).sort({
      createdAt: -1,
    });
    if (!order) {
      return interaction.reply({
        embeds: [errorEmbed('Không tìm thấy đơn hàng có thể hoàn thành trong kênh này.')],
        ephemeral: true,
      });
    }

    order.status = 'completed';
    order.completedAt = new Date();
    await order.save();

    await interaction.reply({
      embeds: [successEmbed(`Đơn \`${order.orderCode}\` đã hoàn thành. Cảm ơn khách hàng đã ủng hộ! 🎉`)],
    });
  },
};
