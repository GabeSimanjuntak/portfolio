"use client";

import { useEffect } from "react";

const tracks = [
  "/music/a-sorrowful-reunion-instrumental.mp3",
  "/music/yahya-keepyousafe-instrumental.mp3",
];

// Keep the same audio instance while locale navigation remounts the layout.
let sharedAudio: HTMLAudioElement | null = null;
let currentTrackIndex = 0;

function getSharedAudio() {
  if (!sharedAudio) {
    sharedAudio = new Audio(tracks[currentTrackIndex]);
    sharedAudio.preload = "auto";
    sharedAudio.loop = false;
    sharedAudio.volume = 0.35;
    sharedAudio.addEventListener("ended", () => {
      currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
      if (!sharedAudio) return;
      sharedAudio.src = tracks[currentTrackIndex];
      sharedAudio.load();
      void sharedAudio.play().catch(() => {
        // Browser autoplay rules may require another user interaction.
      });
    });
  }
  return sharedAudio;
}

export default function MusicPlayer() {
  useEffect(() => {
    const audio = getSharedAudio();
    const events = ["click", "pointerdown", "wheel", "touchstart", "scroll"] as const;
    let playRequested = false;

    const removeListeners = () => {
      for (const event of events) {
        document.removeEventListener(event, startMusic, true);
      }
    };

    const startMusic = () => {
      if (!audio.paused) {
        removeListeners();
        return;
      }
      if (playRequested) return;

      playRequested = true;
      void audio.play().then(
        removeListeners,
        () => {
          // Keep listening so the next click or scroll can retry playback.
          playRequested = false;
        },
      );
    };

    if (!audio.paused) return;

    for (const event of events) {
      document.addEventListener(event, startMusic, { capture: true, passive: true });
    }

    return removeListeners;
  }, []);

  return null;
}
