import { analyzeText } from "./analysis.js";
import {
  filterResources,
  isPublicHttpUrl,
  RESOURCE_CATEGORIES,
  RESOURCE_STORAGE_KEY,
  validateResource,
} from "./community.js";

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
  document.querySelector("#scanner-view").hidden = view !== "scanner";
  document.querySelector("#guide-view").hidden = view !== "guide";
  document.querySelector("#directory-view").hidden = view !== "directory";
  document.querySelectorAll(".nav-link").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  if (view === "directory") renderResources();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-link").forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.view));
});
document.querySelector("#return-scanner").addEventListener("click", () => showView("scanner"));

const resourceList = document.querySelector("#resource-list");
const resourceCount = document.querySelector("#resource-count");
const resourceSearch = document.querySelector("#resource-search");
const categoryFilter = document.querySelector("#resource-category-filter");
const resourceForm = document.querySelector("#resource-form");
const formMessage = document.querySelector("#form-message");

function getResources() {
  const stored = localStorage.getItem(RESOURCE_STORAGE_KEY);
  if (!stored) return [];
  const resources = JSON.parse(stored);
  if (!Array.isArray(resources)) {
    throw new Error("Saved community resources are in an invalid format.");
  }
  return resources;
}

function renderResources() {
  const resources = filterResources(getResources(), {
    query: resourceSearch.value,
    category: categoryFilter.value,
  });
  resourceList.replaceChildren();

  if (resources.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-directory";
    const heading = document.createElement("h2");
    heading.textContent = "Your directory starts with community priorities";
    const text = document.createElement("p");
    text.textContent = resourceSearch.value || categoryFilter.value !== "all"
      ? "No resources match those filters yet."
      : "No resources have been added. Start with a public resource that its steward has agreed to share.";
    empty.append(heading, text);
    resourceList.append(empty);
  } else {
    for (const resource of resources) {
      const card = document.createElement("article");
      card.className = "resource-card";
      const category = document.createElement("span");
      category.className = "resource-category";
      category.textContent = resource.category;
      const title = document.createElement("h2");
      title.textContent = resource.title;
      const description = document.createElement("p");
      description.textContent = resource.description;
      const steward = document.createElement("p");
      steward.className = "resource-steward";
      steward.textContent = `Steward: ${resource.steward}`;
      card.append(category, title, description, steward);
      if (isPublicHttpUrl(resource.url)) {
        const link = document.createElement("a");
        link.href = resource.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Open public resource";
        card.append(link);
      }
      resourceList.append(card);
    }
  }

  resourceCount.textContent = `${resources.length} ${resources.length === 1 ? "resource" : "resources"} shown · stored on this device`;
}

document.querySelector("#open-resource-form").addEventListener("click", () => {
  resourceForm.hidden = false;
  resourceForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
});
document.querySelector("#close-resource-form").addEventListener("click", () => {
  resourceForm.hidden = true;
  formMessage.textContent = "";
});
resourceSearch.addEventListener("input", renderResources);
categoryFilter.addEventListener("change", renderResources);
resourceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formMessage.textContent = "";

  try {
    const formData = new FormData(resourceForm);
    const resource = validateResource({
      title: formData.get("title"),
      category: formData.get("category"),
      steward: formData.get("steward"),
      description: formData.get("description"),
      url: formData.get("url"),
      consent: formData.get("consent") === "on",
    });
    const resources = getResources();
    resources.unshift(resource);
    localStorage.setItem(RESOURCE_STORAGE_KEY, JSON.stringify(resources));
    resourceForm.reset();
    resourceForm.hidden = true;
    renderResources();
  } catch (error) {
    formMessage.textContent = error instanceof Error ? error.message : "Could not save this resource.";
  }
});

for (const category of RESOURCE_CATEGORIES) {
  if (!Array.from(categoryFilter.options).some((option) => option.value === category)) {
    throw new Error(`Missing directory filter for category: ${category}`);
  }
}
