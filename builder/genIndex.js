const fs = require("fs");
const path = require("path");

// Reading pace for the scrolling message, in units per minute. English is
// read word by word; Chinese has no spaces, so each Han character counts as
// one unit. ~200 chars/min sits a little under the ~250 chars/min average
// silent reading speed for Chinese, the same slack 200 wpm gives English.
const WORDS_PER_MIN = 200;
const HAN_CHARS_PER_MIN = 200;
const BUFFER_SECONDS = 15;

const readingSeconds = function (markup) {
  const text = markup.replace(/<[^>]*>/g, " ").replace(/&[#\w]+;/g, " ");
  const hanChars = (text.match(/\p{Script=Han}/gu) || []).length;
  const words = text
    .replace(/\p{Script=Han}/gu, " ")
    .split(/\s+/)
    .filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
  const seconds = (words / WORDS_PER_MIN + hanChars / HAN_CHARS_PER_MIN) * 60;
  return Math.round(seconds) + BUFFER_SECONDS;
};

const genIndex = function (markup, config) {
  let html = fs.readFileSync(path.join(__dirname, "../src/template.html"), {
    encoding: "utf-8",
  });

  const readTime = markup.length ? readingSeconds(markup) : 0;
  const readVar = readTime
    ? `<style>:root{
      --readTime: ${readTime}s;
    }</style>`
    : "";

  const values = {
    READ_TIME: readVar,
    SCROLL_MSG: markup,
    HBD_MSG: config.HBD_MSG || "生日快樂！",
    NAME: config.NAME,
    NICKNAME: config.NICKNAME || config.NAME,
    PASSWORD_HINT: config.PASSWORD_HINT || "",
  };

  // Replace every placeholder; a function replacer keeps "$" in user text literal.
  html = html.replace(/\{\{\^(\w+)\}\}/g, (match, key) =>
    key in values ? values[key] : match
  );

  fs.writeFileSync(path.join(__dirname, "../src/index.html"), html, {
    encoding: "utf-8",
  });
  console.log(
    `Index Generated${readTime ? ` (scroll message read time: ${readTime}s)` : ""}`
  );
};

module.exports = { genIndex, readingSeconds };
