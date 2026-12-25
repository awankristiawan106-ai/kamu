// === PENGATURAN YANG BISA KAMU UBAH ===
const PASSCODE = "1124"; // Ganti dengan 4 digit PIN spesialmu

const LETTER_CONTENT = `For you,

I’m writing this little note simply because you’ve been on my mind. Even though we just met and have only seen each other once, whenever I think of you, it always brings a quiet sense of joy and happiness.

Your smile, your voice, and your laugh still linger in my head, and I quietly hope we get to meet again someday. I really want to get to know you better, and I’m always willing to put in the effort.

I know you carry stories and wounds from the past that make you guard your heart a little closer. You never have to rush to open up, and you never have to force yourself to trust anyone just to make me happy.

We can take things slow at your own pace. I’m not here to ask for anything—just to show up sincerely, respect your boundaries, and prove myself through actions rather than words.

I hope you get to keep smiling and laughing genuinely. Wishing your days are filled with peace and safety.

Always wishing you the very best.`;
// =======================================

const introScreen = document.getElementById("intro-screen");
const openGiftBtn = document.getElementById("open-gift-btn");
const flowerOverlay = document.getElementById("flower-transition");
const mainContent = document.getElementById("main-content");

const lockTrigger = document.getElementById("lock-trigger");
const keypadContainer = document.getElementById("keypad-container");
const dots = document.querySelectorAll("#passcode-dots span");
const errorMsg = document.getElementById("error-msg");

const loadingScreen = document.getElementById("loading-screen");
const loadingText = document.getElementById("loading-text");
const secretContent = document.getElementById("secret-content");
const typewriterEl = document.getElementById("typewriter-text");

const bgMusic = document.getElementById("bg-music");
const musicToggle = document.getElementById("music-toggle");

let currentInput = "";
let isOpeningGift = false;
let audioFadeTimer = null;

function playBackgroundMusic() {
  if (!bgMusic) return;

  if (audioFadeTimer) {
    clearInterval(audioFadeTimer);
    audioFadeTimer = null;
  }

  bgMusic.volume = 0;
  bgMusic.play().then(() => {
    let vol = 0;
    audioFadeTimer = setInterval(() => {
      vol = Math.min(0.6, vol + 0.05);
      bgMusic.volume = vol;
      if (vol >= 0.6) {
        clearInterval(audioFadeTimer);
        audioFadeTimer = null;
      }
    }, 120);
  }).catch(() => {
    // Abaikan jika browser masih menahan pemutaran otomatis
  });
}

// 1. Klik kotak kado -> Bunga memenuhi layar smooth -> Masuk halaman utama
openGiftBtn.addEventListener("click", () => {
  if (isOpeningGift) return;
  isOpeningGift = true;

  playBackgroundMusic();

  const flowers = ["🌹", "🌸", "🌺", "🌷", "💐"];
  const fragment = document.createDocumentFragment();

  flowerOverlay.innerHTML = "";
  flowerOverlay.classList.remove("fade-out");

  // Sedikit jeda 1 frame agar transisi opacity backdrop terasa halus
  requestAnimationFrame(() => {
    flowerOverlay.classList.add("covering");
  });

  const cols = 12;
  const rows = 4;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const el = document.createElement("div");
      el.className = "falling-flower";
      el.textContent = flowers[(r + c + Math.floor(Math.random() * 2)) % flowers.length];

      const baseX = (c / (cols - 1)) * 96;
      const jitterX = (Math.random() - 0.5) * 7;
      const xPos = Math.max(-2, Math.min(96, baseX + jitterX));
      const delay = r * 0.16 + Math.random() * 0.22;
      const duration = 2.4 + Math.random() * 0.7;
      const rotStart = (Math.random() - 0.5) * 40;
      const rotEnd = rotStart + (Math.random() > 0.5 ? 150 : -150);

      el.style.setProperty("--x", `${xPos}vw`);
      el.style.setProperty("--delay", `${delay.toFixed(2)}s`);
      el.style.setProperty("--dur", `${duration.toFixed(2)}s`);
      el.style.setProperty("--sway-dur", `${(1.8 + Math.random() * 1.1).toFixed(2)}s`);
      el.style.setProperty("--rot-start", `${rotStart.toFixed(0)}deg`);
      el.style.setProperty("--rot-end", `${rotEnd.toFixed(0)}deg`);
      el.style.fontSize = `${(3.1 + Math.random() * 1.8).toFixed(2)}rem`;

      fragment.appendChild(el);
    }
  }

  flowerOverlay.appendChild(fragment);

  // Ganti halaman di balik tirai saat bunga sudah padat menutupi layar
  setTimeout(() => {
    introScreen.classList.remove("active");
    mainContent.classList.remove("hidden");
    if (musicToggle) musicToggle.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "instant" });
  }, 1350);

  // Mulai fade-out halus
  setTimeout(() => {
    flowerOverlay.classList.add("fade-out");
  }, 1950);

  // Bersihkan setelah transisi selesai
  setTimeout(() => {
    flowerOverlay.classList.remove("covering", "fade-out");
    flowerOverlay.innerHTML = "";
    isOpeningGift = false;
  }, 2950);
});

// 2. Klik gembok -> Tampilkan keypad
lockTrigger.addEventListener("click", () => {
  lockTrigger.classList.add("hidden");
  keypadContainer.classList.remove("hidden");
});

// 3. Fungsi Keypad
function updateDots() {
  dots.forEach((dot, index) => {
    dot.classList.toggle("filled", index < currentInput.length);
  });
}

function pressKey(num) {
  if (currentInput.length >= 4) return;
  currentInput += num;
  errorMsg.textContent = "";
  updateDots();

  if (currentInput.length === 4) {
    setTimeout(checkPasscode, 200);
  }
}

function deleteKey() {
  currentInput = currentInput.slice(0, -1);
  updateDots();
}

function clearKey() {
  currentInput = "";
  errorMsg.textContent = "";
  updateDots();
}

function checkPasscode() {
  if (currentInput === PASSCODE) {
    mainContent.classList.add("hidden");
    loadingScreen.classList.add("active");

    setTimeout(() => {
      loadingText.textContent = "✓ Unlocked";
      document.querySelector(".rose-spinner").style.display = "none";
    }, 2000);

    setTimeout(() => {
      loadingScreen.classList.remove("active");
      secretContent.classList.remove("hidden");
      startTypewriter();
    }, 3200);
  } else {
    errorMsg.textContent = "Passcode salah, coba lagi ya!";
    currentInput = "";
    updateDots();
  }
}

// 4. Efek mengetik otomatis untuk surat
function startTypewriter() {
  let i = 0;
  typewriterEl.textContent = "";
  function type() {
    if (i < LETTER_CONTENT.length) {
      typewriterEl.textContent += LETTER_CONTENT.charAt(i);
      i++;
      setTimeout(type, 35);
    }
  }
  type();
}

// 5. Tombol Mute / Unmute Musik
if (musicToggle && bgMusic) {
  musicToggle.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic.play().catch(() => {});
      musicToggle.textContent = "🔊";
    } else {
      bgMusic.pause();
      musicToggle.textContent = "🔇";
    }
  });
}