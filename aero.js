/* ==========================================================================
   MISS PIXEL // PROJECT LUMIAERO — SEAMLESS AUDIO & AERO ENGINE
   ========================================================================== */

const LUMIAERO_TRACKS = [
  {
    title: "01. Echo of Aero",
    shortTitle: "01. Echo of Aero",
    artist: "Project LumiAero // Instrumental",
    duration: "01:55",
    file: "track1.mp3",
    cover: "art-glass-dolphin.jpg"
  },
  {
    title: "02. Fantasy Ambience",
    shortTitle: "02. Fantasy Ambience",
    artist: "Project LumiAero // Instrumental",
    duration: "02:32",
    file: "track2.mp3",
    cover: "bg-bliss-skyline.jpg"
  },
  {
    title: "03. Ikigai",
    shortTitle: "03. Ikigai",
    artist: "Project LumiAero // Instrumental",
    duration: "02:39",
    file: "track3.mp3",
    cover: "logo-lumiaero-square.jpg"
  }
];

/* Persistent Global Audio State (Never destroyed when switching pages!) */
const AeroAudioStore = {
  audio: new Audio(),
  currentIdx: 0,
  playing: false,
  isSeeking: false,
  vizInterval: null,
  initialized: false
};

document.addEventListener("DOMContentLoaded", () => {
  initPoppableBubbles();
  initAquaticLifeAndButterflies();
  initWallpaperSwitcher();
  initSystemTrayClock();
  initPersistentAudioEngine();
  bindPlayerPageUI();
  initCommunityAndMoodHub();
  initSeamlessNavigation();
});

/* 1. Seamless Navigation: Swaps <main> smoothly so music, bubbles & fish NEVER stop */
function initSeamlessNavigation() {
  document.addEventListener("click", async (e) => {
    const link = e.target.closest("a[href]");
    if (!link) return;
    if (link.hasAttribute("download") || link.target === "_blank") return;

    const href = link.getAttribute("href");
    if (!href || href.startsWith("http") || href.startsWith("#") || href.startsWith("mailto:")) return;

    // Only intercept internal HTML pages
    if (href.endsWith(".html") || href === "./" || href === "/") {
      e.preventDefault();
      await navigateToPage(href, true);
    }
  });

  window.addEventListener("popstate", () => {
    const file = window.location.pathname.split("/").pop() || "index.html";
    navigateToPage(file, false);
  });
}

async function navigateToPage(url, pushHistory = true) {
  const mainEl = document.querySelector("main");
  if (!mainEl) {
    window.location.href = url;
    return;
  }

  try {
    mainEl.classList.add("page-swapping");
    const response = await fetch(url);
    if (!response.ok) {
      window.location.href = url;
      return;
    }
    const htmlText = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlText, "text/html");
    const newMain = doc.querySelector("main");

    if (!newMain) {
      window.location.href = url;
      return;
    }

    // Swap main content & page title
    mainEl.innerHTML = newMain.innerHTML;
    document.title = doc.title;

    if (pushHistory) {
      window.history.pushState({}, "", url);
    }

    // Update active pill in top navigation
    const targetFile = url.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-pill-group .aero-pill").forEach((pill) => {
      const pillHref = pill.getAttribute("href");
      pill.classList.toggle("active", pillHref === targetFile);
    });

    // Re-bind full 3D Media Player & Community Hub controls
    bindPlayerPageUI();
    initCommunityAndMoodHub();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (err) {
    window.location.href = url;
  } finally {
    setTimeout(() => mainEl.classList.remove("page-swapping"), 60);
  }
}

/* 2. Persistent Audio Engine + Taskbar Mini-Player Sync */
function formatSecs(sec) {
  if (!sec || isNaN(sec) || !isFinite(sec)) return "00:00";
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(Math.floor(sec % 60)).padStart(2, "0");
  return `${m}:${s}`;
}

function initPersistentAudioEngine() {
  if (AeroAudioStore.initialized) return;
  AeroAudioStore.initialized = true;

  const audio = AeroAudioStore.audio;
  audio.preload = "metadata";
  audio.volume = 0.85;

  audio.addEventListener("loadedmetadata", syncAllPlayerUI);
  audio.addEventListener("timeupdate", syncAllPlayerUI);
  audio.addEventListener("ended", () => {
    selectGlobalTrack(AeroAudioStore.currentIdx + 1, true);
  });

  // Load first track metadata without auto-playing until user clicks Play
  loadGlobalTrack(0, false);

  // Taskbar Mini-Player Buttons
  const miniPlay = document.getElementById("mini-play-btn");
  const miniNext = document.getElementById("mini-next-btn");

  if (miniPlay) {
    miniPlay.addEventListener("click", () => {
      toggleGlobalPlay();
    });
  }
  if (miniNext) {
    miniNext.addEventListener("click", () => {
      selectGlobalTrack(AeroAudioStore.currentIdx + 1, true);
    });
  }

  syncAllPlayerUI();
}

