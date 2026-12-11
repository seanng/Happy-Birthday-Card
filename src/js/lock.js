//jshint esversion:6

import config from "../../card.config.json";

// The password lives in card.config.json. This only keeps casual visitors out:
// anyone who opens the page source can read it.

const UNLOCK_KEY = "card-unlocked";

const WRONG_MESSAGES = [
  "不對喔～再想想看？",
  "差一點點！再試一次吧",
  "嗯⋯⋯不是這個喔，看看提示？",
  "再給你一次機會 😉",
];

export const lock = function (onUnlock) {
  const screen = document.querySelector(".lock"),
    form = screen.querySelector(".lock__card"),
    input = screen.querySelector(".lock__input"),
    error = screen.querySelector(".lock__error");

  const open = () => {
    document.documentElement.classList.add("no-scroll");
    onUnlock();
  };

  if (sessionStorage.getItem(UNLOCK_KEY) === "1") {
    screen.remove();
    open();
    return;
  }

  let attempts = 0;

  // digits only
  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "");
    input.classList.remove("lock__input--wrong");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (input.value === String(config.PASSWORD)) {
      sessionStorage.setItem(UNLOCK_KEY, "1");
      input.blur();
      error.textContent = "";
      screen.classList.add("lock--open");
      setTimeout(() => {
        screen.remove();
        open();
      }, 1500);
      return;
    }

    error.textContent = WRONG_MESSAGES[attempts % WRONG_MESSAGES.length];
    attempts++;
    input.value = "";
    // restart the shake animation on every wrong attempt
    input.classList.remove("lock__input--wrong");
    void input.offsetWidth;
    input.classList.add("lock__input--wrong");
    input.focus();
  });
};
