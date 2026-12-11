//jshint esversion:8

import { animate } from "./animation.js";
import { lock } from "./lock.js";

// On iPhones the page's sound can be silenced by the Ring/Silent switch. Asking
// for a "playback" audio session lets it play anyway where the browser supports
// this (newer Safari); elsewhere it does nothing, so the lock screen also
// reminds her to turn the sound on.
if ("audioSession" in navigator) {
  try {
    navigator.audioSession.type = "playback";
  } catch (e) {
    // not supported here; the reminder covers it
  }
}

lock(animate);
