const examples = {
  751: { object: "Hat", split: "Seen", action: "Grasp", spectra: "59.98", geal: "10.80" },
  922: { object: "Vase", split: "Seen", action: "Contain", spectra: "57.18", geal: "0.60" },
  172: { object: "Vase", split: "Unseen", action: "Contain", spectra: "61.82", geal: "0.24" }
};
const methodNames = { spectra: "SPECTRA", geal: "GEAL", gt: "Ground truth" };
const modes = document.querySelector(".modes");
const image = document.querySelector("#case-image");
let selected = "751";

function showStill() {
  const item = examples[selected];
  const mode = modes.querySelector(":checked").value;
  const label = methodNames[mode];
  image.src = "assets/" + selected + "-" + mode + ".webp";
  image.alt = label + " pointwise responses on the " + item.split.toLowerCase() + " " + item.object.toLowerCase() + " for the action " + item.action.toLowerCase() + ".";
  document.querySelector("#still-title").textContent = item.object + " · " + item.action;
  document.querySelector("#still-split").textContent = "PIAD " + item.split;
  document.querySelector("#case-caption").textContent = mode === "gt" ? "Annotated pointwise response." : label + " example aIoU " + item[mode] + "%.";
}

function bindVideoChoices(selector, player, describe) {
  const links = document.querySelectorAll(selector);
  for (const link of links) {
    link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.hasAttribute("aria-current")) return;
      for (const candidate of links) candidate.removeAttribute("aria-current");
      link.setAttribute("aria-current", "true");
      player.pause();
      player.poster = link.href.replace(/\.mp4$/, ".webp");
      player.src = link.href;
      player.load();
      describe(link, player);
    });
  }
}

bindVideoChoices("[data-case]", document.querySelector("#turntable"), (link, player) => {
  selected = link.dataset.case;
  const item = examples[selected];
  player.setAttribute("aria-label", "Full-object and close-up comparison of the PIAD " + item.split + " " + item.object.toLowerCase() + " for " + item.action.toLowerCase());
  document.querySelector("#video-caption").textContent = "PIAD " + item.split + " · " + item.object + " · " + item.action;
  const orbit = document.querySelector("#orbit-link");
  orbit.href = "assets/turntables/" + selected + ".mp4";
  orbit.setAttribute("aria-label", "Full 360-degree orbit of the " + item.split + " " + item.object.toLowerCase());
  showStill();
});
const diagnosticCaptions = {
  thresholds: "For the Unseen vase, the cutoff moves through all 20 prediction thresholds. At each cutoff, IoU measures overlap with the same annotated containment region.",
  errors: "On the Seen hat and Unseen vase, the two models are compared at a cutoff of 0.5. Counts give true positives, false positives and missed target points. Gray marks true negatives.",
  "open-affordance": "The camera moves in on the lever of a LASO Seen faucet, then the door handle of a PIAD Unseen microwave. For each “open” query, the left side shows SPECTRA’s prediction from the model trained for that setting. The right side shows the ground truth."
};
bindVideoChoices("[data-diagnostic]", document.querySelector("#diagnostic-film"), (link, player) => {
  player.height = Number(link.dataset.height || 720);
  player.setAttribute("aria-label", link.textContent.trim());
  document.querySelector("#diagnostic-caption").textContent = diagnosticCaptions[link.dataset.diagnostic];
});
modes.hidden = false;
modes.addEventListener("change", showStill);
for (const panel of document.querySelectorAll(".walkthrough")) {
  panel.addEventListener("toggle", () => {
    if (!panel.open) panel.querySelector("video").pause();
  });
}

function expandLinkedFilm(hash) {
  const target = document.getElementById(hash.slice(1));
  if (target?.matches("details.walkthrough") && !target.open) {
    target.open = true;
    return target;
  }
}
for (const link of document.querySelectorAll(".film-links a")) {
  link.addEventListener("click", event => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) expandLinkedFilm(link.hash);
  });
}
window.addEventListener("hashchange", () => expandLinkedFilm(location.hash)?.scrollIntoView());
expandLinkedFilm(location.hash);

const loop = document.querySelector("#hero-loop");
const toggle = document.querySelector(".loop-toggle");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const data = matchMedia("(prefers-reduced-data: reduce)");
const connection = navigator.connection;
let inView = false;
let manualPlay = null;
let failed = false;
try {
  if (sessionStorage.getItem("spectra-loop-paused") === "1") manualPlay = false;
} catch { /* Storage can be unavailable in private previews. */ }

function syncLoop() {
  if (failed) return;
  const conserve = motion.matches || data.matches || connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType);
  if (!inView || document.hidden || !(manualPlay ?? !conserve)) {
    loop.pause();
    return;
  }
  if (!loop.hasAttribute("src")) loop.src = loop.dataset.src;
  if (loop.paused) loop.play().catch(error => {
    if (error.name === "NotAllowedError") manualPlay = false;
  });
}

function updateLoopButton() {
  toggle.querySelector("span").textContent = loop.paused ? "Play animation" : "Pause animation";
  toggle.classList.toggle("playing", !loop.paused);
}

toggle.hidden = false;
toggle.addEventListener("click", () => {
  manualPlay = loop.paused;
  try {
    if (manualPlay) sessionStorage.removeItem("spectra-loop-paused");
    else sessionStorage.setItem("spectra-loop-paused", "1");
  } catch { /* Explicit playback still works without storage. */ }
  syncLoop();
});
loop.addEventListener("play", updateLoopButton);
loop.addEventListener("pause", updateLoopButton);
loop.addEventListener("error", () => {
  failed = true;
  toggle.hidden = true;
  loop.removeAttribute("src");
  loop.load();
});
function preferenceChanged() {
  if (manualPlay !== false) manualPlay = null;
  syncLoop();
}
motion.addEventListener("change", preferenceChanged);
data.addEventListener("change", preferenceChanged);
connection?.addEventListener?.("change", preferenceChanged);
document.addEventListener("visibilitychange", syncLoop);
window.addEventListener("pagehide", () => loop.pause());
window.addEventListener("pageshow", syncLoop);
const observer = new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting && entry.intersectionRatio >= 0.2;
  syncLoop();
}, { threshold: [0, 0.2] });
observer.observe(loop);
