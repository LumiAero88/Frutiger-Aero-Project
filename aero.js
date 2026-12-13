/* ==========================================================================
   MISS PIXEL // PROJECT LUMIAERO — DELUXE INTERACTIVE ENGINE
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initPoppableBubbles();
  initAquaticLifeAndButterflies();
  initWallpaperSwitcher();
  initSystemTrayClock();
  initDeluxeMediaPlayer();
});

/* 1. Interactive Poppable Iridescent Soap Bubbles (with soft water-plop sound) */
function initPoppableBubbles() {
  const field = document.getElementById("bubble-field");
  if (!field) return;

  let popCtx = null;
  let poppedCounter = 0;
  const counterEl = document.getElementById("bubble-pop-count");

  function playBubblePopSound() {
    try {
      if (!popCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        popCtx = new AudioContext();
      }
      if (popCtx.state === "suspended") popCtx.resume();

      const now = popCtx.currentTime;
      const osc = popCtx.createOscillator();
      const gain = popCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.09);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      osc.connect(gain);
      gain.connect(popCtx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch (e) {}
  }

  function spawnBubble() {
    const b = document.createElement("div");
    b.className = "soap-bubble";

    const size = Math.floor(Math.random() * 48) + 22; // 22px - 70px
    const left = Math.floor(Math.random() * 94) + 2;
    const duration = (Math.random() * 11 + 9).toFixed(1);
    const delay = (Math.random() * 8).toFixed(1);

    b.style.width = `${size}px`;
    b.style.height = `${size}px`;
    b.style.left = `${left}%`;
    b.style.animationDuration = `${duration}s`;
    b.style.animationDelay = `-${delay}s`;
    b.title = "Click to pop bubble";

    b.addEventListener("click", (e) => {
      e.stopPropagation();
      if (b.classList.contains("popping")) return;
      b.classList.add("popping");
      playBubblePopSound();
      poppedCounter++;
      if (counterEl) counterEl.textContent = `BUBBLES POPPED: ${poppedCounter}`;

      setTimeout(() => {
        b.remove();
        spawnBubble();
      }, 280);
    });

    field.appendChild(b);
  }

  for (let i = 0; i < 20; i++) {
    spawnBubble();
  }
}

/* 2. Swimming Clownfish, Yellow Tangs & Iridescent MSN-Style Prism Butterflies */
function initAquaticLifeAndButterflies() {
  const layer = document.getElementById("aquatic-life-layer");
  if (!layer) return;

  const clownfishSVG = `
    <svg width="86" height="52" viewBox="0 0 120 72" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cfBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ff9e2c"/>
          <stop offset="50%" stop-color="#ff5e00"/>
          <stop offset="100%" stop-color="#cc3700"/>
        </linearGradient>
      </defs>
      <path d="M22,36 L4,18 Q10,36 4,54 Z" fill="url(#cfBody)" stroke="#1a1a1a" stroke-width="2"/>
      <ellipse cx="64" cy="36" rx="44" ry="23" fill="url(#cfBody)" stroke="#1a1a1a" stroke-width="2"/>
      <!-- White Clownfish Stripes -->
      <path d="M44,15 Q50,36 44,57 L53,57 Q59,36 53,15 Z" fill="#ffffff" stroke="#1a1a1a" stroke-width="1.8"/>
      <path d="M74,14 Q80,36 74,58 L83,57 Q89,36 83,15 Z" fill="#ffffff" stroke="#1a1a1a" stroke-width="1.8"/>
      <!-- Top & Side Fins -->
      <path d="M48,14 Q62,2 76,14 Z" fill="url(#cfBody)" stroke="#1a1a1a" stroke-width="1.8"/>
      <ellipse cx="66" cy="43" rx="10" ry="6" transform="rotate(-20 66 43)" fill="#ff8c1a" stroke="#1a1a1a" stroke-width="1.5"/>
      <!-- Eye & Gloss -->
      <circle cx="95" cy="31" r="4.5" fill="#111"/>
      <circle cx="96.5" cy="29.5" r="1.6" fill="#fff"/>
      <ellipse cx="64" cy="23" rx="26" ry="5" fill="#ffffff" opacity="0.35"/>
    </svg>`;

  const yellowTangSVG = `
    <svg width="78" height="58" viewBox="0 0 110 82" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="ytBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff44f"/>
          <stop offset="55%" stop-color="#ffd000"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
      </defs>
      <path d="M22,41 L4,22 L8,41 L4,60 Z" fill="url(#ytBody)" stroke="#b45309" stroke-width="1.8"/>
      <path d="M20,41 C34,10 82,12 102,41 C82,70 34,72 20,41 Z" fill="url(#ytBody)" stroke="#b45309" stroke-width="1.8"/>
      <line x1="26" y1="41" x2="42" y2="41" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      <circle cx="84" cy="36" r="4.2" fill="#111"/>
      <circle cx="85.2" cy="34.8" r="1.5" fill="#fff"/>
      <ellipse cx="60" cy="26" rx="22" ry="5" fill="#ffffff" opacity="0.45"/>
    </svg>`;

  const prismButterflySVG = `
    <svg width="68" height="56" viewBox="0 0 100 84" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bfWing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="35%" stop-color="#a855f7"/>
          <stop offset="70%" stop-color="#34d399"/>
          <stop offset="100%" stop-color="#fde047"/>
        </linearGradient>
      </defs>
      <g class="wing-flap">
        <path d="M48,42 C24,10 4,16 12,42 C18,56 36,54 48,46 Z" fill="url(#bfWing)" stroke="#ffffff" stroke-width="2.2" opacity="0.9"/>
        <path d="M48,46 C26,50 14,68 28,76 C40,82 46,62 48,48 Z" fill="url(#bfWing)" stroke="#ffffff" stroke-width="2" opacity="0.9"/>
        <path d="M52,42 C76,10 96,16 88,42 C82,56 64,54 52,46 Z" fill="url(#bfWing)" stroke="#ffffff" stroke-width="2.2" opacity="0.9"/>
        <path d="M52,46 C74,50 86,68 72,76 C60,82 54,62 52,48 Z" fill="url(#bfWing)" stroke="#ffffff" stroke-width="2" opacity="0.9"/>
      </g>
      <rect x="48.5" y="28" width="3" height="28" rx="1.5" fill="#ffffff"/>
    </svg>`;

  const creatures = [
    { html: clownfishSVG, top: "68%", anim: "swimRight 26s linear infinite", delay: "-4s" },
    { html: yellowTangSVG, top: "78%", anim: "swimLeft 31s linear infinite", delay: "-12s" },
    { html: clownfishSVG, top: "84%", anim: "swimRight 35s linear infinite", delay: "-19s" },
    { html: prismButterflySVG, top: "14%", anim: "flutterButterfly 28s ease-in-out infinite", delay: "-3s" },
    { html: prismButterflySVG, top: "24%", anim: "flutterButterfly 34s ease-in-out infinite", delay: "-17s" }
  ];

  creatures.forEach((c) => {
    const el = document.createElement("div");
    el.className = "aero-swimmer";
    el.style.top = c.top;
    el.style.animation = c.anim;
    el.style.animationDelay = c.delay;
    el.innerHTML = c.html;
    layer.appendChild(el);
  });
}

/* 3. Live Desktop Wallpaper Switcher */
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

/* 4. Live System Tray Clock */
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

/* 5. Deluxe Customizable 2007 Media Player (Skins + Real Scrubber Seeking + -10s/+10s + Volume + Download) */
function initDeluxeMediaPlayer() {
  const chassis = document.getElementById("futuristic-player");
  if (!chassis) return;

  // Player Skin Switcher
  const skinPills = document.querySelectorAll("[data-player-skin]");
  const savedSkin = localStorage.getItem("missPixelPlayerSkin");
  if (savedSkin) {
    chassis.className = `futuristic-player-chassis ${savedSkin}`;
    skinPills.forEach((p) => p.classList.toggle("skin-active", p.getAttribute("data-player-skin") === savedSkin));
  }

  skinPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const skinClass = pill.getAttribute("data-player-skin");
      chassis.className = `futuristic-player-chassis ${skinClass}`.trim();
      localStorage.setItem("missPixelPlayerSkin", skinClass);
      skinPills.forEach((p) => p.classList.remove("skin-active"));
      pill.classList.add("skin-active");
    });
  });

  const tracks = [
    {
      title: "01. Echo of Aero",
      artist: "Project LumiAero // Instrumental",
      duration: "01:55",
      file: "track1.mp3",
      cover: "art-glass-dolphin.jpg"
    },
    {
      title: "02. Fantasy Ambience",
      artist: "Project LumiAero // Instrumental",
      duration: "02:32",
      file: "track2.mp3",
      cover: "bg-bliss-skyline.jpg"
    },
    {
      title: "03. Ikigai",
      artist: "Project LumiAero // Instrumental",
      duration: "02:39",
      file: "track3.mp3",
      cover: "art-prism-butterfly.jpg"
    }
  ];

  let currentIdx = 0;
  let playing = false;
  let isSeeking = false;
  let audioObj = new Audio();
  let vizInterval = null;

  const titleEl = document.getElementById("lcd-title");
  const artistEl = document.getElementById("lcd-artist");
  const coverEl = document.getElementById("lcd-cover");
  const clockEl = document.getElementById("lcd-time");
  const seekSlider = document.getElementById("seek-slider");
  const volSlider = document.getElementById("vol-slider");
  const playBtn = document.getElementById("btn-play");
  const stopBtn = document.getElementById("btn-stop");
  const prevBtn = document.getElementById("btn-prev");
  const nextBtn = document.getElementById("btn-next");
  const rwBtn = document.getElementById("btn-rw");
  const ffBtn = document.getElementById("btn-ff");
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

    if (seekSlider && !isSeeking) {
      if (dur && dur > 0) {
        seekSlider.max = Math.floor(dur);
        seekSlider.value = Math.floor(cur);
      } else {
        seekSlider.value = 0;
      }
    }
  }

  function selectTrack(idx) {
    currentIdx = (idx + tracks.length) % tracks.length;
    const tr = tracks[currentIdx];
    titleEl.textContent = tr.title;
    artistEl.textContent = tr.artist;
    if (coverEl) coverEl.src = tr.cover;

    rows.forEach((r, i) => r.classList.toggle("is-active", i === currentIdx));

    haltEngine();
    audioObj = new Audio(tr.file);
    audioObj.preload = "metadata";
    if (volSlider) audioObj.volume = parseFloat(volSlider.value);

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
    startBars();
    audioObj.play().catch((err) => console.warn("Audio playback info:", err));
  }

  function pausePlay() {
    playing = false;
    playBtn.textContent = "PLAY";
    stopBars();
    if (audioObj) audioObj.pause();
  }

  function haltEngine() {
    playing = false;
    playBtn.textContent = "PLAY";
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

  // Smooth Range Slider Seeking (Vorspulen / Zurückspulen)
  if (seekSlider) {
    seekSlider.addEventListener("input", () => {
      isSeeking = true;
      const previewTime = parseFloat(seekSlider.value);
      const dur = audioObj && audioObj.duration && isFinite(audioObj.duration)
        ? formatSecs(audioObj.duration)
        : tracks[currentIdx].duration;
      clockEl.textContent = `${formatSecs(previewTime)} / ${dur}`;
    });

    seekSlider.addEventListener("change", () => {
      if (audioObj && audioObj.duration && isFinite(audioObj.duration)) {
        audioObj.currentTime = parseFloat(seekSlider.value);
      }
      isSeeking = false;
      renderTime();
    });
  }

  // -10s / +10s Skip Buttons
  if (rwBtn) {
    rwBtn.addEventListener("click", () => {
      if (!audioObj) return;
      audioObj.currentTime = Math.max(0, audioObj.currentTime - 10);
      renderTime();
    });
  }

  if (ffBtn) {
    ffBtn.addEventListener("click", () => {
      if (!audioObj || !audioObj.duration) return;
      audioObj.currentTime = Math.min(audioObj.duration, audioObj.currentTime + 10);
      renderTime();
    });
  }

  // Volume Control
  if (volSlider) {
    volSlider.addEventListener("input", () => {
      if (audioObj) audioObj.volume = parseFloat(volSlider.value);
    });
  }

  playBtn.addEventListener("click", () => (playing ? pausePlay() : beginPlay()));
  stopBtn.addEventListener("click", haltEngine);
  prevBtn.addEventListener("click", () => { selectTrack(currentIdx - 1); beginPlay(); });
  nextBtn.addEventListener("click", () => { selectTrack(currentIdx + 1); beginPlay(); });

  rows.forEach((row, i) => {
    row.addEventListener("click", (e) => {
      if (e.target.closest(".dl-chip")) return; // allow download link click without restarting
      selectTrack(i);
      beginPlay();
    });
  });

  selectTrack(0);
}
