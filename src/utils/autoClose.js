const Ticket = require('../models/Ticket');
const GuildConfig = require('../models/GuildConfig');
const { closeTicket } = require('../handlers/ticketHandler');

function startAutoCloseWatcher(client) {
  setInterval(async () => {
    try {
      const openTickets = await Ticket.find({ status: 'open' });
      for (const ticket of openTickets) {
        const config = await GuildConfig.findOne({ guildId: ticket.guildId });
        const timeoutMs = (config?.autoCloseMinutes ?? 1440) * 60 * 1000;
        if (Date.now() - new Date(ticket.lastActivity).getTime() < timeoutMs) continue;

        const guild = client.guilds.cache.get(ticket.guildId);
        if (!guild) continue;

        const channel = await guild.channels.fetch(ticket.channelId).catch(() => null);
        if (!channel) {
          ticket.status = 'closed';
          await ticket.save();
          continue;
        }

        await closeTicket(channel, client.user, { auto: true });
      }
    } catch (err) {
      console.error('[AutoClose] Lỗi:', err);
    }
  }, 5 * 60 * 1000);
}

module.exports = { startAutoCloseWatcher };
