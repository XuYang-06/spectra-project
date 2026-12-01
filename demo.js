const examples = {
  751: { object: "Hat", split: "Seen", action: "Grasp", spectra: "59.98", geal: "10.80" },
  922: { object: "Vase", split: "Seen", action: "Contain", spectra: "57.18", geal: "0.60" },
  172: { object: "Vase", split: "Unseen", action: "Contain", spectra: "61.82", geal: "0.24" }
};
const methodNames = { spectra: "SPECTRA", geal: "GEAL", gt: "Ground truth" };
const links = document.querySelectorAll(".cases a");
const video = document.querySelector("#turntable");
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

for (const link of links) {
  link.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (selected === link.dataset.case) return;
    selected = link.dataset.case;
    const item = examples[selected];
    for (const candidate of links) candidate.removeAttribute("aria-current");
    link.setAttribute("aria-current", "true");
    video.pause();
    video.poster = "assets/turntables/" + selected + ".webp";
    video.src = link.href;
    video.load();
    video.setAttribute("aria-label", "Rotating three-way comparison of the PIAD " + item.split + " " + item.object.toLowerCase() + " for " + item.action.toLowerCase());
    document.querySelector("#video-caption").textContent = "PIAD " + item.split + " · " + item.object + " · " + item.action;
    showStill();
  });
}
modes.hidden = false;
modes.addEventListener("change", showStill);
