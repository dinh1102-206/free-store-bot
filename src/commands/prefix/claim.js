const { successEmbed, errorEmbed } = require('../../utils/embeds');
const { claimTicket } = require('../../handlers/ticketHandler');

module.exports = {
  name: 'claim',
  aliases: ['nhan'],
  permission: 'support',
  cooldown: 5,
  async execute(message, args, client) {
    const result = await claimTicket(message.channel, message.author);
    if (result.error) return message.reply({ embeds: [errorEmbed(result.error)] });
    await message.reply({ embeds: [successEmbed(`${message.author} đã claim ticket này.`)] });
  },
};
