const {
  ChannelType,
  PermissionFlagsBits,
  AttachmentBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const Ticket = require('../models/Ticket');
const GuildConfig = require('../models/GuildConfig');
const Blacklist = require('../models/Blacklist');
const { baseEmbed, successEmbed } = require('../utils/embeds');
const { getRandomGif } = require('../utils/gifPicker');
const { generateTranscript } = require('../utils/transcript');
const { COLORS, EMOJIS } = require('../config/config');

async function createTicket(guild, opener) {
  const guildId = guild.id;
  const config = await GuildConfig.findOneAndUpdate(
    { guildId },
    { $setOnInsert: { guildId } },
    { upsert: true, new: true }
  );

  const blacklisted = await Blacklist.findOne({ guildId, userId: opener.id });
  if (blacklisted) {
    return { error: `Bạn đã bị blacklist khỏi hệ thống ticket.\nLý do: ${blacklisted.reason}` };
  }

  const existing = await Ticket.findOne({ guildId, ownerId: opener.id, status: 'open' });
  if (existing) {
    return { error: `Bạn đã có ticket đang mở: <#${existing.channelId}>` };
  }

  if (!config.ticketCategoryId) {
    return { error: 'Chưa cấu hình danh mục Ticket. Admin cần chạy `/setup` trước.' };
  }

  config.ticketCounter += 1;
  await config.save();
  const ticketNumber = config.ticketCounter;

  const overwrites = [
    { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
    {
      id: opener.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
      ],
    },
    {
      id: guild.members.me.id,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels],
    },
  ];
  if (config.supportRoleId) {
    overwrites.push({
      id: config.supportRoleId,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
    });
  }
  if (config.adminRoleId) {
    overwrites.push({
      id: config.adminRoleId,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
    });
  }

  const channel = await guild.channels.create({
    name: `ticket-${String(ticketNumber).padStart(4, '0')}`,
    type: ChannelType.GuildText,
    parent: config.ticketCategoryId,
    permissionOverwrites: overwrites,
  });

  await Ticket.create({ guildId, channelId: channel.id, ticketNumber, ownerId: opener.id });

  const gif = await getRandomGif(guildId);
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('close_ticket').setLabel('Đóng Ticket').setEmoji(EMOJIS.CLOSE).setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId('claim_ticket').setLabel('Claim').setEmoji(EMOJIS.CLAIM).setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('add_user_ticket').setLabel('Thêm người').setEmoji(EMOJIS.ADD).setStyle(ButtonStyle.Secondary)
  );

  const embed = baseEmbed({
    title: `${EMOJIS.TICKET} Ticket #${String(ticketNumber).padStart(4, '0')}`,
    description:
      `Chào mừng ${opener}!\n\n` +
      `Vui lòng mô tả yêu cầu của bạn, đội ngũ hỗ trợ sẽ phản hồi sớm nhất có thể.\n\n` +
      `**Mở bởi:** ${opener.tag}\n**Thời gian:** <t:${Math.floor(Date.now() / 1000)}:F>`,
    color: COLORS.PRIMARY,
    gif,
    footer: config.storeName,
  });

  await channel.send({
    content: `${opener} ${config.supportRoleId ? `<@&${config.supportRoleId}>` : ''}`,
    embeds: [embed],
    components: [row],
  });

  return { channel };
}

async function closeTicket(channel, closer, { auto = false } = {}) {
  const ticket = await Ticket.findOne({ channelId: channel.id, status: 'open' });
  if (!ticket) return { error: 'Đây không phải kênh ticket đang mở.' };

  const guildConfig = await GuildConfig.findOne({ guildId: ticket.guildId });

  let transcriptText = '';
  try {
    transcriptText = await generateTranscript(channel);
  } catch (e) {
    transcriptText = `Không thể tạo transcript: ${e.message}`;
  }

  ticket.status = 'closed';
  ticket.closedBy = auto ? 'system' : closer.id;
  ticket.closedAt = new Date();
  await ticket.save();

  if (guildConfig?.logChannelId) {
    const logChannel = await channel.guild.channels.fetch(guildConfig.logChannelId).catch(() => null);
    if (logChannel) {
      const buffer = Buffer.from(transcriptText, 'utf-8');
      const attachment = new AttachmentBuilder(buffer, { name: `transcript-ticket-${ticket.ticketNumber}.txt` });
      const embed = baseEmbed({
        title: `📁 Ticket #${String(ticket.ticketNumber).padStart(4, '0')} đã đóng`,
        description:
          `**Mở bởi:** <@${ticket.ownerId}>\n` +
          `**Đóng bởi:** ${auto ? 'Tự động (không hoạt động)' : `<@${closer.id}>`}\n` +
          `**Claim bởi:** ${ticket.claimedBy ? `<@${ticket.claimedBy}>` : 'Chưa claim'}`,
        color: COLORS.DANGER,
      });
      await logChannel.send({ embeds: [embed], files: [attachment] }).catch(() => {});
    }
  }

  await channel.send({ embeds: [successEmbed('Ticket sẽ được xóa sau 5 giây.')] }).catch(() => {});
  setTimeout(() => channel.delete().catch(() => {}), 5000);

  return { success: true, ticket };
}

async function claimTicket(channel, staff) {
  const ticket = await Ticket.findOne({ channelId: channel.id, status: 'open' });
  if (!ticket) return { error: 'Đây không phải kênh ticket đang mở.' };
  if (ticket.claimedBy) return { error: `Ticket này đã được claim bởi <@${ticket.claimedBy}>.` };

  ticket.claimedBy = staff.id;
  await ticket.save();
  return { success: true, ticket };
}

async function addUserToTicket(channel, user) {
  const ticket = await Ticket.findOne({ channelId: channel.id, status: 'open' });
  if (!ticket) return { error: 'Đây không phải kênh ticket đang mở.' };

  await channel.permissionOverwrites.edit(user.id, {
    ViewChannel: true,
    SendMessages: true,
    ReadMessageHistory: true,
  });
  return { success: true };
}

module.exports = { createTicket, closeTicket, claimTicket, addUserToTicket };