function loadGlobalTrack(idx, autoPlay) {
  AeroAudioStore.currentIdx = (idx + LUMIAERO_TRACKS.length) % LUMIAERO_TRACKS.length;
  const tr = LUMIAERO_TRACKS[AeroAudioStore.currentIdx];

  AeroAudioStore.audio.pause();
  AeroAudioStore.audio.src = tr.file;
  AeroAudioStore.audio.currentTime = 0;

  if (autoPlay) {
    playGlobalAudio();
  } else {
    AeroAudioStore.playing = false;
    stopVisualizerBars();
    syncAllPlayerUI();
  }
}

function selectGlobalTrack(idx, autoPlay) {
  loadGlobalTrack(idx, autoPlay);
}

function playGlobalAudio() {
  AeroAudioStore.playing = true;
  startVisualizerBars();
  AeroAudioStore.audio.play().catch((err) => console.warn("Audio play waiting:", err));
  syncAllPlayerUI();
}

function pauseGlobalAudio() {
  AeroAudioStore.playing = false;
  stopVisualizerBars();
  AeroAudioStore.audio.pause();
  syncAllPlayerUI();
}

function stopGlobalAudio() {
  AeroAudioStore.playing = false;
  stopVisualizerBars();
  AeroAudioStore.audio.pause();
  AeroAudioStore.audio.currentTime = 0;
  syncAllPlayerUI();
}

function toggleGlobalPlay() {
  if (AeroAudioStore.playing) {
    pauseGlobalAudio();
  } else {
    playGlobalAudio();
  }
}

function startVisualizerBars() {
  if (AeroAudioStore.vizInterval) clearInterval(AeroAudioStore.vizInterval);
  AeroAudioStore.vizInterval = setInterval(() => {
    const bars = document.querySelectorAll(".spec-bar");
    if (!bars.length) return;
    bars.forEach((b) => {
      b.style.height = `${Math.floor(Math.random() * 82) + 14}%`;
    });
  }, 140);
}

function stopVisualizerBars() {
  if (AeroAudioStore.vizInterval) {
    clearInterval(AeroAudioStore.vizInterval);
    AeroAudioStore.vizInterval = null;
  }
  document.querySelectorAll(".spec-bar").forEach((b) => (b.style.height = "16%"));
}

/* Synchronizes both the Taskbar Mini-Player AND the Full 3D Media Player (when open) */
function syncAllPlayerUI() {
  const tr = LUMIAERO_TRACKS[AeroAudioStore.currentIdx];
  const audio = AeroAudioStore.audio;
  const cur = audio ? audio.currentTime : 0;
  const dur = audio && audio.duration && isFinite(audio.duration) ? audio.duration : null;

  // 1. Taskbar Mini-Player
  const miniTitle = document.getElementById("mini-track-title");
  const miniPlay = document.getElementById("mini-play-btn");
  const miniDot = document.getElementById("mini-eq-dot");

  if (miniTitle) miniTitle.textContent = tr.shortTitle;
  if (miniPlay) miniPlay.textContent = AeroAudioStore.playing ? "❚❚" : "▶";
  if (miniDot) miniDot.classList.toggle("is-playing", AeroAudioStore.playing);

  // 2. Full 3D Player Page Elements (if currently on player.html)
  const titleEl = document.getElementById("lcd-title");
  const artistEl = document.getElementById("lcd-artist");
  const coverEl = document.getElementById("lcd-cover");
  const clockEl = document.getElementById("lcd-time");
  const seekSlider = document.getElementById("seek-slider");
  const playBtn = document.getElementById("btn-play");
  const rows = document.querySelectorAll(".track-row");

  if (titleEl) titleEl.textContent = tr.title;
  if (artistEl) artistEl.textContent = tr.artist;
  if (coverEl && !coverEl.src.endsWith(tr.cover)) coverEl.src = tr.cover;
  if (playBtn) playBtn.textContent = AeroAudioStore.playing ? "PAUSE" : "PLAY";

  if (clockEl) {
    const totalStr = dur ? formatSecs(dur) : tr.duration;
    clockEl.textContent = `${formatSecs(cur)} / ${totalStr}`;
  }

  if (seekSlider && !AeroAudioStore.isSeeking) {
    if (dur && dur > 0) {
      seekSlider.max = Math.floor(dur);
      seekSlider.value = Math.floor(cur);
    } else {
      seekSlider.value = 0;
    }
  }

  if (rows.length) {
    rows.forEach((r, i) => r.classList.toggle("is-active", i === AeroAudioStore.currentIdx));
  }
}

