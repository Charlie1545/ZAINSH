/* ==========================================================================
   FOR KASHISH ❤️ — Interactive Story, Particle Physics, Fireworks & Audio
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------------------
     1. IMAGE FALLBACK GUARDIAN
     ------------------------------------------------------------------------ */
  function initImageFallbacks() {
    document.querySelectorAll("img[data-fallback]").forEach((img) => {
      img.addEventListener("error", function handleImgError() {
        const fallback = img.getAttribute("data-fallback");
        if (fallback && img.dataset.fallbackApplied !== "true") {
          img.dataset.fallbackApplied = "true";
          img.src = fallback;
        } else {
          // Graceful visual fade if offline or blocked
          img.style.opacity = "0";
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. ROMANTIC AUDIO ENGINE (External Track + Web Audio Synth Fallback)
     ------------------------------------------------------------------------ */
  class RomanticAudioEngine {
    constructor(audioEl, toggleBtn) {
      this.audioEl = audioEl;
      this.toggleBtn = toggleBtn;
      this.ctx = null;
      this.masterGain = null;
      this.isStarted = false;
      this.isMuted = false;
      this.usingSynth = false;
      this.synthTimer = null;
      this.chordIndex = 0;
      this.externalFailed = false;

      if (this.audioEl) {
        this.audioEl.volume = 0.38;
        this.audioEl.addEventListener("error", () => {
          this.externalFailed = true;
          if (this.isStarted && !this.usingSynth) {
            this.startSynthMusic();
          }
        });
      }

      if (this.toggleBtn) {
        this.toggleBtn.addEventListener("click", () => this.toggleMute());
      }
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.isMuted ? 0 : 0.45;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    start() {
      if (this.isStarted) return;
      this.isStarted = true;
      this.ensureContext();
      this.updateUI();

      // Attempt royalty-free romantic piano audio first
      if (this.audioEl && !this.externalFailed) {
        const playPromise = this.audioEl.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise
            .then(() => {
              this.usingSynth = false;
              this.updateUI();
            })
            .catch(() => {
              this.startSynthMusic();
            });

          // Safety check: if track stalls or cannot decode within 2.6s, switch to soft synth
          window.setTimeout(() => {
            if (
              this.isStarted &&
              !this.isMuted &&
              !this.usingSynth &&
              this.audioEl &&
              (this.audioEl.paused || this.audioEl.readyState < 2)
            ) {
              this.startSynthMusic();
            }
          }, 2600);
        } else {
          this.startSynthMusic();
        }
      } else {
        this.startSynthMusic();
      }
    }

    startSynthMusic() {
      if (this.usingSynth) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      this.usingSynth = true;

      if (this.audioEl) {
        try {
          this.audioEl.pause();
        } catch (_) {}
      }

      // Lush romantic progression in F Major: Fmaj9 -> Dm9 -> Bbmaj7 -> C6/9
      const progressions = [
        [174.61, 261.63, 329.63, 392.0, 440.0], // Fmaj9
        [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
        [116.54, 233.08, 293.66, 349.23, 440.0], // Bbmaj7
        [130.81, 261.63, 329.63, 392.0, 440.0] // C6
      ];

      const scheduleMeasure = () => {
        if (!this.isStarted || !this.usingSynth) return;
        if (!this.isMuted && this.ctx && this.ctx.state === "running") {
          const chord = progressions[this.chordIndex % progressions.length];
          const now = this.ctx.currentTime;

          // Warm ambient pad root
          this.playPadNote(chord[0], now, 4.1, 0.055);
          this.playPadNote(chord[2], now + 0.1, 3.8, 0.032);

          // Gentle piano-like arpeggio
          chord.forEach((freq, idx) => {
            this.playPianoNote(freq, now + idx * 0.48, 2.5, 0.068 - idx * 0.006);
          });

          // Tender high melody echo
          const melodyFreq = chord[(this.chordIndex % 2 === 0) ? 4 : 3] * 2;
          this.playPianoNote(melodyFreq, now + 2.75, 2.2, 0.042);

          this.chordIndex += 1;
        }
      };

      scheduleMeasure();
      this.synthTimer = window.setInterval(scheduleMeasure, 4200);
      this.updateUI();
    }

    playPianoNote(freq, startTime, duration, peakGain) {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const harmonic = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, startTime);

      harmonic.type = "sine";
      harmonic.frequency.setValueAtTime(freq * 2, startTime);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1600, startTime);
      filter.frequency.exponentialRampToValueAtTime(520, startTime + duration);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      const harmonicGain = this.ctx.createGain();
      harmonicGain.gain.value = 0.22;

      osc.connect(filter);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      harmonic.start(startTime);
      osc.stop(startTime + duration + 0.05);
      harmonic.stop(startTime + duration + 0.05);
    }

    playPadNote(freq, startTime, duration, peakGain) {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 1.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    }

    playUnsealChime() {
      const ctx = this.ensureContext();
      if (!ctx || this.isMuted) return;
      const notes = [349.23, 440.0, 523.25, 698.46];
      const now = ctx.currentTime;
      notes.forEach((f, idx) => {
        this.playPianoNote(f, now + idx * 0.11, 1.8, 0.065);
      });
    }

    playCelebrationSound() {
      const ctx = this.ensureContext();
      if (!ctx) return;

      // Ensure celebration sound plays cleanly even if music was muted—only respect explicit mute if user muted
      if (this.isMuted) return;

      const harpNotes = [
        349.23, // F4
        440.0,  // A4
        523.25, // C5
        659.25, // E5
        698.46, // F5
        880.0,  // A5
        1046.5, // C6
        1396.91 // F6
      ];
      const now = ctx.currentTime;
      harpNotes.forEach((freq, i) => {
        this.playPianoNote(freq, now + i * 0.095, 2.8, 0.085);
      });

      // Second shimmer swell
      [523.25, 698.46, 880.0, 1046.5].forEach((freq, i) => {
        this.playPianoNote(freq, now + 0.95 + i * 0.13, 3.1, 0.06);
      });
    }

    toggleMute() {
      this.isMuted = !this.isMuted;

      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(
          this.isMuted ? 0 : 0.45,
          this.ctx.currentTime,
          0.08
        );
      }

      if (this.audioEl && !this.usingSynth) {
        this.audioEl.muted = this.isMuted;
        if (!this.isMuted && this.isStarted && this.audioEl.paused) {
          this.audioEl.play().catch(() => this.startSynthMusic());
        }
      }

      this.updateUI();
    }

    updateUI() {
      if (!this.toggleBtn) return;
      const label = this.toggleBtn.querySelector(".music-label");
      const active = this.isStarted && !this.isMuted;

      this.toggleBtn.classList.toggle("is-playing", active);
      this.toggleBtn.classList.toggle("is-muted", !active);
      this.toggleBtn.setAttribute("aria-pressed", String(!active));
      if (label) {
        label.textContent = active ? "Music On" : "Muted";
      }
    }
  }

  /* ------------------------------------------------------------------------
     3. AMBIENT ATMOSPHERE CANVAS (Bokeh Lights, Floating Hearts, Rose Petals)
     ------------------------------------------------------------------------ */
  class AtmosphereEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext("2d") : null;
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.fireflies = [];
      this.petals = [];
      this.floatingHearts = [];
      this.petalsEnabled = false;
      this.rafId = null;

      if (this.canvas && this.ctx && !prefersReducedMotion.matches) {
        this.resize();
        window.addEventListener("resize", () => this.resize());
        this.seedAmbient();
        this.loop();
      }
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    seedAmbient() {
      const fireflyCount = this.width < 640 ? 20 : 34;
      this.fireflies = Array.from({ length: fireflyCount }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.4 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.15 - Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
        hue: Math.random() > 0.45 ? "250, 228, 184" : "245, 178, 197"
      }));

      const heartCount = this.width < 640 ? 6 : 11;
      this.floatingHearts = Array.from({ length: heartCount }, () => this.makeHeart(true));
    }

    makeHeart(randomY = false) {
      return {
        x: Math.random() * this.width,
        y: randomY ? Math.random() * this.height : this.height + 24,
        size: 7 + Math.random() * 8,
        vy: -0.35 - Math.random() * 0.45,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.14 + Math.random() * 0.22
      };
    }

    makePetal(burst = false) {
      const colors = [
        "rgba(224, 70, 111, 0.72)",
        "rgba(245, 152, 180, 0.78)",
        "rgba(192, 34, 72, 0.74)",
        "rgba(253, 214, 226, 0.76)"
      ];
      const angle = Math.random() * Math.PI * 2;
      const burstSpeed = 1.6 + Math.random() * 3.8;
      return {
        x: burst ? this.width * (0.2 + Math.random() * 0.6) : Math.random() * this.width,
        y: burst ? this.height * (0.2 + Math.random() * 0.5) : -20 - Math.random() * 80,
        vx: burst ? Math.cos(angle) * burstSpeed : (Math.random() - 0.5) * 0.7,
        vy: burst ? Math.sin(angle) * burstSpeed - 0.8 : 0.9 + Math.random() * 1.15,
        size: 8 + Math.random() * 9,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.04,
        flip: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    }

    enableRosePetals(withBurst = false) {
      if (prefersReducedMotion.matches) return;
      this.petalsEnabled = true;

      const targetCount = this.width < 640 ? 18 : 28;
      while (this.petals.length < targetCount) {
        const petal = this.makePetal(false);
        petal.y = Math.random() * this.height;
        this.petals.push(petal);
      }

      if (withBurst) {
        for (let i = 0; i < 24; i += 1) {
          this.petals.push(this.makePetal(true));
        }
      }
    }

    drawHeart(x, y, size, alpha) {
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size / 20, size / 20);
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.bezierCurveTo(0, 0, -10, -2, -10, 5);
      ctx.bezierCurveTo(-10, 11, 0, 15, 0, 18);
      ctx.bezierCurveTo(0, 15, 10, 11, 10, 5);
      ctx.bezierCurveTo(10, -2, 0, 0, 0, 6);
      ctx.fillStyle = `rgba(232, 92, 130, ${alpha})`;
      ctx.fill();
      ctx.restore();
    }

    drawPetal(p) {
      const ctx = this.ctx;
      const scaleX = 0.45 + Math.abs(Math.cos(p.flip)) * 0.55;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(scaleX, 1);
      ctx.beginPath();
      ctx.moveTo(0, -p.size * 0.6);
      ctx.bezierCurveTo(p.size * 0.8, -p.size * 0.5, p.size * 0.9, p.size * 0.5, 0, p.size * 0.75);
      ctx.bezierCurveTo(-p.size * 0.9, p.size * 0.5, -p.size * 0.8, -p.size * 0.5, 0, -p.size * 0.6);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.restore();
    }

    loop() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Fireflies / glowing particles
      for (const f of this.fireflies) {
        f.x += f.vx;
        f.y += f.vy;
        f.phase += 0.025;
        if (f.y < -10) f.y = this.height + 10;
        if (f.x < -10) f.x = this.width + 10;
        if (f.x > this.width + 10) f.x = -10;

        const alpha = 0.25 + (Math.sin(f.phase) + 1) * 0.28;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${f.hue}, ${alpha})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(${f.hue}, 0.65)`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Floating translucent hearts
      for (let i = 0; i < this.floatingHearts.length; i += 1) {
        const h = this.floatingHearts[i];
        h.y += h.vy;
        h.swayPhase += 0.02;
        h.x += Math.sin(h.swayPhase) * 0.35;
        if (h.y < -28) {
          this.floatingHearts[i] = this.makeHeart(false);
        }
        this.drawHeart(h.x, h.y, h.size, h.alpha);
      }

      // Falling rose petals (post-opening)
      if (this.petalsEnabled) {
        const steadyMax = this.width < 640 ? 18 : 28;
        for (let i = this.petals.length - 1; i >= 0; i -= 1) {
          const p = this.petals[i];
          p.vy = Math.min(p.vy + 0.04, 1.85);
          p.vx *= 0.992;
          p.x += p.vx + Math.sin(p.flip * 0.7) * 0.45;
          p.y += p.vy;
          p.rot += p.vRot;
          p.flip += 0.035;

          this.drawPetal(p);

          if (p.y > this.height + 30) {
            if (this.petals.length > steadyMax) {
              this.petals.splice(i, 1);
            } else {
              this.petals[i] = this.makePetal(false);
            }
          }
        }
      }

      this.rafId = window.requestAnimationFrame(() => this.loop());
    }
  }

  /* ------------------------------------------------------------------------
     4. CELEBRATION FIREWORKS, HEARTS & CONFETTI CANVAS
     ------------------------------------------------------------------------ */
  class CelebrationEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext("2d") : null;
      this.particles = [];
      this.running = false;
      this.rafId = null;
      this.fireworkTimer = null;
      this.width = 0;
      this.height = 0;

      window.addEventListener("resize", () => {
        if (this.running) this.resize();
      });
    }

    resize() {
      if (!this.canvas || !this.ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    start() {
      if (!this.canvas || !this.ctx) return;
      this.running = true;
      this.resize();
      this.particles = [];

      if (prefersReducedMotion.matches) {
        return;
      }

      // Spectacular opening heart + rose petal center explosion
      this.spawnExplosion(this.width * 0.5, this.height * 0.45, 95);
      this.spawnFirework(this.width * 0.28, this.height * 0.28);
      this.spawnFirework(this.width * 0.72, this.height * 0.28);

      this.fireworkTimer = window.setInterval(() => {
        if (!this.running) return;
        const fx = this.width * (0.16 + Math.random() * 0.68);
        const fy = this.height * (0.15 + Math.random() * 0.36);
        this.spawnFirework(fx, fy);
      }, 950);

      const render = () => {
        if (!this.running) return;
        this.step();
        this.rafId = window.requestAnimationFrame(render);
      };
      render();
    }

    stop() {
      this.running = false;
      if (this.rafId) window.cancelAnimationFrame(this.rafId);
      if (this.fireworkTimer) window.clearInterval(this.fireworkTimer);
      if (this.ctx) this.ctx.clearRect(0, 0, this.width, this.height);
    }

    spawnExplosion(cx, cy, count) {
      const palette = ["#fae4b8", "#f5b2c5", "#e0466f", "#ffd1dc", "#dfc8ff", "#ffffff"];
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.5 + Math.random() * 8.5;
        const kind = i % 3 === 0 ? "heart" : i % 3 === 1 ? "petal" : "confetti";
        this.particles.push({
          kind,
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.2,
          size: kind === "heart" ? 7 + Math.random() * 7 : 5 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.14,
          gravity: 0.09,
          drag: 0.982,
          alpha: 1,
          decay: 0.0055 + Math.random() * 0.004,
          color: palette[Math.floor(Math.random() * palette.length)]
        });
      }
    }

    spawnFirework(cx, cy) {
      const palette = ["#fae4b8", "#ff8fab", "#ffd6e0", "#e7c6ff", "#ff4d6d"];
      const baseColor = palette[Math.floor(Math.random() * palette.length)];
      const count = 46;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.1;
        const speed = 2.2 + Math.random() * 4.8;
        this.particles.push({
          kind: i % 5 === 0 ? "heart" : "spark",
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: i % 5 === 0 ? 7 : 2.6 + Math.random() * 2,
          rot: Math.random() * Math.PI * 2,
          vRot: 0.04,
          gravity: 0.055,
          drag: 0.975,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.007,
          color: i % 2 === 0 ? baseColor : "#fae4b8"
        });
      }
    }

    step() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      for (let i = this.particles.length - 1; i >= 0; i -= 1) {
        const p = this.particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0 || p.y > this.height + 40) {
          this.particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;

        if (p.kind === "heart") {
          const s = p.size / 18;
          ctx.scale(s, s);
          ctx.beginPath();
          ctx.moveTo(0, 5);
          ctx.bezierCurveTo(0, 0, -9, -2, -9, 4);
          ctx.bezierCurveTo(-9, 10, 0, 14, 0, 17);
          ctx.bezierCurveTo(0, 14, 9, 10, 9, 4);
          ctx.bezierCurveTo(9, -2, 0, 0, 0, 5);
          ctx.fill();
        } else if (p.kind === "spark") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.color;
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        }
        ctx.restore();
      }
    }
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE MODULE INITIALIZERS
     ------------------------------------------------------------------------ */
  function spawnHeartBurst(originEl) {
    if (!originEl || prefersReducedMotion.matches) return;
    const rect = originEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const symbols = ["❤️", "💗", "✨", "💕"];

    for (let i = 0; i < 6; i += 1) {
      const span = document.createElement("span");
      span.className = "tap-heart-burst";
      span.textContent = symbols[i % symbols.length];
      span.style.left = `${cx}px`;
      span.style.top = `${cy}px`;
      span.style.setProperty("--dx", `${(Math.random() - 0.5) * 120}px`);
      span.style.setProperty("--dy", `${-35 - Math.random() * 80}px`);
      document.body.appendChild(span);
      window.setTimeout(() => span.remove(), 1000);
    }
  }

  function initOpeningScreen(audioEngine, atmosphere) {
    const openingScreen = document.getElementById("opening-screen");
    const envelopeTrigger = document.getElementById("envelope-trigger");
    const openBtn = document.getElementById("open-surprise-btn");
    const storyMain = document.getElementById("love-story");
    const storyFooter = document.getElementById("story-footer");

    if (!openingScreen || !openBtn || !storyMain) return;
    let opened = false;

    const triggerSurprise = () => {
      if (opened) return;
      opened = true;

      openBtn.disabled = true;
      envelopeTrigger.classList.add("is-opening");

      // Start romantic background music only after user interaction
      audioEngine.start();
      audioEngine.playUnsealChime();

      // Begin rose petals falling with an initial gentle bloom
      atmosphere.enableRosePetals(true);

      const revealDelay = prefersReducedMotion.matches ? 150 : 1450;

      window.setTimeout(() => {
        storyMain.hidden = false;
        if (storyFooter) storyFooter.hidden = false;
        document.body.classList.remove("is-locked");
        document.body.classList.add("story-active");
        openingScreen.classList.add("is-dissolving");

        // Trigger initial intersection checks
        window.dispatchEvent(new Event("story:revealed"));

        window.setTimeout(() => {
          openingScreen.hidden = true;
          window.scrollTo({ top: 0, behavior: "auto" });
        }, prefersReducedMotion.matches ? 50 : 950);
      }, revealDelay);
    };

    openBtn.addEventListener("click", triggerSurprise);
    if (envelopeTrigger) {
      envelopeTrigger.addEventListener("click", triggerSurprise);
      envelopeTrigger.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerSurprise();
        }
      });
    }
  }

  function initScrollChoreography() {
    const reveals = Array.from(document.querySelectorAll(".reveal"));
    const progressBar = document.querySelector(".scroll-progress-bar");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const sections = Array.from(document.querySelectorAll("main section[id]"));

    const mobileBtn = document.getElementById("mobile-menu-btn");
    const mobileDrawer = document.getElementById("mobile-drawer");

    // Apply capped reveal delays for crisp pacing
    reveals.forEach((el) => {
      const delay = Number(el.getAttribute("data-delay"));
      if (delay) {
        el.style.transitionDelay = `${Math.min(delay, 280)}ms`;
      }
    });

    const revealVisibleInViewport = () => {
      const vh = window.innerHeight || 900;
      reveals.forEach((el) => {
        if (el.classList.contains("is-visible")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 1.04 && rect.bottom > -20) {
          el.classList.add("is-visible");
        }
      });
    };

    if (prefersReducedMotion.matches) {
      reveals.forEach((el) => el.classList.add("is-visible"));
    } else if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.02, rootMargin: "0px 0px -10px 0px" }
      );

      const observeAll = () => {
        reveals.forEach((el) => {
          if (!el.classList.contains("is-visible")) {
            revealObserver.observe(el);
          }
        });
        revealVisibleInViewport();
      };

      window.addEventListener("story:revealed", observeAll);
      window.addEventListener("scroll", revealVisibleInViewport, { passive: true });
      observeAll();
    } else {
      reveals.forEach((el) => el.classList.add("is-visible"));
    }

    // Active section highlight & scroll progress
    const updateScrollUI = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      if (progressBar) {
        progressBar.style.width = `${pct}%`;
      }

      const midpoint = window.scrollY + window.innerHeight * 0.4;
      let currentId = "";
      for (const sec of sections) {
        if (midpoint >= sec.offsetTop) {
          currentId = sec.id;
        }
      }
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.section === currentId);
      });
    };

    window.addEventListener("scroll", updateScrollUI, { passive: true });
    window.addEventListener("story:revealed", updateScrollUI);

    // Mobile Navigation Drawer
    if (mobileBtn && mobileDrawer) {
      const closeDrawer = () => {
        mobileDrawer.hidden = true;
        mobileBtn.setAttribute("aria-expanded", "false");
      };

      mobileBtn.addEventListener("click", () => {
        const nextOpen = mobileDrawer.hidden;
        mobileDrawer.hidden = !nextOpen;
        mobileBtn.setAttribute("aria-expanded", String(nextOpen));
      });

      mobileDrawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeDrawer);
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !mobileDrawer.hidden) closeDrawer();
      });
    }
  }

  function initReasonCards() {
    const cards = Array.from(document.querySelectorAll(".reason-card"));
    const counterEl = document.getElementById("reasons-counter");
    const revealAllBtn = document.getElementById("reveal-all-reasons");

    if (!cards.length) return;

    const updateCounter = () => {
      const opened = cards.filter((c) => c.classList.contains("is-revealed")).length;
      if (counterEl) {
        counterEl.textContent =
          opened === cards.length
            ? "All 6 reasons revealed — and 994 more in my heart ❤️"
            : `${opened} of ${cards.length} reasons revealed`;
      }
      if (revealAllBtn && opened === cards.length) {
        revealAllBtn.hidden = true;
      }
    };

    const revealCard = (card, burst = true) => {
      const wasOpen = card.classList.contains("is-revealed");
      card.classList.add("is-revealed");
      card.setAttribute("aria-expanded", "true");
      if (!wasOpen && burst) {
        spawnHeartBurst(card);
      }
      updateCounter();
    };

    cards.forEach((card) => {
      card.addEventListener("click", () => revealCard(card, true));
    });

    if (revealAllBtn) {
      revealAllBtn.addEventListener("click", () => {
        cards.forEach((card, idx) => {
          window.setTimeout(() => revealCard(card, idx === cards.length - 1), idx * 140);
        });
      });
    }
  }

  function initShayari() {
    document.querySelectorAll(".shayari-card").forEach((card) => {
      const btn = card.querySelector(".shayari-replay");
      if (!btn) return;
      btn.addEventListener("click", () => {
        card.classList.remove("is-visible");
        // Force style recalculation so line-by-line cascade replays cleanly
        void card.offsetWidth;
        card.classList.add("is-visible");
      });
    });
  }

  function initLoveLetter() {
    const modeBtn = document.getElementById("letter-spotlight-btn");
    const letterBody = document.getElementById("letter-body");
    if (!modeBtn || !letterBody) return;

    const paragraphs = Array.from(letterBody.querySelectorAll(".letter-p"));

    modeBtn.addEventListener("click", () => {
      const active = letterBody.classList.toggle("is-spotlight");
      modeBtn.setAttribute("aria-pressed", String(active));
      modeBtn.textContent = active ? "Show all text ✨" : "Focus reading ✨";
      if (active && paragraphs.length && !letterBody.querySelector(".is-focused")) {
        paragraphs[0].classList.add("is-focused");
      }
    });

    paragraphs.forEach((p) => {
      p.addEventListener("click", () => {
        if (!letterBody.classList.contains("is-spotlight")) return;
        paragraphs.forEach((el) => el.classList.remove("is-focused"));
        p.classList.add("is-focused");
      });
    });
  }

  function initProposal(audioEngine, celebration) {
    const btnYes = document.getElementById("btn-yes");
    const btnThink = document.getElementById("btn-think");
    const thinkBox = document.getElementById("think-response");
    const thinkClose = document.getElementById("think-close");
    const overlay = document.getElementById("celebration-overlay");
    const btnReread = document.getElementById("btn-reread-letter");

    if (btnThink && thinkBox) {
      btnThink.addEventListener("click", () => {
        thinkBox.hidden = false;
        thinkBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }

    if (thinkClose && thinkBox) {
      thinkClose.addEventListener("click", () => {
        thinkBox.hidden = true;
      });
    }

    const closeCelebration = (scrollToLetter = false) => {
      if (!overlay) return;
      celebration.stop();
      overlay.hidden = true;
      document.body.classList.remove("is-locked");
      document.body.classList.remove("is-celebrating");

      if (scrollToLetter) {
        const letterSec = document.getElementById("letter");
        if (letterSec) {
          letterSec.scrollIntoView({ behavior: prefersReducedMotion.matches ? "auto" : "smooth" });
        }
      }
    };

    if (btnYes && overlay) {
      btnYes.addEventListener("click", () => {
        if (thinkBox) thinkBox.hidden = true;
        overlay.hidden = false;
        document.body.classList.add("is-locked");
        document.body.classList.add("is-celebrating");
        audioEngine.playCelebrationSound();
        celebration.start();

        if (btnReread) {
          window.setTimeout(() => btnReread.focus(), 200);
        }
      });
    }

    if (btnReread) {
      btnReread.addEventListener("click", () => closeCelebration(true));
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay && !overlay.hidden) {
        closeCelebration(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. BOOTSTRAP
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initImageFallbacks();

    const audioEngine = new RomanticAudioEngine(
      document.getElementById("bg-music"),
      document.getElementById("music-toggle")
    );
    const atmosphere = new AtmosphereEngine(document.getElementById("atmosphere-canvas"));
    const celebration = new CelebrationEngine(document.getElementById("celebration-canvas"));

    initOpeningScreen(audioEngine, atmosphere);
    initScrollChoreography();
    initReasonCards();
    initShayari();
    initLoveLetter();
    initProposal(audioEngine, celebration);
  });
})();
