const axios = require("axios").default;
const path = require("path");
const fs = require("fs");
const setPic = require("./getPic");
const { genIndex } = require("./genIndex");
const {
  generateMarkupLocal,
  generateMarkupRemote,
} = require("./generateMarkup");
const config = require("../card.config.json");

if (!config.NAME) throw new Error("Please specify NAME in card.config.json.");
if (!config.PIC) throw new Error("Please specify PIC in card.config.json.");
if (!config.PASSWORD)
  throw new Error("Please specify PASSWORD in card.config.json.");

const isUrl = (value) => /^https?:\/\//.test(value);

// PIC: a file in ./local, or a web url of an image
const loadPic = async (pic) => {
  if (!isUrl(pic)) return path.join(__dirname, "../local/", pic);
  const res = await axios.get(pic, { responseType: "arraybuffer" });
  return res.data;
};

// SCROLL_MSG: a .txt file in ./local, or the url of a telegra.ph article
const loadScrollMarkup = async (msg) => {
  if (!msg) return "";
  if (!isUrl(msg)) {
    const text = fs.readFileSync(path.join(__dirname, "../local/", msg), {
      encoding: "utf-8",
    });
    return generateMarkupLocal(text);
  }
  const article = msg.split("/").pop();
  const res = await axios.get(
    `https://api.telegra.ph/getPage/${article}?return_content=true`
  );
  const { content } = res.data.result;
  return content.reduce(
    (string, node) => string + generateMarkupRemote(node),
    ""
  );
};

const init = async () => {
  const markup = await loadScrollMarkup(config.SCROLL_MSG);
  await setPic(await loadPic(config.PIC));
  genIndex(markup, config);
};

init().catch((e) => {
  console.error(e);
  process.exit(1);
});
