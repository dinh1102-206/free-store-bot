const { EmbedBuilder } = require('discord.js');
const { COLORS } = require('../config/config');

function baseEmbed({ title, description, color = COLORS.PRIMARY, fields = [], footer, thumbnail, gif }) {
  const embed = new EmbedBuilder().setColor(color).setTimestamp();
  if (title) embed.setTitle(title);
  if (description) embed.setDescription(description);
  if (fields.length) embed.addFields(fields);
  if (footer) embed.setFooter({ text: footer });
  if (thumbnail) embed.setThumbnail(thumbnail);
  if (gif) embed.setImage(gif);
  return embed;
}

function successEmbed(description, extra = {}) {
  return baseEmbed({ description: `✅ ${description}`, color: COLORS.SUCCESS, ...extra });
}

function errorEmbed(description, extra = {}) {
  return baseEmbed({ description: `❌ ${description}`, color: COLORS.DANGER, ...extra });
}

function warningEmbed(description, extra = {}) {
  return baseEmbed({ description: `⚠️ ${description}`, color: COLORS.WARNING, ...extra });
}

module.exports = { baseEmbed, successEmbed, errorEmbed, warningEmbed };
