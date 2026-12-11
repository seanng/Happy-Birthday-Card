const path = require("path");
const fs = require("fs");
const sharp = require("sharp");
const genIndex = require("./genIndex");
const config = require("../card.config.json");

if (!config.NAME) throw new Error("Please specify NAME in card.config.json.");
if (!config.ROOM_BACKGROUND)
  throw new Error("Please specify ROOM_BACKGROUND in card.config.json.");
if (!config.PASSWORD)
  throw new Error("Please specify PASSWORD in card.config.json.");

// A video file in ./local is copied next to the page as src/<name>.mp4 so
// Parcel bundles it. Returns whether there is one.
const prepareVideo = (file, name) => {
  const target = path.join(__dirname, `../src/${name}.mp4`);
  if (!file) {
    fs.rmSync(target, { force: true });
    return false;
  }
  fs.copyFileSync(path.join(__dirname, "../local/", file), target);
  return true;
};

// ROOM_BACKGROUND: an image in ./local for the room after the lights come on,
// resized and compressed to src/room-background.jpeg for the web
const setRoomBackground = (file) =>
  sharp(path.join(__dirname, "../local/", file))
    .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 75, mozjpeg: true })
    .toFile(path.join(__dirname, "../src/room-background.jpeg"));

const init = async () => {
  await setRoomBackground(config.ROOM_BACKGROUND);
  genIndex(config, {
    intro: prepareVideo(config.INTRO_VIDEO, "intro"),
    card: prepareVideo(config.CARD_VIDEO, "card"),
  });
};

init().catch((e) => {
  console.error(e);
  process.exit(1);
});
