/* ==========================================================================
   MISS PIXEL // PROJECT LUMIAERO — AERO GLASS STUDIO ENGINE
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

/* 2. Live Desktop Wallpaper Switcher */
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

/* 4. Futuristic 2007 Media Player (Project LumiAero Tracks) */
function initFuturisticPlayer() {
  const chassis = document.getElementById("futuristic-player");
  if (!chassis) return;

  const tracks = [
    {
      title: "01. Echo of Aero",
      artist: "Project LumiAero // Instrumental",
      duration: "01:55",
      file: "track1.mp3"
    },
    {
      title: "02. Fantasy Ambience",
      artist: "Project LumiAero // Instrumental",
      duration: "02:32",
      file: "track2.mp3"
    },
    {
      title: "03. Ikigai",
      artist: "Project LumiAero // Instrumental",
      duration: "02:39",
      file: "track3.mp3"
    }
  ];

  let currentIdx = 0;
  let playing = false;
  let audioObj = new Audio();
  let vizInterval = null;

  const titleEl = document.getElementById("lcd-title");
  const artistEl = document.getElementById("lcd-artist");
  const clockEl = document.getElementById("lcd-time");
  const grooveEl = document.querySelector(".scrubber-groove");
  const glowEl = document.getElementById("scrubber-glow");
  const playBtn = document.getElementById("btn-play");
  const stopBtn = document.getElementById("btn-stop");
  const prevBtn = document.getElementById("btn-prev");
  const nextBtn = document.getElementById("btn-next");
  const rows = document.querySelectorAll(".track-row");
  const bars = document.querySelectorAll(".spec-bar");

  function formatSecs(sec) {
    if (!sec || isNaN(sec) || !isFinite(sec)) return "00:00";
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(Math.floor(sec % 60)).padStart(2, "0");
    return `${m}:${s}`;
  }

  function renderTime() {
    const cur = audioObj ? audioObj.currentTime : 0;
    const dur = audioObj && audioObj.duration && isFinite(audioObj.duration)
      ? audioObj.duration
      : null;

    const totalStr = dur ? formatSecs(dur) : tracks[currentIdx].duration;
    clockEl.textContent = `${formatSecs(cur)} / ${totalStr}`;

    if (dur && dur > 0) {
      glowEl.style.width = `${Math.min(100, (cur / dur) * 100)}%`;
    } else {
      glowEl.style.width = "0%";
    }
  }

  function selectTrack(idx) {
    currentIdx = (idx + tracks.length) % tracks.length;
    const tr = tracks[currentIdx];
    titleEl.textContent = tr.title;
    artistEl.textContent = tr.artist;

    rows.forEach((r, i) => r.classList.toggle("is-active", i === currentIdx));

    haltEngine();
    audioObj = new Audio(tr.file);
    audioObj.preload = "metadata";

    audioObj.addEventListener("loadedmetadata", renderTime);
    audioObj.addEventListener("timeupdate", renderTime);
    audioObj.addEventListener("ended", () => {
      selectTrack(currentIdx + 1);
      beginPlay();
    });

    renderTime();
  }

  function beginPlay() {
    playing = true;
    playBtn.textContent = "PAUSE";
    playBtn.style.fontSize = "0.78rem";
    startBars();
    audioObj.play().catch((err) => {
      console.warn("Playback waiting for user gesture or file:", err);
    });
  }

  function pausePlay() {
    playing = false;
    playBtn.textContent = "PLAY";
    playBtn.style.fontSize = "0.86rem";
    stopBars();
    if (audioObj) audioObj.pause();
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
    renderTime();
  }

  function startBars() {
    if (vizInterval) clearInterval(vizInterval);
    vizInterval = setInterval(() => {
      bars.forEach((b) => {
        b.style.height = `${Math.floor(Math.random() * 82) + 14}%`;
      });
    }, 140);
  }

  function stopBars() {
    if (vizInterval) {
      clearInterval(vizInterval);
      vizInterval = null;
    }
    bars.forEach((b) => (b.style.height = "16%"));
  }

  if (grooveEl) {
    grooveEl.addEventListener("click", (e) => {
      if (!audioObj || !audioObj.duration || !isFinite(audioObj.duration)) return;
      const rect = grooveEl.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      audioObj.currentTime = ratio * audioObj.duration;
      renderTime();
    });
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
