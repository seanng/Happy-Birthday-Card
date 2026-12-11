//jshint esversion:6

import confetti from "canvas-confetti";

const button = document.querySelector(".btn"),
  darkroom = document.querySelector(".darkroom"),
  room = document.querySelector(".empty-room"),
  intro = document.querySelector(".intro"),
  introVideo = document.querySelector(".intro video");

// These are the text elements that hold messages to be displayed in the respective scenes

const blackText = document.querySelectorAll(".bb-text"), // msgs in the dark room scene
  roomText = document.querySelectorAll(".room-text"), // msgs in the room scene
  CTAtext = document.querySelector(".btn-ref");

// Elements in the party scene: frames[0] is the card, frames[1] holds the message video

const frames = document.querySelectorAll(".frame"),
  messageVideo = document.querySelector(".message-video");

// Sfx files

const light = document.querySelector(".switch-aud"),
  music = document.querySelector(".hbd-aud");

const FADE_MS = 1000; // video fade in / out
const CONFETTI_MS = 3000;

//  readMsg() displays the paras in each scene successively. It takes an array of the para elements as input.

const readMsg = (text) => {
  for (let i = 0; i < text.length; i++) {
    // this loop goes through all the text msg paras
    setTimeout(() => {
      // A timeout of 5s ia applied to all text elements so that appear successively one after the other
      text[i].classList.add("read"); // this adds a fadeIn-fadeOut animation to elements
      if (i === text.length - 1) {
        // this ensures that the button appears only after the last text is displayed.
        button.style.display = "inline-block";
        CTAtext.style.display = "block";
      }
    }, 5000 * i);
  }
};

// transition() is animation for change from one scene to another. It takes the current scene div element as input.

const transition = (currentScene) => {
  currentScene.classList.add("fade-in");
  currentScene.style.opacity = "0";
  hideButton();
};

const hideButton = () => {
  button.style.display = "none";
  CTAtext.style.display = "none";
};

// prime() starts and immediately pauses a media element during a click, so
// phone browsers (iOS Safari in particular) let it play with sound later on,
// outside the click. It must not be muted here: a muted start does not count.

const prime = (media) => {
  if (!media) return;
  media.muted = false;
  const playing = media.play();
  if (playing) playing.catch(() => {});
  media.pause();
  media.currentTime = 0;
};

// fadeInAudio() starts an audio element silently and raises its volume over `ms`.
// (iOS ignores volume changes, so there it simply starts playing.)

const fadeInAudio = (audio, ms) => {
  audio.volume = 0;
  audio.play();
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min((now - start) / ms, 1);
    audio.volume = progress;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

// onceNearEnd() calls `fn` once, `leadMs` before the video ends, or straight away
// if the video errors or cannot play.

const onceNearEnd = (video, fn, leadMs = FADE_MS) => {
  let called = false;
  const call = () => {
    if (called) return;
    called = true;
    fn();
  };
  video.addEventListener("timeupdate", () => {
    if (video.duration && video.currentTime >= video.duration - leadMs / 1000)
      call();
  });
  video.addEventListener("ended", call);
  video.addEventListener("error", call);
  return call;
};

// playIntro() fades the intro video in over the room, then plays it. A second
// before it ends it starts fading out, and `whenDone` runs.

const playIntro = (whenDone) => {
  if (!introVideo) {
    whenDone();
    return;
  }

  const end = onceNearEnd(introVideo, () => {
    intro.classList.add("intro--leaving");
    setTimeout(() => (intro.style.display = "none"), FADE_MS);
    whenDone();
  });

  intro.style.display = "block";
  requestAnimationFrame(() =>
    requestAnimationFrame(() => intro.classList.add("intro--visible"))
  );

  setTimeout(() => {
    const playing = introVideo.play();
    if (playing) playing.catch(end);
  }, FADE_MS);
};

// rainConfetti() drops confetti from across the top of the screen for `ms`.

const rainConfetti = (ms) => {
  const end = Date.now() + ms;
  (function frame() {
    confetti({
      particleCount: 3,
      angle: 270,
      spread: 40,
      startVelocity: 10,
      decay: 0.95,
      gravity: 1.2,
      ticks: 260,
      origin: { x: Math.random(), y: -0.05 },
      zIndex: 20,
      disableForReducedMotion: true,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
};

// showCard() brings in the birthday card while the music fades in.

const showCard = () => {
  music.loop = true;
  fadeInAudio(music, 3000);

  frames[0].style.display = "flex";
  setTimeout(() => {
    frames[0].classList.add("appear");
    frames[0].style.opacity = "1";
  }, 1500);
};

// playMessage() fades in the message video and plays it, then fades it out and
// shows the card. Without a message video it shows the card straight away.

const playMessage = () => {
  if (!messageVideo) {
    showCard();
    return;
  }

  const fadeOut = onceNearEnd(messageVideo, () => {
    messageVideo.classList.remove("message-video--visible");
    setTimeout(() => {
      frames[1].style.display = "none";
      showCard();
    }, FADE_MS);
  });

  frames[1].style.display = "flex";
  frames[1].style.opacity = "1";
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      messageVideo.classList.add("message-video--visible")
    )
  );

  setTimeout(() => {
    const playing = messageVideo.play();
    if (playing) playing.catch(fadeOut);
  }, FADE_MS);
};

//Animation Code

/*
    In the beginning, the black page appears signifying a dark room and after displaying the msg paras
    one by one, a button(bulb) appears and the user is asked to click the button to swith on the lights.
*/

export const animate = function () {
  CTAtext.innerHTML = "點一下燈泡";

  readMsg(blackText);

  button.addEventListener("click", function () {
    if (button.classList.contains("switch")) {
      /*
              When the switch is pressed, the dark room fades away to the lit room (the lights are
              on) while the intro video fades in over it, both over FADE_MS. The video plays and
              fades out as it ends; then the msgs are displayed, after which the gift button appears.
          */

      light.play();
      hideButton();
      prime(introVideo);
      darkroom.style.transition = `opacity ${FADE_MS}ms ease-in-out`;
      darkroom.style.opacity = "0";
      setTimeout(() => (darkroom.style.display = "none"), FADE_MS);

      playIntro(() => {
        CTAtext.innerHTML = "點一下禮物";
        button.classList.add("gift");
        button.classList.remove("switch");
        setTimeout(() => readMsg(roomText), 1000);
      });
    } else if (button.classList.contains("gift")) {
      /*
              When the gift is pressed, confetti rains while the room fades away to the balloons.
              Then the message video plays, and after it the card appears as the music fades in.
          */

      prime(messageVideo);
      prime(music);

      transition(room);
      setTimeout(() => (room.style.display = "none"), 2000);

      rainConfetti(CONFETTI_MS);
      setTimeout(playMessage, CONFETTI_MS);
    }
  });
};
