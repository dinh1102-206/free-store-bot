const { buildMenuPayload } = require('../../utils/menuBuilder');

module.exports = {
  name: 'menu',
  aliases: ['bangia'],
  permission: 'admin',
  cooldown: 5,
  async execute(message, args, client, config) {
    const payload = await buildMenuPayload(message.guild.id, config?.storeName, config?.storeDescription);
    await message.channel.send(payload);
  },
};
