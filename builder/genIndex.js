const fs = require("fs");
const path = require("path");

const genIndex = function (config, videos) {
  let html = fs.readFileSync(path.join(__dirname, "../src/template.html"), {
    encoding: "utf-8",
  });

  const values = {
    // a "\n" in the greeting becomes a line break
    HBD_MSG: (config.HBD_MSG || "生日快樂！").replace(/\n/g, "<br />"),
    NAME: config.NAME,
    NICKNAME: config.NICKNAME || config.NAME,
    PASSWORD_HINT: config.PASSWORD_HINT || "",
    INTRO_VIDEO: videos.intro
      ? `<video src="./intro.mp4" playsinline preload="auto"></video>`
      : "",
    // the montage carries the birthday song, and loops with it
    CARD_VIDEO: videos.card
      ? `<video src="./card.mp4" loop playsinline preload="auto" disablepictureinpicture disableremoteplayback></video>`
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
