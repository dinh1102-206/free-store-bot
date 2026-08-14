const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');
require('dotenv').config();

const commands = [];
const slashDir = path.join(__dirname, 'src', 'commands', 'slash');
for (const file of fs.readdirSync(slashDir).filter(f => f.endsWith('.js'))) {
  const command = require(path.join(slashDir, file));
  commands.push(command.data.toJSON());
}

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log(`Đang đăng ký ${commands.length} slash command(s)...`);

    const route = process.env.GUILD_ID
      ? Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID)
      : Routes.applicationCommands(process.env.CLIENT_ID);

    const data = await rest.put(route, { body: commands });
    console.log(`✅ Đã đăng ký thành công ${data.length} lệnh.`);
  } catch (error) {
    console.error('❌ Lỗi khi đăng ký lệnh:', error);
  }
})();
