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

// Elements in the party scene: the card, with the birthday montage above the greeting

const card = document.querySelector(".frame"),
  cardVideo = document.querySelector(".card-video video");

// Sfx files

const light = document.querySelector(".switch-aud"),
  music = document.querySelector(".hbd-aud");

const FADE_MS = 1000; // video fade in / out
const CONFETTI_MS = 3000;
const GIFT_OPEN_MS = 500; // matches the gift-open animation in _animations.scss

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

// unlockMusic() starts the birthday song silently. It is called inside the gift
// click: a browser (an iPhone especially) only lets sound start from a tap, and
// once the song is playing it may be unmuted later, when the card appears.

const unlockMusic = () => {
  music.muted = true;
  const playing = music.play();
  if (playing) playing.catch(() => {});
};

// playInSync() starts the song and the montage together from the beginning.
// Both are 44s long; each time the montage ends, both restart together, so they
// stay in sync.

const playInSync = () => {
  music.currentTime = 0;
  music.muted = false;
  const playing = music.play();
  if (playing) playing.catch(() => {});

  if (cardVideo) {
    cardVideo.currentTime = 0;
    const videoPlaying = cardVideo.play();
    if (videoPlaying) videoPlaying.catch(() => {});
  }
};

// resumeIfStopped() restarts the song (and montage) at the montage's position if
// the browser stopped either one, or refused the sound to begin with. It runs on
// any tap and whenever the page comes back into view, once the card is showing.

let cardShowing = false;

const resumeIfStopped = () => {
  if (!cardShowing) return;
  if (cardVideo && cardVideo.paused && !cardVideo.ended) {
    const videoPlaying = cardVideo.play();
    if (videoPlaying) videoPlaying.catch(() => {});
  }
  if (music.paused) {
    if (cardVideo) music.currentTime = cardVideo.currentTime;
    music.muted = false;
    const playing = music.play();
    if (playing) playing.catch(() => {});
  }
};

document.addEventListener("pointerdown", resumeIfStopped);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) resumeIfStopped();
});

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
    setTimeout(() => {
      intro.style.display = "none";
      // let go of the video so a phone frees its decoder and memory before the
      // confetti, montage and song start
      introVideo.removeAttribute("src");
      introVideo.load();
    }, FADE_MS);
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

// burstFromGift() fires confetti out of the point `origin` (page fractions):
// one big burst, then a fountain that tapers off, for `ms` in all.

const burstFromGift = (origin, ms) => {
  const fire = (options) =>
    confetti({
      angle: 90,
      ticks: 300,
      scalar: 1.3, // a little bigger, to stand out on the sparkly photo
      zIndex: 20,
      disableForReducedMotion: true,
      ...options,
      origin: { ...origin }, // the library mutates the object it is given
    });

  fire({ particleCount: 150, spread: 100, startVelocity: 55 });

  const fountainEnd = Date.now() + ms * 0.6;
  (function frame() {
    fire({
      particleCount: 3,
      spread: 70,
      startVelocity: 40 + Math.random() * 15,
    });
    if (Date.now() < fountainEnd) requestAnimationFrame(frame);
  })();
};

// showCard() brings in the birthday card and starts the montage and the song together.

const showCard = () => {
  card.style.display = "flex";

  cardShowing = true;
  playInSync();
  if (cardVideo) cardVideo.addEventListener("ended", playInSync);
  else music.loop = true;

  setTimeout(() => {
    card.classList.add("appear");
    card.style.opacity = "1";
  }, 1500);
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
              When the gift is pressed, it pops open and confetti flies out of it while the room
              fades away to the balloons. Then the card appears and the birthday montage and song
              start together, looping in sync.
          */

      unlockMusic();

      const box = button.getBoundingClientRect();
      const giftCentre = {
        x: (box.left + box.width / 2) / window.innerWidth,
        y: (box.top + box.height / 2) / window.innerHeight,
      };

      CTAtext.style.display = "none";
      button.classList.add("gift--opening");
      setTimeout(() => (button.style.display = "none"), GIFT_OPEN_MS);

      room.classList.add("fade-in");
      room.style.opacity = "0";
      setTimeout(() => (room.style.display = "none"), 2000);

      // the confetti comes out as the lid "pops", partway through the open animation
      setTimeout(() => burstFromGift(giftCentre, CONFETTI_MS), GIFT_OPEN_MS * 0.4);
      setTimeout(showCard, CONFETTI_MS);
    }
  });
};