/* Re-binds controls whenever player.html is loaded or navigated into */
function bindPlayerPageUI() {
  const chassis = document.getElementById("futuristic-player");
  if (!chassis) return;

  // Restore saved player shell skin
  const skinPills = document.querySelectorAll("[data-player-skin]");
  const savedSkin = localStorage.getItem("missPixelPlayerSkin");
  if (savedSkin !== null) {
    chassis.className = `futuristic-player-chassis ${savedSkin}`.trim();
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

  const seekSlider = document.getElementById("seek-slider");
  const volSlider = document.getElementById("vol-slider");
  const playBtn = document.getElementById("btn-play");
  const stopBtn = document.getElementById("btn-stop");
  const prevBtn = document.getElementById("btn-prev");
  const nextBtn = document.getElementById("btn-next");
  const rwBtn = document.getElementById("btn-rw");
  const ffBtn = document.getElementById("btn-ff");
  const rows = document.querySelectorAll(".track-row");

  if (volSlider) {
    volSlider.value = AeroAudioStore.audio.volume;
    volSlider.addEventListener("input", () => {
      AeroAudioStore.audio.volume = parseFloat(volSlider.value);
    });
  }

  if (seekSlider) {
    seekSlider.addEventListener("input", () => {
      AeroAudioStore.isSeeking = true;
      const previewTime = parseFloat(seekSlider.value);
      const audio = AeroAudioStore.audio;
      const tr = LUMIAERO_TRACKS[AeroAudioStore.currentIdx];
      const dur = audio && audio.duration && isFinite(audio.duration) ? formatSecs(audio.duration) : tr.duration;
      const clockEl = document.getElementById("lcd-time");
      if (clockEl) clockEl.textContent = `${formatSecs(previewTime)} / ${dur}`;
    });

    seekSlider.addEventListener("change", () => {
      const audio = AeroAudioStore.audio;
      if (audio && audio.duration && isFinite(audio.duration)) {
        audio.currentTime = parseFloat(seekSlider.value);
      }
      AeroAudioStore.isSeeking = false;
      syncAllPlayerUI();
    });
  }

  if (rwBtn) {
    rwBtn.addEventListener("click", () => {
      AeroAudioStore.audio.currentTime = Math.max(0, AeroAudioStore.audio.currentTime - 10);
      syncAllPlayerUI();
    });
  }

  if (ffBtn) {
    ffBtn.addEventListener("click", () => {
      const audio = AeroAudioStore.audio;
      if (!audio.duration) return;
      audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);
      syncAllPlayerUI();
    });
  }

  if (playBtn) playBtn.addEventListener("click", toggleGlobalPlay);
  if (stopBtn) stopBtn.addEventListener("click", stopGlobalAudio);
  if (prevBtn) prevBtn.addEventListener("click", () => selectGlobalTrack(AeroAudioStore.currentIdx - 1, true));
  if (nextBtn) nextBtn.addEventListener("click", () => selectGlobalTrack(AeroAudioStore.currentIdx + 1, true));

  rows.forEach((row, i) => {
    row.addEventListener("click", (e) => {
      if (e.target.closest(".dl-chip")) return;
      selectGlobalTrack(i, true);
    });
  });

  if (AeroAudioStore.playing) startVisualizerBars();
  syncAllPlayerUI();
}

/* 3. Interactive Poppable Iridescent Soap Bubbles */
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

    const size = Math.floor(Math.random() * 48) + 22;
    const left = Math.floor(Math.random() * 94) + 2;
    const duration = (Math.random() * 11 + 9).toFixed(1);
    const delay = (Math.random() * 8).toFixed(1);

    b.style.width = `${size}px`;
    b.style.height = `${size}px`;
    b.style.left = `${left}%`;
    b.style.animationDuration = `${duration}s`;
    b.style.animationDelay = `-${delay}s`;
    b.title = "Click to pop bubble";

    const popHandler = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (b.classList.contains("popping")) return;
      b.classList.add("popping");
      playBubblePopSound();
      poppedCounter++;
      if (counterEl) counterEl.textContent = `BUBBLES POPPED: ${poppedCounter}`;

      setTimeout(() => {
        b.remove();
        spawnBubble();
      }, 260);
    };
    b.addEventListener("pointerdown", popHandler);

    field.appendChild(b);
  }

  for (let i = 0; i < 20; i++) {
    spawnBubble();
  }
}

