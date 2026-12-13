/* ==========================================================================
   MISS PIXEL // AERO GLASS STUDIO ENGINE
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initAmbientOrbs();
  initWallpaperSwitcher();
  initSystemTrayClock();
  initFuturisticPlayer();
});

/* 1. Subtle Glass Light Orbs */
function initAmbientOrbs() {
  const container = document.getElementById("ambient-orbs");
  if (!container) return;

  for (let i = 0; i < 14; i++) {
    const orb = document.createElement("div");
    orb.className = "glass-orb";

    const size = Math.floor(Math.random() * 38) + 14;
    const left = Math.floor(Math.random() * 96);
    const duration = (Math.random() * 14 + 12).toFixed(1);
    const delay = (Math.random() * 12).toFixed(1);

    orb.style.width = `${size}px`;
    orb.style.height = `${size}px`;
    orb.style.left = `${left}%`;
    orb.style.animationDuration = `${duration}s`;
    orb.style.animationDelay = `-${delay}s`;

    container.appendChild(orb);
  }
}

/* 2. Live Desktop Wallpaper Switcher (Persists across pages via localStorage) */
function initWallpaperSwitcher() {
  const stage = document.getElementById("wallpaper-stage");
  const chips = document.querySelectorAll("[data-wallpaper]");
  if (!stage) return;

  const savedWp = localStorage.getItem("missPixelAeroWallpaper");
  if (savedWp) {
    stage.style.backgroundImage = `url("${savedWp}")`;
    chips.forEach((chip) => {
      chip.classList.toggle("wp-active", chip.getAttribute("data-wallpaper") === savedWp);
    });
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const wpPath = chip.getAttribute("data-wallpaper");
      stage.style.backgroundImage = `url("${wpPath}")`;
      localStorage.setItem("missPixelAeroWallpaper", wpPath);

      chips.forEach((c) => c.classList.remove("wp-active"));
      chip.classList.add("wp-active");
    });
  });
}

/* 3. Live System Tray Clock */
function initSystemTrayClock() {
  const clockEl = document.getElementById("tray-clock");
  if (!clockEl) return;

  const update = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    clockEl.textContent = `${hh}:${mm}`;
  };
  update();
  setInterval(update, 15000);
}

