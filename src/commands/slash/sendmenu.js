const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { buildMenuPayload } = require('../../utils/menuBuilder');
const { errorEmbed } = require('../../utils/embeds');
const { hasPermission } = require('../../utils/permissions');
const GuildConfig = require('../../models/GuildConfig');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sendmenu')
    .setDescription('Gửi bảng giá vào kênh hiện tại')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction) {
    const config = await GuildConfig.findOne({ guildId: interaction.guild.id });
    if (!hasPermission(interaction.member, config, 'admin')) {
      return interaction.reply({ embeds: [errorEmbed('Bạn không có quyền sử dụng lệnh này.')], ephemeral: true });
    }

    const payload = await buildMenuPayload(interaction.guild.id, config?.storeName, config?.storeDescription);
    await interaction.channel.send(payload);
    await interaction.reply({ content: '✅ Đã gửi bảng giá.', ephemeral: true });
  },
};