/* 4. Swimming Clownfish, Yellow Tangs & Iridescent Prism Butterflies */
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
      <path d="M44,15 Q50,36 44,57 L53,57 Q59,36 53,15 Z" fill="#ffffff" stroke="#1a1a1a" stroke-width="1.8"/>
      <path d="M74,14 Q80,36 74,58 L83,57 Q89,36 83,15 Z" fill="#ffffff" stroke="#1a1a1a" stroke-width="1.8"/>
      <path d="M48,14 Q62,2 76,14 Z" fill="url(#cfBody)" stroke="#1a1a1a" stroke-width="1.8"/>
      <ellipse cx="66" cy="43" rx="10" ry="6" transform="rotate(-20 66 43)" fill="#ff8c1a" stroke="#1a1a1a" stroke-width="1.5"/>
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

/* 5. Live Desktop Wallpaper Switcher */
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

/* 6. Live System Tray Clock */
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


/* 7. Interactive Pastel Mood Tracker & LumiAero Community Wall */
function initCommunityAndMoodHub() {
  const moodTiles = document.querySelectorAll("[data-mood-label]");
  const moodStatus = document.getElementById("mood-status-text");

  if (moodTiles.length && moodStatus) {
    const savedMood = localStorage.getItem("lumiAeroUserMood");
    if (savedMood) {
      moodStatus.textContent = `Current Aura: ${savedMood}`;
      moodTiles.forEach((t) => {
        t.classList.toggle("mood-selected", t.getAttribute("data-mood-label") === savedMood);
      });
    }

    moodTiles.forEach((tile) => {
      tile.addEventListener("click", () => {
        const label = tile.getAttribute("data-mood-label");
        localStorage.setItem("lumiAeroUserMood", label);
        moodStatus.textContent = `Current Aura: ${label}`;
        moodTiles.forEach((t) => t.classList.remove("mood-selected"));
        tile.classList.add("mood-selected");
      });
    });
  }

  const wallForm = document.getElementById("lumi-wall-form");
  const wallList = document.getElementById("lumi-wall-list");
  if (wallForm && wallList) {
    const defaultPosts = [
      { author: "Miss Pixel (Creator)", text: "Welcome to Project LumiAero! Put on Echo of Aero, pop some bubbles and unwind.", hearts: 12 },
      { author: "Lina // Leipzig", text: "Listening to Ikigai while watching the clouds drift by — pure nostalgia.", hearts: 7 },
      { author: "Alex // Cloud Nine", text: "Love the mix of classic 2007 Frutiger Aero glass and soft pastel pink!", hearts: 9 }
    ];

    let posts = defaultPosts;
    try {
      const stored = JSON.parse(localStorage.getItem("lumiAeroCommunityPosts"));
      if (Array.isArray(stored) && stored.length) posts = stored;
    } catch (e) {}

    const renderPosts = () => {
      wallList.innerHTML = "";
      posts.forEach((post, idx) => {
        const item = document.createElement("div");
        item.className = "feed-item";
        item.innerHTML = `
          <div class="feed-header">
            <span>${escapeHtml(post.author)}</span>
            <button type="button" class="react-btn" data-heart-idx="${idx}">♥ ${post.hearts}</button>
          </div>
          <p style="font-size:0.88rem; color:#104066; line-height:1.45;">${escapeHtml(post.text)}</p>
        `;
        wallList.appendChild(item);
      });

      wallList.querySelectorAll("[data-heart-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = parseInt(btn.getAttribute("data-heart-idx"), 10);
          posts[i].hearts += 1;
          localStorage.setItem("lumiAeroCommunityPosts", JSON.stringify(posts));
          renderPosts();
        });
      });
    };

    renderPosts();

    wallForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("wall-name-input");
      const msgInput = document.getElementById("wall-msg-input");
      const author = (nameInput && nameInput.value.trim()) || "Aero Guest";
      const text = msgInput && msgInput.value.trim();
      if (!text) return;

      posts.unshift({ author, text, hearts: 1 });
      posts = posts.slice(0, 12);
      localStorage.setItem("lumiAeroCommunityPosts", JSON.stringify(posts));
      if (msgInput) msgInput.value = "";
      renderPosts();
    });
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
