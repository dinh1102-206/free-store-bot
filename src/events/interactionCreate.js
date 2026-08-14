const { Events } = require('discord.js');
const { errorEmbed } = require('../utils/embeds');
const buttonHandler = require('../handlers/buttonHandler');
const selectMenuHandler = require('../handlers/selectMenuHandler');
const modalHandler = require('../handlers/modalHandler');

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    if (!interaction.guild) {
      if (interaction.isRepliable()) {
        await interaction.reply({ content: 'Lệnh này chỉ dùng được trong server.', ephemeral: true }).catch(() => {});
      }
      return;
    }

    try {
      if (interaction.isChatInputCommand()) {
        const command = client.slashCommands.get(interaction.commandName);
        if (!command) return;
        await command.execute(interaction, client);
        return;
      }
      if (interaction.isButton()) return buttonHandler(interaction, client);
      if (
        interaction.isStringSelectMenu() ||
        interaction.isRoleSelectMenu() ||
        interaction.isChannelSelectMenu() ||
        interaction.isUserSelectMenu()
      ) {
        return selectMenuHandler(interaction, client);
      }
      if (interaction.isModalSubmit()) return modalHandler(interaction, client);
    } catch (err) {
      console.error('[InteractionCreate]', err);
      const payload = { embeds: [errorEmbed(`Đã có lỗi xảy ra: ${err.message}`)], ephemeral: true };
      if (interaction.deferred || interaction.replied) {
        await interaction.followUp(payload).catch(() => {});
      } else {
        await interaction.reply(payload).catch(() => {});
      }
    }
  },
};
