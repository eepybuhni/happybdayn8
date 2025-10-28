document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const startOverlay = document.getElementById("startOverlay");
  const startButton = document.getElementById("startButton");
  const tvText = document.getElementById("tvText");
  const remote = document.getElementById("remote");
  const bgMusic = document.getElementById("bgMusic");
  const tvStatic = document.getElementById("tvStatic");
  const mainVideo = document.getElementById("mainVideo");
  const musicNotes = document.getElementById("musicNotes");
  const tvScreen = document.querySelector(".tv-screen");

  // Sounds
  const clickSound = new Audio("media/click.mp3");
  clickSound.volume = 0.2;
  const mouseClick = new Audio("media/mouse.mp3");
  mouseClick.volume = 0.4;

  // State
  let hasPlayedMainVideo = false;

  // Remote Buttons
  const onBtn = document.getElementById("onBtn");
  const offBtn = document.getElementById("offBtn");
  const playBtn = document.getElementById("playBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const volUpBtn = document.getElementById("volUpBtn");
  const volDownBtn = document.getElementById("volDownBtn");
  const muteBtn = document.getElementById("muteBtn");
  const fullscreenBtn = document.getElementById("fullscreenBtn");

  // Initial Volume/State
  bgMusic.volume = 0.05;
  tvStatic.volume = 0.15;
  mainVideo.volume = 0.8;
  tvStatic.pause();
  mainVideo.pause();
  tvStatic.classList.remove("active");
  mainVideo.classList.remove("active");

  // Button Click Feedback
  document.querySelectorAll(".btn").forEach(btn => {
    btn.addEventListener("click", () => {
      clickSound.currentTime = 0;
      clickSound.play();
      btn.classList.add("pressed");
      setTimeout(() => btn.classList.remove("pressed"), 150);
    });
  });

  // Start Button
  startButton.addEventListener("click", async () => {
    mouseClick.currentTime = 0;
    mouseClick.play();
    await new Promise(r => setTimeout(r, 200));

    startOverlay.style.display = "none";
    tvScreen.classList.remove("blank");
    tvStatic.classList.add("active");
    tvStatic.currentTime = 0;
    tvStatic.load();

    try {
      await tvStatic.play();
      console.log("Static video playing");
    } catch (err) {
      console.log("Static play error:", err);
    }

    try {
      await bgMusic.play();
      console.log("🎵 Background music playing");
    } catch (err) {
      console.log("BG music play error:", err);
    }

    musicNotes.style.opacity = 1;

    // Show interaction hint
    const interactionHint = document.getElementById("interactionHint");
if (interactionHint) {
  interactionHint.classList.add("visible");
  setTimeout(() => interactionHint.classList.remove("visible"), 30000);
}

    // Show TV text and remote with delay
    setTimeout(() => {
      tvText.style.opacity = 1;
      tvText.style.transform = "translateX(0)";
    }, 10000);

    setTimeout(() => {
      remote.style.opacity = 1;
    }, 15000);
  });

  // Remote Controls
  onBtn.addEventListener("click", async () => {
    tvStatic.classList.remove("active");
    tvText.style.opacity = 0;
    mainVideo.classList.add("active");
    tvScreen.classList.remove("blank");

    try {
      await mainVideo.play();
      console.log("▶ Main video playing");
      hasPlayedMainVideo = true;
    } catch (err) {
      console.log("Main video play error:", err);
    }
  });

  offBtn.addEventListener("click", () => {
    mainVideo.pause();
    mainVideo.classList.remove("active");
    tvStatic.pause();
    tvStatic.classList.remove("active");
    tvScreen.classList.add("blank");
    tvText.style.opacity = hasPlayedMainVideo ? 0 : 1;
  });

  playBtn.addEventListener("click", () => mainVideo.play());
  pauseBtn.addEventListener("click", () => mainVideo.pause());
  prevBtn.addEventListener("click", () => {
    mainVideo.currentTime = Math.max(0, mainVideo.currentTime - 5);
  });
  nextBtn.addEventListener("click", () => {
    mainVideo.currentTime = Math.min(mainVideo.duration, mainVideo.currentTime + 5);
  });
  volUpBtn.addEventListener("click", () => {
    mainVideo.volume = Math.min(1, mainVideo.volume + 0.1);
  });
  volDownBtn.addEventListener("click", () => {
    mainVideo.volume = Math.max(0, mainVideo.volume - 0.1);
  });
  muteBtn.addEventListener("click", () => {
    mainVideo.muted = !mainVideo.muted;
  });
  fullscreenBtn.addEventListener("click", () => {
    if (!document.fullscreenElement) mainVideo.requestFullscreen();
    else document.exitFullscreen();
  });

  // Vinyl Hotspot
  const vinylHotspot = document.getElementById("vinylHotspot");
  if (vinylHotspot) {
    vinylHotspot.addEventListener("click", () => {
      if (bgMusic.paused) {
        bgMusic.play();
        musicNotes.style.opacity = 1;
        console.log("Vinyl resumed");
      } else {
        bgMusic.pause();
        musicNotes.style.opacity = 0;
        console.log("Vinyl paused");
      }
    });
  }

  // Labubu Hotspot
  const labubuHotspot = document.getElementById("labubuHotspot");
  if (labubuHotspot) {
    const labubuSound = new Audio("media/labubu.mp3");
    labubuSound.volume = 0.6;

    labubuHotspot.addEventListener("click", () => {
      labubuSound.currentTime = 0;
      labubuSound.play().catch(err => console.log("Labubu sound error:", err));
      console.log("Labubu sound played!");
    });
  }

  // Cat Hotspot
  const catHotspot = document.getElementById("catHotspot");
  if (catHotspot) {
    const meowSound = new Audio("media/meow.mp3");
    meowSound.volume = 0.7;

    catHotspot.addEventListener("click", () => {
      meowSound.currentTime = 0;
      meowSound.play().catch(err => console.log("Meow sound error:", err));
      console.log("Meow sound played!");
    });
  }

// Channels
  const CHANNELS = {
    "1": "media/mainVideo.mp4",
    "2": "media/pussypodium.mp4",
    "3": "media/roa.mp4",
    "4": "media/asap.mp4",
    "5": "media/newborn.mp4",
    "6": "media/magi.mp4",
    "7": "media/kidcode.mp4",
    "8": "media/asmr.mp4",
    "9": "media/cat.mp4"
  };
  const savedTimes = {};
  let currentChannel = null;

  function ensureMainVideoOn() {
    tvStatic.classList.remove("active");
    tvStatic.pause();
    tvText.style.opacity = 0;
    tvScreen.classList.remove("blank");
    mainVideo.classList.add("active");
  }

  function setVideoSource(url, resumeAt) {
    const abs = new URL(url, window.location.href).href;
    const srcEl = mainVideo.querySelector("source");
    let changed = false;

    if (srcEl) {
      if (srcEl.src !== abs) {
        srcEl.src = url;
        changed = true;
      }
    } else {
      if (mainVideo.src !== abs) {
        mainVideo.src = url;
        changed = true;
      }
    }

    if (changed) {
      mainVideo.load();
      mainVideo.addEventListener(
        "loadedmetadata",
        () => {
          try { mainVideo.currentTime = resumeAt || 0; } catch {}
          const p = mainVideo.play();
          if (p && p.catch) p.catch(() => {});
        },
        { once: true }
      );
    } else {
      try { mainVideo.currentTime = resumeAt || 0; } catch {}
      const p = mainVideo.play();
      if (p && p.catch) p.catch(() => {});
    }
  }

  function switchChannel(num) {
    if (!CHANNELS[num]) return;
    ensureMainVideoOn();

    if (currentChannel && currentChannel !== num) {
      try { savedTimes[currentChannel] = mainVideo.currentTime || 0; } catch {}
    }

    const target = CHANNELS[num];
    const resumeAt = savedTimes[num] || 0;

    if (currentChannel !== num) {
      try { mainVideo.pause(); } catch {}
      setVideoSource(target, resumeAt);
      currentChannel = num;
      hasPlayedMainVideo = true;
      return;
    }

    if (mainVideo.paused) {
      const p = mainVideo.play();
      if (p && p.catch) p.catch(() => {});
    }
  }

  document.querySelectorAll(".numBtn").forEach(btn => {
    btn.addEventListener("click", () => {
      const num = (btn.textContent || "").trim();
      switchChannel(num);
    });
  });
});
