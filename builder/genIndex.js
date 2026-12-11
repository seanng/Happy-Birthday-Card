const fs = require("fs");
const path = require("path");

const genIndex = function (config, videos) {
  let html = fs.readFileSync(path.join(__dirname, "../src/template.html"), {
    encoding: "utf-8",
  });

  const values = {
    HBD_MSG: config.HBD_MSG || "生日快樂！",
    NAME: config.NAME,
    NICKNAME: config.NICKNAME || config.NAME,
    PASSWORD_HINT: config.PASSWORD_HINT || "",
    INTRO_VIDEO: videos.intro
      ? `<video src="./intro.mp4" playsinline preload="auto"></video>`
      : "",
    MESSAGE_VIDEO: videos.message
      ? `<video class="message-video" src="./message.mp4" playsinline preload="auto"></video>`
      : "",
  };

  // Replace every placeholder; a function replacer keeps "$" in user text literal.
  html = html.replace(/\{\{\^(\w+)\}\}/g, (match, key) =>
    key in values ? values[key] : match
  );

  fs.writeFileSync(path.join(__dirname, "../src/index.html"), html, {
    encoding: "utf-8",
  });
  console.log("Index Generated");
};

module.exports = genIndex;
