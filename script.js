document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // KONFIGURASI UTAMA
  // ==========================================
  const targetEmail = ["kevingautama3858", "gmail.com"].join("@");
  const CONFIG = {
    specialDateCode: "15122010",
    formSubmitEndpoint: `https://formsubmit.co/ajax/${targetEmail}`,
    recipientName: "Vanetta",
    targetStars: 16,
  };

  const state = {
    quiz1: "",
    quiz2: "",
    codeAttempts: 0,
    enteredCode: "",
    caughtStars: 0,
  };

  // ==========================================
  // 1. ANIMASI PARTIKEL BINTANG & CAHAYA PASTEL
  // ==========================================
  const canvas = document.getElementById("starfield");
  const ctx = canvas.getContext("2d");
  let stars = [];
  let shootingStars = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function initStars() {
    const count = Math.min(85, Math.floor((window.innerWidth * window.innerHeight) / 7500));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 1.9 + 0.5,
      alpha: Math.random() * 0.8 + 0.2,
      alphaSpeed: (Math.random() * 0.015 + 0.005) * (Math.random() < 0.5 ? 1 : -1),
      driftY: -(Math.random() * 0.22 + 0.06),
      isGold: Math.random() < 0.35,
    }));
  }

  function spawnShootingStar() {
    if (shootingStars.length < 1 && Math.random() < 0.008) {
      shootingStars.push({
        x: Math.random() * canvas.width * 0.8,
        y: Math.random() * canvas.height * 0.35,
        len: Math.random() * 70 + 50,
        speed: Math.random() * 6 + 6,
        alpha: 1,
      });
    }
  }

  function animateSky() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    stars.forEach((star) => {
      star.alpha += star.alphaSpeed;
      if (star.alpha >= 1 || star.alpha <= 0.15) star.alphaSpeed *= -1;
      star.y += star.driftY;
      if (star.y < -5) {
        star.y = canvas.height + 5;
        star.x = Math.random() * canvas.width;
      }

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = star.isGold
        ? `rgba(255, 224, 140, ${star.alpha})`
        : `rgba(255, 248, 255, ${star.alpha})`;
      ctx.shadowBlur = star.isGold ? 8 : 4;
      ctx.shadowColor = star.isGold ? "#ffd166" : "#ffffff";
      ctx.fill();
    });

    spawnShootingStar();
    shootingStars.forEach((s, index) => {
      ctx.save();
      const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.len, s.y - s.len * 0.5);
      grad.addColorStop(0, `rgba(255, 235, 170, ${s.alpha})`);
      grad.addColorStop(1, "rgba(255, 235, 170, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.len, s.y - s.len * 0.5);
      ctx.stroke();
      ctx.restore();

      s.x += s.speed;
      s.y += s.speed * 0.5;
      s.alpha -= 0.018;
      if (s.alpha <= 0) shootingStars.splice(index, 1);
    });

    requestAnimationFrame(animateSky);
  }

  resizeCanvas();
  initStars();
  animateSky();
  window.addEventListener("resize", () => {
    resizeCanvas();
    initStars();
  });

  // ==========================================
  // 2. KONTROL MUSIK LATAR (DUAL-TRACK + AUTO-FALLBACK)
  // ==========================================
  const audioKuis = document.getElementById("audio-kuis");
  const audioUltah = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-label");

  let activeAudio = audioUltah;
  let isPlaying = false;
  let kuisAudioReady = false;

  if (audioKuis) {
    audioKuis.addEventListener("canplaythrough", () => { kuisAudioReady = true; }, { once: true });
    audioKuis.addEventListener("error", () => { kuisAudioReady = false; }, { once: true });
  }

  function updateMusicUI(playing) {
    isPlaying = playing;
    if (!musicToggle || !musicLabel) return;
    musicToggle.classList.toggle("playing", playing);
    musicLabel.textContent = playing ? "Musik Aktif" : "Putar Musik";
  }

  function playStageMusic(stageNum) {
    const targetTrack = stageNum < 6 && kuisAudioReady && audioKuis ? audioKuis : audioUltah;
    if (!targetTrack) return;

    if (activeAudio && activeAudio !== targetTrack) {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    }

    activeAudio = targetTrack;
    activeAudio
      .play()
      .then(() => updateMusicUI(true))
      .catch(() => updateMusicUI(false));
  }

  function pauseMusic() {
    if (activeAudio) activeAudio.pause();
    updateMusicUI(false);
  }

  if (musicToggle) {
    musicToggle.addEventListener("click", () => {
      if (isPlaying) {
        pauseMusic();
      } else {
        const currentStage = Number(document.body.getAttribute("data-stage") || 0);
        playStageMusic(currentStage);
      }
    });
  }

  // ==========================================
  // 3. NAVIGASI ANTAR LAYAR & PROGRESS (6 TAHAP)
  // ==========================================
  const screens = {
    0: document.getElementById("screen-intro"),
    1: document.getElementById("screen-quiz-1"),
    2: document.getElementById("screen-quiz-2"),
    3: document.getElementById("screen-quiz-3"),
    4: document.getElementById("screen-minigame-stars"),
    5: document.getElementById("screen-message"),
    6: document.getElementById("screen-celebration"),
  };

  const journeyHeader = document.getElementById("journey-header");
  const progressFill = document.getElementById("progress-fill");
  const progressText = document.getElementById("progress-text");

  function goToStage(stageNum) {
    document.body.setAttribute("data-stage", String(stageNum));

    Object.values(screens).forEach((el) => {
      if (el) el.classList.remove("active");
    });
    if (screens[stageNum]) screens[stageNum].classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (stageNum >= 1 && stageNum <= 5) {
      journeyHeader.classList.remove("hidden");
      const percent = (stageNum / 5) * 100;
      progressFill.style.width = `${percent}%`;
      progressText.textContent = `Babak ${stageNum} dari 5`;
    } else {
      journeyHeader.classList.add("hidden");
    }

    if (stageNum === 4) {
      startStarGame();
    } else {
      stopStarGame();
    }

    if (stageNum === 6 && isPlaying) {
      playStageMusic(6);
    }
  }

  document.getElementById("btn-start").addEventListener("click", () => {
    playStageMusic(1);
    goToStage(1);
  });

  // ==========================================
  // 4. LOGIKA KUIS 1 & KUIS 2
  // ==========================================
  function setupQuiz(quizKey, nextBtnId, nextStage) {
    const container = document.querySelector(`.options-grid[data-quiz="${quizKey}"]`);
    const nextBtn = document.getElementById(nextBtnId);
    const buttons = container.querySelectorAll(".option-btn");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        state[quizKey] = btn.getAttribute("data-value");
        nextBtn.disabled = false;
      });
    });

    nextBtn.addEventListener("click", () => {
      if (state[quizKey]) goToStage(nextStage);
    });
  }

  setupQuiz("quiz1", "btn-next-1", 2);
  setupQuiz("quiz2", "btn-next-2", 3);

  // ==========================================
  // 5. MINI-GAME 1: TEBAK TANGGAL SPESIAL (15122010)
  // ==========================================
  const digitBoxes = document.querySelectorAll("#code-display .digit-box");
  const codeFeedback = document.getElementById("code-feedback");
  const passcodeCard = document.getElementById("passcode-card");

  function updateCodeUI() {
    digitBoxes.forEach((box, idx) => {
      const char = state.enteredCode[idx] || "";
      box.textContent = char;
      box.classList.toggle("filled", Boolean(char));
    });
  }

  function handleDigitInput(digit) {
    if (state.enteredCode.length >= 8) return;
    state.enteredCode += digit;
    codeFeedback.textContent = "";
    codeFeedback.classList.remove("success");
    updateCodeUI();

    if (state.enteredCode.length === 8) {
      verifySpecialDate();
    }
  }

  function verifySpecialDate() {
    state.codeAttempts += 1;
    if (state.enteredCode === CONFIG.specialDateCode) {
      codeFeedback.textContent = "Kode terverifikasi! Lanjut kumpulkan 16 bintang harapan ✨";
      codeFeedback.classList.add("success");
      setTimeout(() => {
        goToStage(4);
      }, 850);
    } else {
      passcodeCard.classList.remove("shake");
      void passcodeCard.offsetWidth;
      passcodeCard.classList.add("shake");
      codeFeedback.textContent =
        state.codeAttempts >= 2
          ? "Petunjuk tambahan: Tanggal 15, Bulan 12, Tahun 2010 (15122010) ✨"
          : "Hmm, tanggalnya belum tepat nih~ Coba cek lagi ya!";
      setTimeout(() => {
        state.enteredCode = "";
        updateCodeUI();
      }, 650);
    }
  }

  document.querySelectorAll(".num-btn[data-num]").forEach((btn) => {
    btn.addEventListener("click", () => handleDigitInput(btn.getAttribute("data-num")));
  });

  document.getElementById("btn-backspace").addEventListener("click", () => {
    state.enteredCode = state.enteredCode.slice(0, -1);
    codeFeedback.textContent = "";
    updateCodeUI();
  });

  document.getElementById("btn-clear").addEventListener("click", () => {
    state.enteredCode = "";
    codeFeedback.textContent = "";
    updateCodeUI();
  });

  document.addEventListener("keydown", (e) => {
    if (!screens[3].classList.contains("active")) return;
    if (/^[0-9]$/.test(e.key)) handleDigitInput(e.key);
    if (e.key === "Backspace") {
      state.enteredCode = state.enteredCode.slice(0, -1);
      updateCodeUI();
    }
  });

  // ==========================================
  // 6. MINI-GAME 2: TANGKAP 16 BINTANG HARAPAN
  // ==========================================
  const starArena = document.getElementById("star-arena");
  const starCounter = document.getElementById("star-counter");
  const starGameMsg = document.getElementById("star-game-msg");
  let starSpawnTimer = null;

  function stopStarGame() {
    if (starSpawnTimer) {
      clearInterval(starSpawnTimer);
      starSpawnTimer = null;
    }
  }

  function showStarPop(x, y) {
    if (!starArena) return;
    const pop = document.createElement("span");
    pop.className = "star-pop";
    pop.textContent = "+1 ✨";
    pop.style.left = `${x}px`;
    pop.style.top = `${y}px`;
    starArena.appendChild(pop);
    setTimeout(() => pop.remove(), 650);
  }

  function spawnFallingStar() {
    if (!starArena || state.caughtStars >= CONFIG.targetStars) return;

    const starBtn = document.createElement("button");
    starBtn.type = "button";
    starBtn.className = "falling-star";
    const icons = ["⭐", "🌟", "✨", "💫"];
    starBtn.textContent = icons[Math.floor(Math.random() * icons.length)];

    const maxLeft = Math.max(20, starArena.clientWidth - 56);
    const leftPos = Math.floor(Math.random() * maxLeft);
    const duration = (Math.random() * 1.1 + 3.2).toFixed(2);

    starBtn.style.left = `${leftPos}px`;
    starBtn.style.animationDuration = `${duration}s`;

    let collected = false;
    const collectStar = (e) => {
      e.preventDefault();
      if (collected || state.caughtStars >= CONFIG.targetStars) return;
      collected = true;

      state.caughtStars += 1;
      starCounter.textContent = `⭐ ${state.caughtStars} / ${CONFIG.targetStars} Bintang`;
      showStarPop(leftPos + 8, starBtn.offsetTop);
      starBtn.remove();

      if (state.caughtStars === 4) {
        starGameMsg.textContent = "4/16 — Cahaya pertama terkumpul!";
      } else if (state.caughtStars === 8) {
        starGameMsg.textContent = "8/16 — Setengah jalan menuju Sweet 16!";
      } else if (state.caughtStars === 12) {
        starGameMsg.textContent = "12/16 — Tinggal 4 bintang lagi!";
      } else if (state.caughtStars >= CONFIG.targetStars) {
        stopStarGame();
        starGameMsg.textContent = "Semua 16 bintang harapan terkumpul! ✨";
        starArena.innerHTML = "";
        setTimeout(() => {
          goToStage(5);
        }, 900);
      }
    };

    starBtn.addEventListener("pointerdown", collectStar);
    starBtn.addEventListener("animationend", () => starBtn.remove());
    starArena.appendChild(starBtn);
  }

  function startStarGame() {
    if (!starArena) return;
    stopStarGame();
    state.caughtStars = 0;
    starArena.innerHTML = "";
    starCounter.textContent = `⭐ 0 / ${CONFIG.targetStars} Bintang`;
    starGameMsg.textContent = "Ketuk bintangnya sebelum lewat!";

    spawnFallingStar();
    starSpawnTimer = setInterval(spawnFallingStar, 560);
  }

  // ==========================================
  // 7. PENGIRIMAN OTOMATIS VIA FORMSUBMIT AJAX (INSTAN + VALIDASI)
  // ==========================================
  const wishForm = document.getElementById("wish-form");
  const submitStatus = document.getElementById("submit-status");

  function isMeaningfulInput(text) {
    const cleaned = text.replace(/[^a-zA-Z0-9\u00C0-\u024F]/g, "");
    const words = text.trim().split(/\s+/).filter((w) => /[a-zA-Z0-9]/.test(w));
    return cleaned.length >= 10 && words.length >= 2;
  }

  wishForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const harapanText = document.getElementById("input-wish").value.trim();
    const pesanText = document.getElementById("input-question").value.trim();

    if (!isMeaningfulInput(harapanText) || !isMeaningfulInput(pesanText)) {
      submitStatus.textContent =
        "Tulis harapan dan pesanmu dengan kalimat yang jelas dulu ya (minimal 2 kata) ✨";
      return;
    }

    submitStatus.textContent = "";

    const payload = {
      _subject: `🎂 Jawaban Kuis & Harapan Sweet 16 dari ${CONFIG.recipientName}!`,
      _template: "table",
      _captcha: "false",
      Nama: CONFIG.recipientName,
      Tanggal_Spesial: "15 Desember 2026 (Sweet 16 - Kode 15122010)",
      Jawaban_Kuis_1_Suasana_Langit: state.quiz1 || "-",
      Jawaban_Kuis_2_Mood_Booster: state.quiz2 || "-",
      Percobaan_Tebak_Kode_15122010: `${state.codeAttempts} kali percobaan`,
      Mini_Game_16_Bintang: `${state.caughtStars} / ${CONFIG.targetStars} bintang terkumpul`,
      Harapan_Ulang_Tahun_16: harapanText,
      Pesan_atau_Pertanyaan_untuk_Pembuat_Web: pesanText,
    };

    fetch(CONFIG.formSubmitEndpoint, {
      method: "POST",
      keepalive: true,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    }).catch(() => {});

    goToStage(6);
  });

  // ==========================================
  // 8. GALERI 8 FOTO, LIGHTBOX & FALLBACK (TANPA FOLDER assets)
  // ==========================================
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");

  document.querySelectorAll(".polaroid").forEach((card, index) => {
    const img = card.querySelector("img");
    const caption = card.getAttribute("data-caption") || `Kenangan #${index + 1}`;

    img.addEventListener("error", () => {
      const svgFallback = `data:image/svg+xml;utf8,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f4acb7"/>
              <stop offset="100%" stop-color="#9d8df1"/>
            </linearGradient>
          </defs>
          <rect width="400" height="500" fill="url(#g)"/>
          <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="22" font-weight="bold">Foto ${index + 1}</text>
          <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" fill="#fff3f8" font-family="sans-serif" font-size="14">foto${index + 1}.jpg</text>
        </svg>`
      )}`;
      img.src = svgFallback;
    });

    card.addEventListener("click", () => {
      lightboxImg.src = img.src;
      lightboxCaption.textContent = caption;
      lightbox.classList.remove("hidden");
    });
  });

  document.getElementById("lightbox-close").addEventListener("click", () => {
    lightbox.classList.add("hidden");
  });

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.classList.add("hidden");
  });

  document.getElementById("btn-replay").addEventListener("click", () => {
    stopStarGame();
    state.quiz1 = "";
    state.quiz2 = "";
    state.enteredCode = "";
    state.codeAttempts = 0;
    state.caughtStars = 0;
    updateCodeUI();
    document.querySelectorAll(".option-btn").forEach((b) => b.classList.remove("selected"));
    document.getElementById("btn-next-1").disabled = true;
    document.getElementById("btn-next-2").disabled = true;
    wishForm.reset();
    if (isPlaying) playStageMusic(0);
    goToStage(0);
  });
});