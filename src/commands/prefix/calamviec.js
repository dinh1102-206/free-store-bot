const { baseEmbed, successEmbed, errorEmbed } = require('../../utils/embeds');
const Shift = require('../../models/Shift');
const { generateId } = require('../../utils/idGenerator');
const { COLORS } = require('../../config/config');

module.exports = {
  name: 'calamviec',
  aliases: ['shift', 'ca'],
  permission: 'admin',
  cooldown: 5,
  async execute(message, args, client) {
    const sub = args[0]?.toLowerCase();

    if (sub === 'tao') {
      const raw = args.slice(1).join(' ');
      const match = raw.match(/^"([^"]+)"\s+(\S+)\s+(\S+)$/) || raw.match(/^(\S+)\s+(\S+)\s+(\S+)$/);
      if (!match) {
        return message.reply({
          embeds: [errorEmbed('Cú pháp: `!calamviec tao "Tên Ca" <bắt đầu> <kết thúc>`\nVD: `!calamviec tao "Ca Sáng" 08:00 16:00`')],
        });
      }
      const [, name, startTime, endTime] = match;
      const shiftId = generateId('CA-');
      await Shift.create({ guildId: message.guild.id, shiftId, name, startTime, endTime, createdBy: message.author.id });
      return message.reply({ embeds: [successEmbed(`Đã tạo ca **${name}** (\`${shiftId}\`): ${startTime} - ${endTime}`)] });
    }

    if (sub === 'them') {
      const shiftId = args[1];
      const target = message.mentions.users.first();
      if (!shiftId || !target) {
        return message.reply({ embeds: [errorEmbed('Cú pháp: `!calamviec them <shiftId> @user`')] });
      }
      const shift = await Shift.findOne({ guildId: message.guild.id, shiftId });
      if (!shift) return message.reply({ embeds: [errorEmbed(`Không tìm thấy ca \`${shiftId}\`.`)] });
      if (!shift.members.includes(target.id)) shift.members.push(target.id);
      await shift.save();
      return message.reply({ embeds: [successEmbed(`Đã thêm ${target} vào ca **${shift.name}**.`)] });
    }

    const shifts = await Shift.find({ guildId: message.guild.id }).sort({ createdAt: 1 });
    if (shifts.length === 0) {
      return message.reply({
        embeds: [baseEmbed({ description: 'Chưa có ca làm việc nào. Dùng `!calamviec tao "Tên Ca" <bắt đầu> <kết thúc>`.', color: COLORS.WARNING })],
      });
    }
    const lines = shifts.map(
      s => `🕒 **${s.name}** (\`${s.shiftId}\`) — ${s.startTime} - ${s.endTime}\n> Thành viên: ${s.members.length ? s.members.map(m => `<@${m}>`).join(', ') : 'Chưa có'}`
    );
    await message.reply({
      embeds: [baseEmbed({ title: '🕒 Danh sách ca làm việc', description: lines.join('\n\n'), color: COLORS.PRIMARY })],
    });
  },
};
