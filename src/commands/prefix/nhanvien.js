const { baseEmbed, successEmbed, errorEmbed } = require('../../utils/embeds');
const Staff = require('../../models/Staff');
const { COLORS } = require('../../config/config');

module.exports = {
  name: 'nhanvien',
  aliases: ['staff'],
  permission: 'admin',
  cooldown: 5,
  async execute(message, args, client) {
    const sub = args[0]?.toLowerCase();

    if (sub === 'them') {
      const target = message.mentions.users.first();
      if (!target) return message.reply({ embeds: [errorEmbed('Cú pháp: `!nhanvien them @user [chức vụ]`')] });
      const position = args.slice(2).join(' ') || 'Nhân viên';
      await Staff.findOneAndUpdate(
        { guildId: message.guild.id, userId: target.id },
        { position, addedBy: message.author.id },
        { upsert: true, new: true }
      );
      return message.reply({ embeds: [successEmbed(`Đã thêm ${target} làm **${position}**.`)] });
    }

    if (sub === 'xoa') {
      const target = message.mentions.users.first();
      if (!target) return message.reply({ embeds: [errorEmbed('Cú pháp: `!nhanvien xoa @user`')] });
      const deleted = await Staff.findOneAndDelete({ guildId: message.guild.id, userId: target.id });
      if (!deleted) return message.reply({ embeds: [errorEmbed(`${target} không phải nhân viên.`)] });
      return message.reply({ embeds: [successEmbed(`Đã xóa ${target} khỏi danh sách nhân viên.`)] });
    }

    const staffList = await Staff.find({ guildId: message.guild.id }).sort({ createdAt: 1 });
    if (staffList.length === 0) {
      return message.reply({ embeds: [baseEmbed({ description: 'Chưa có nhân viên nào.', color: COLORS.WARNING })] });
    }
    const lines = staffList.map((s, i) => `**${i + 1}.** <@${s.userId}> — *${s.position}*`);
    await message.reply({
      embeds: [baseEmbed({ title: '🛠️ Danh sách nhân viên', description: lines.join('\n'), color: COLORS.PRIMARY })],
    });
  },
};
