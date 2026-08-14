const { baseEmbed } = require('../../utils/embeds');
const { createTicket } = require('../../handlers/ticketHandler');
const { COLORS } = require('../../config/config');

module.exports = {
  name: 'ticket',
  aliases: ['taoticket'],
  permission: 'customer',
  cooldown: 30,
  async execute(message, args, client) {
    const result = await createTicket(message.guild, message.author);
    if (result.error) {
      return message.reply({ embeds: [baseEmbed({ description: result.error, color: COLORS.DANGER })] });
    }
    await message.reply({ embeds: [baseEmbed({ description: `Ticket của bạn đã được tạo: ${result.channel}`, color: COLORS.SUCCESS })] });
  },
};
