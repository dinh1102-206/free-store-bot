const { successEmbed, errorEmbed, warningEmbed } = require('../../utils/embeds');
const { addUserToTicket } = require('../../handlers/ticketHandler');

module.exports = {
  name: 'adduser',
  aliases: ['themuser', 'them'],
  permission: 'support',
  cooldown: 5,
  async execute(message, args, client) {
    const target = message.mentions.users.first();
    if (!target) return message.reply({ embeds: [warningEmbed('Vui lòng tag người cần thêm. VD: `!adduser @user`')] });

    const result = await addUserToTicket(message.channel, target);
    if (result.error) return message.reply({ embeds: [errorEmbed(result.error)] });
    await message.reply({ embeds: [successEmbed(`Đã thêm ${target} vào ticket.`)] });
  },
};
