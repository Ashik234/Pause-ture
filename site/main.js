// Page behaviour outside the demo: the sample fact card.
(() => {
  // A small sample of the bundled facts (src/quips/), one per category.
  const FACTS = [
    "🎭 I told my computer I needed a break. It said: no problem — I'll go to sleep too.",
    "🎭 Why do programmers prefer dark mode? Because light attracts bugs.",
    "🩺 Your head weighs ~5 kg upright — but pulls like 27 kg on your neck at a 60° phone tilt.",
    "🩺 A 5-minute walk every hour offsets most of the metabolic harm of sitting.",
    "🚀 One million Earths could fit inside the Sun.",
    "💻 The first computer bug was an actual moth, found in a Harvard Mark II relay in 1947.",
    "🐾 Butterflies taste with their feet.",
    "🏛️ Oxford University is older than the Aztec Empire.",
    "🏛️ The fax machine was invented in 1843 — decades before the telephone.",
    "🧠 Short breaks during learning improve retention — your brain replays new skills at rest.",
    "🧠 The brain can't actually multitask — it switches rapidly, losing time with every switch.",
    "🌊 More than 80% of the ocean is still unmapped and unexplored.",
    "🔢 There are infinitely many primes — Euclid proved it around 300 BC, and the proof still fits in a paragraph.",
  ];

  const factText = document.querySelector("#fact-text");
  const factNext = document.querySelector("#fact-next");
  let index = Math.floor(Math.random() * FACTS.length);

  function showFact() {
    factText.textContent = FACTS[index];
  }

  factNext.addEventListener("click", () => {
    index = (index + 1 + Math.floor(Math.random() * (FACTS.length - 1))) % FACTS.length;
    showFact();
  });

  showFact();
})();
