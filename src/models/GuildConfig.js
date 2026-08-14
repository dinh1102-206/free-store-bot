const { Schema, model } = require('mongoose');

const guildConfigSchema = new Schema(
  {
    guildId: { type: String, required: true, unique: true },
    prefix: { type: String, default: '!' },
    ticketPanelChannelId: { type: String, default: null },
    ticketCategoryId: { type: String, default: null },
    supportRoleId: { type: String, default: null },
    adminRoleId: { type: String, default: null },
    logChannelId: { type: String, default: null },
    menuChannelId: { type: String, default: null },
    autoCloseMinutes: { type: Number, default: 1440 },
    storeName: { type: String, default: 'THE IEC STORE' },
    storeDescription: { type: String, default: 'Uy tín tạo nên thương hiệu.' },
    gifsSeeded: { type: Boolean, default: false },
    ticketCounter: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = model('GuildConfig', guildConfigSchema);
