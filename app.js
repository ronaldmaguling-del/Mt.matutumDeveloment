import { analyzeText } from "./analysis.js";

const input = document.querySelector("#message-input");
const charCount = document.querySelector("#char-count");
const exampleButton = document.querySelector("#example-button");
const scanButton = document.querySelector("#scan-button");
const resultCard = document.querySelector("#result-card");
const riskRing = document.querySelector("#risk-ring");
const riskScore = document.querySelector("#risk-score");
const resultLabel = document.querySelector("#result-label");
const resultTitle = document.querySelector("#result-title");
const resultSignals = document.querySelector("#result-signals");
let selectedPlatform = "Facebook";

const example = "Congratulations! You won a ₱25,000 cash reward. Send your OTP and a ₱500 processing fee now to verify your account. This offer expires tonight—DM me on Telegram immediately.";

input.addEventListener("input", () => {
  charCount.textContent = String(input.value.length);
});

exampleButton.addEventListener("click", () => {
  input.value = example;
  charCount.textContent = String(example.length);
  input.focus();
});

document.querySelectorAll(".platform").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".platform").forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-pressed", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
    selectedPlatform = button.dataset.platform;
  });
});

scanButton.addEventListener("click", () => {
  if (!input.value.trim()) {
    input.focus();
    input.parentElement.animate(
      [{ borderColor: "#cad6e5" }, { borderColor: "#dc5a4d" }, { borderColor: "#cad6e5" }],
      { duration: 550 },
    );
    return;
  }

  const result = analyzeText(input.value, selectedPlatform);
  const colors = {
    safe: ["#32a36a", "#f7fcf9"],
    medium: ["#d89b36", "#fffaf1"],
    high: ["#dc5a4d", "#fff7f5"],
  };
  const labels = { safe: "Low risk", medium: "Caution", high: "High risk" };
  const [color, background] = colors[result.level];

  riskScore.textContent = String(result.score);
  riskRing.style.borderColor = color;
  riskRing.style.color = color;
  riskRing.style.background = background;
  resultLabel.textContent = labels[result.level];
  resultLabel.style.color = color;
  resultTitle.textContent = result.title;
  resultSignals.replaceChildren(...result.signals.map((signal) => {
    const item = document.createElement("li");
    item.textContent = signal;
    return item;
  }));
  resultCard.hidden = false;
  resultCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

function showView(view) {
  const isScanner = view === "scanner";
  document.querySelector("#scanner-view").hidden = !isScanner;
  document.querySelector("#guide-view").hidden = isScanner;
  document.querySelectorAll(".nav-link").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.view));
});
document.querySelector("#return-scanner").addEventListener("click", () => showView("scanner"));