/* 4. Futuristic 2007 Media Player (Supports local MP3s + Pure Electronic Aquatic Synth Loop) */
function initFuturisticPlayer() {
  const chassis = document.getElementById("futuristic-player");
  if (!chassis) return;

  const tracks = [
    {
      title: "01. Crystal Reef Horizon (Instrumental)",
      artist: "Miss Pixel // 2007 Aquatic & Glass Synth",
      duration: "02:30",
      file: "assets/audio/track1.mp3",
      chords: [
        [261.63, 329.63, 392.00, 493.88],
        [220.00, 261.63, 329.63, 392.00],
        [174.61, 220.00, 261.63, 329.63],
        [196.00, 246.94, 293.66, 392.00]
      ]
    },
    {
      title: "02. Aero Glass Plaza (Instrumental)",
      artist: "Miss Pixel // Wii Menu & Y2K Ambient",
      duration: "02:15",
      file: "assets/audio/track2.mp3",
      chords: [
        [293.66, 349.23, 440.00, 523.25],
        [196.00, 246.94, 293.66, 349.23],
        [261.63, 329.63, 392.00, 493.88],
        [220.00, 277.18, 329.63, 440.00]
      ]
    },
    {
      title: "03. Liquid Sunlight 2008 (Instrumental)",
      artist: "Miss Pixel // Glossy Electronic Chillout",
      duration: "02:45",
      file: "assets/audio/track3.mp3",
      chords: [
        [174.61, 220.00, 261.63, 349.23],
        [196.00, 246.94, 293.66, 392.00],
        [220.00, 261.63, 329.63, 440.00],
        [261.63, 329.63, 392.00, 523.25]
      ]
    }
  ];

  let currentIdx = 0;
  let playing = false;
  let audioObj = new Audio();
  let synthMode = false;
  let ctx = null;
  let synthInterval = null;
  let vizInterval = null;
  let elapsed = 0;

  const titleEl = document.getElementById("lcd-title");
  const artistEl = document.getElementById("lcd-artist");
  const clockEl = document.getElementById("lcd-time");
  const glowEl = document.getElementById("scrubber-glow");
  const playBtn = document.getElementById("btn-play");
  const stopBtn = document.getElementById("btn-stop");
  const prevBtn = document.getElementById("btn-prev");
  const nextBtn = document.getElementById("btn-next");
  const rows = document.querySelectorAll(".track-row");
  const bars = document.querySelectorAll(".spec-bar");

  function selectTrack(idx) {
    currentIdx = (idx + tracks.length) % tracks.length;
    const tr = tracks[currentIdx];
    titleEl.textContent = tr.title;
    artistEl.textContent = tr.artist;
    elapsed = 0;
    renderTime();

    rows.forEach((r, i) => r.classList.toggle("is-active", i === currentIdx));

    haltEngine();
    audioObj = new Audio(tr.file);
    synthMode = false;

    audioObj.addEventListener("error", () => {
      synthMode = true;
    });

    audioObj.addEventListener("ended", () => {
      selectTrack(currentIdx + 1);
      beginPlay();
    });
  }

  function beginPlay() {
    playing = true;
    playBtn.textContent = "PAUSE";
    playBtn.style.fontSize = "0.78rem";
    startBars();

    if (!synthMode) {
      audioObj.play().catch(() => {
        synthMode = true;
        runSynth();
      });
    } else {
      runSynth();
    }
  }

  function pausePlay() {
    playing = false;
    playBtn.textContent = "PLAY";
    playBtn.style.fontSize = "0.86rem";
    stopBars();
    if (!synthMode) audioObj.pause();
    if (synthInterval) {
      clearInterval(synthInterval);
      synthInterval = null;
    }
  }

  function haltEngine() {
    playing = false;
    playBtn.textContent = "PLAY";
    playBtn.style.fontSize = "0.86rem";
    stopBars();
    if (audioObj) {
      audioObj.pause();
      audioObj.currentTime = 0;
    }
    if (synthInterval) {
      clearInterval(synthInterval);
      synthInterval = null;
    }
    elapsed = 0;
    renderTime();
  }

  function runSynth() {
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioContext();
    }
    if (ctx.state === "suspended") ctx.resume();

    let step = 0;
    const triggerChord = () => {
      if (!playing) return;
      const seq = tracks[currentIdx].chords;
      const chord = seq[step % seq.length];
      const now = ctx.currentTime;

      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.032, now + 0.24);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.5);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.05);
        osc.stop(now + 1.55);
      });

      step++;
      elapsed += 1.6;
      renderTime();
    };

    triggerChord();
    synthInterval = setInterval(triggerChord, 1600);
  }

  function renderTime() {
    const secs = !synthMode && audioObj && !isNaN(audioObj.currentTime) && audioObj.currentTime > 0
      ? Math.floor(audioObj.currentTime)
      : Math.floor(elapsed);

    const mm = String(Math.floor(secs / 60)).padStart(2, "0");
    const ss = String(secs % 60).padStart(2, "0");
    clockEl.textContent = `${mm}:${ss} / ${tracks[currentIdx].duration}`;
    glowEl.style.width = `${Math.min(100, (secs % 150) / 1.5)}%`;
  }

  function startBars() {
    if (vizInterval) clearInterval(vizInterval);
    vizInterval = setInterval(() => {
      bars.forEach((b) => {
        b.style.height = `${Math.floor(Math.random() * 82) + 14}%`;
      });
      if (!synthMode && playing) renderTime();
    }, 150);
  }

  function stopBars() {
    if (vizInterval) {
      clearInterval(vizInterval);
      vizInterval = null;
    }
    bars.forEach((b) => (b.style.height = "16%"));
  }

  playBtn.addEventListener("click", () => (playing ? pausePlay() : beginPlay()));
  stopBtn.addEventListener("click", haltEngine);
  prevBtn.addEventListener("click", () => { selectTrack(currentIdx - 1); beginPlay(); });
  nextBtn.addEventListener("click", () => { selectTrack(currentIdx + 1); beginPlay(); });

  rows.forEach((row, i) => {
    row.addEventListener("click", () => { selectTrack(i); beginPlay(); });
  });

  selectTrack(0);
}
