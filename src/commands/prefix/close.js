const { errorEmbed } = require('../../utils/embeds');
const { closeTicket } = require('../../handlers/ticketHandler');

module.exports = {
  name: 'close',
  aliases: ['dongticket'],
  permission: 'support',
  cooldown: 5,
  async execute(message, args, client) {
    const result = await closeTicket(message.channel, message.author);
    if (result.error) {
      return message.reply({ embeds: [errorEmbed(result.error)] });
    }
  },
};
