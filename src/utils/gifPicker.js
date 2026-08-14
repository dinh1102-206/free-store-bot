const Gif = require('../models/Gif');
const GuildConfig = require('../models/GuildConfig');
const { DEFAULT_GIFS } = require('../config/config');

async function seedDefaultGifs(guildId) {
  const config = await GuildConfig.findOneAndUpdate(
    { guildId },
    { $setOnInsert: { guildId } },
    { upsert: true, new: true }
  );
  if (config.gifsSeeded) return;

  const docs = DEFAULT_GIFS.map(url => ({ guildId, url, addedBy: 'system' }));
  await Gif.insertMany(docs, { ordered: false }).catch(() => {});

  config.gifsSeeded = true;
  await config.save();
}

async function getRandomGif(guildId) {
  const count = await Gif.countDocuments({ guildId });
  if (count === 0) {
    return DEFAULT_GIFS[Math.floor(Math.random() * DEFAULT_GIFS.length)];
  }
  const skip = Math.floor(Math.random() * count);
  const doc = await Gif.findOne({ guildId }).skip(skip);
  return doc ? doc.url : DEFAULT_GIFS[0];
}

module.exports = { seedDefaultGifs, getRandomGif };
