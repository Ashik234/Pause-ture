// Live demo of the break popup. Mirrors reminder.html / src/reminder.ts:
// same copy, same countdown gates, same keys — but it veils this page
// instead of the desktop, and "complete" / "snooze" just close it.
(() => {
  const COPY = {
    eyes: { emoji: "👀", title: "Look away", message: "Focus on something 20 feet away for 20 seconds." },
    posture: { emoji: "🪑", title: "Posture check", message: "Sit up straight — shoulders back, screen at eye level." },
    water: { emoji: "💧", title: "Drink water", message: "A few sips now. Your future self says thanks." },
    walk: { emoji: "🚶", title: "Take a walk", message: "Stand up and move for a couple of minutes." },
  };

  // Seconds the Done button stays locked; 0 = instantly dismissable.
  const GATE_SECONDS = { eyes: 20, posture: 10, water: 0, walk: 0 };

  // Default intervals, for the "next one in…" note after a demo break.
  const INTERVAL_MIN = { eyes: 20, posture: 30, water: 45, walk: 60 };

  // A small sample of the ~460 bundled facts (src/quips/).
  const FACTS = [
    ["🩺", "You blink about 66% less while staring at a screen — that's why your eyes feel dry."],
    ["🩺", "Looking at something far away fully relaxes the ciliary muscle inside your eye."],
    ["🩺", "An hour of sitting reduces blood flow to the brain. A 2-minute walk restores it."],
    ["🩺", "Walking boosts creative thinking by around 60% — Stanford measured it."],
    ["🚀", "A day on Venus is longer than its year."],
    ["🚀", "Sunlight takes about 8 minutes and 20 seconds to reach Earth."],
    ["🚀", "Honey never spoils — edible honey has been found in 3,000-year-old Egyptian tombs."],
    ["🐾", "Sea otters hold hands while sleeping so they don't drift apart."],
    ["🐾", "Octopuses have three hearts and blue blood."],
    ["🐾", "A group of flamingos is called a flamboyance."],
    ["🐾", "Sharks existed before trees."],
    ["🚀", "The Moon drifts about 3.8 cm farther from Earth every year."],
  ];

  const KEY_GRACE_MS = 400;

  const overlay = document.querySelector("#demo-popup");
  const itemsEl = overlay.querySelector(".popup-items");
  const doneBtn = overlay.querySelector(".popup-done");
  const snoozeBtn = overlay.querySelector(".popup-snooze");
  const quipEl = overlay.querySelector(".popup-quip");
  const toast = document.querySelector("#demo-toast");

  let timer = 0;
  let closeTimer = 0;
  let keysArmedAt = Infinity;
  let kinds = [];
  let opener = null;

  function open(list, trigger) {
    if (!overlay.hidden) return;
    kinds = list.filter((k) => k in COPY);
    if (kinds.length === 0) kinds = ["eyes"];
    opener = trigger;

    itemsEl.replaceChildren(
      ...kinds.map((k) => {
        const c = COPY[k];
        const item = document.createElement("div");
        item.className = "popup-item";
        item.innerHTML = `<div class="tile"></div><h2></h2><p class="popup-msg"></p>`;
        item.querySelector(".tile").textContent = c.emoji;
        item.querySelector("h2").textContent = c.title;
        item.querySelector(".popup-msg").textContent = c.message;
        return item;
      }),
    );
    overlay.classList.toggle("multi", kinds.length > 1);
    overlay.classList.remove("leave");

    const [icon, text] = FACTS[Math.floor(Math.random() * FACTS.length)];
    quipEl.textContent = `${icon} ${text}`;
    quipEl.classList.remove("show");

    snoozeBtn.disabled = false;
    keysArmedAt = Infinity;
    hideToast();

    overlay.hidden = false;
    document.documentElement.classList.add("popup-open");
    overlay.focus({ preventScroll: true });
    requestAnimationFrame(() => quipEl.classList.add("show"));
    playChime();

    // Merged popups gate on the strictest reminder in the batch.
    let remaining = Math.max(...kinds.map((k) => GATE_SECONDS[k]));
    if (remaining > 0) {
      doneBtn.disabled = true;
      doneBtn.textContent = `${remaining}s`;
      timer = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          clearInterval(timer);
          // Countdown finished — the break was taken, so it leaves on its own.
          finish("done", true);
        } else {
          doneBtn.textContent = `${remaining}s`;
        }
      }, 1000);
    } else {
      arm();
    }
  }

  function arm() {
    doneBtn.disabled = false;
    doneBtn.textContent = "Done ✓";
    keysArmedAt = performance.now() + KEY_GRACE_MS;
    doneBtn.focus({ preventScroll: true });
  }

  function finish(outcome, fade) {
    if (overlay.hidden || closeTimer) return;
    clearInterval(timer);
    doneBtn.disabled = true;
    snoozeBtn.disabled = true;

    const close = () => {
      closeTimer = 0;
      overlay.hidden = true;
      document.documentElement.classList.remove("popup-open");
      opener?.focus({ preventScroll: true });
      showToast(outcome);
    };

    if (fade) {
      overlay.classList.add("leave");
      closeTimer = setTimeout(close, 450);
    } else {
      close();
    }
  }

  function showToast(outcome) {
    const next = Math.min(...kinds.map((k) => INTERVAL_MIN[k]));
    toast.textContent =
      outcome === "done"
        ? `Break taken ✓ In the app, the next one comes in ${next} minutes.`
        : "Snoozed. In the app, this break comes back in 5 minutes.";
    toast.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(hideToast, 5000);
  }

  function hideToast() {
    toast.hidden = true;
  }

  doneBtn.addEventListener("click", () => {
    if (!doneBtn.disabled) finish("done", false);
  });
  snoozeBtn.addEventListener("click", () => {
    if (!snoozeBtn.disabled) finish("snooze", false);
  });

  // Same keys as the app: Enter/Space = Done once the gate is open,
  // Esc = Snooze (even mid-countdown). Held keys don't count.
  overlay.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      finish("snooze", false);
      return;
    }
    if (e.key === "Tab") {
      // Keep focus inside the popup while it covers the page.
      const focusable = [doneBtn, snoozeBtn].filter((b) => !b.disabled);
      if (focusable.length === 0) return e.preventDefault();
      const i = focusable.indexOf(document.activeElement);
      const next = e.shiftKey ? i - 1 : i + 1;
      e.preventDefault();
      focusable[(next + focusable.length) % focusable.length].focus();
      return;
    }
    if (e.key !== "Enter" && e.key !== " ") return;
    if (document.activeElement === snoozeBtn) return;
    e.preventDefault();
    if (e.repeat || performance.now() < keysArmedAt) return;
    if (!doneBtn.disabled) finish("done", false);
  });

  document.querySelectorAll("[data-demo]").forEach((btn) => {
    btn.addEventListener("click", () => open(btn.dataset.demo.split(","), btn));
  });

  // Gentle two-note chime, same synth as the app.
  function playChime() {
    try {
      const ctx = new AudioContext();
      const note = (freq, at) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const t = ctx.currentTime + at;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.1, t + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 1.2);
      };
      note(659.25, 0);
      note(987.77, 0.18);
      setTimeout(() => ctx.close(), 1600);
    } catch {
      // No audio — the demo works fine silent.
    }
  }
})();
