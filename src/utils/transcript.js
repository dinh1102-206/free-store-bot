async function generateTranscript(channel) {
  const messages = [];
  let lastId;

  while (messages.length < 500) {
    const options = { limit: 100 };
    if (lastId) options.before = lastId;
    const batch = await channel.messages.fetch(options);
    if (batch.size === 0) break;
    messages.push(...batch.values());
    lastId = batch.last().id;
    if (batch.size < 100) break;
  }
  messages.reverse();

  const lines = messages.map(m => {
    const time = new Date(m.createdTimestamp).toLocaleString('vi-VN');
    const author = `${m.author.tag} (${m.author.id})`;
    const content = m.content || '[không có nội dung văn bản]';
    const attachments = m.attachments.size
      ? '\n  Đính kèm: ' + [...m.attachments.values()].map(a => a.url).join(', ')
      : '';
    return `[${time}] ${author}: ${content}${attachments}`;
  });

  const header =
    `TRANSCRIPT - #${channel.name}\n` +
    `Kênh ID: ${channel.id}\n` +
    `Xuất lúc: ${new Date().toLocaleString('vi-VN')}\n` +
    `Tổng tin nhắn: ${messages.length}\n` +
    `${'='.repeat(60)}\n\n`;

  return header + lines.join('\n');
}

module.exports = { generateTranscript };
