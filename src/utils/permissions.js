const { PermissionFlagsBits } = require('discord.js');
const { OWNER_IDS } = require('../config/config');

const LEVELS = { customer: 0, support: 1, admin: 2, owner: 3 };

function getPermissionLevel(member, guildConfig) {
  if (!member) return 'customer';
  if (OWNER_IDS.includes(member.id)) return 'owner';
  if (member.id === member.guild.ownerId) return 'owner';
  if (member.permissions.has(PermissionFlagsBits.Administrator)) return 'admin';
  if (guildConfig?.adminRoleId && member.roles.cache.has(guildConfig.adminRoleId)) return 'admin';
  if (guildConfig?.supportRoleId && member.roles.cache.has(guildConfig.supportRoleId)) return 'support';
  return 'customer';
}

function hasPermission(member, guildConfig, required) {
  const level = getPermissionLevel(member, guildConfig);
  return LEVELS[level] >= LEVELS[required];
}

module.exports = { getPermissionLevel, hasPermission, LEVELS };
