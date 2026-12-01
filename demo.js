const examples = {
  922: { object: "vase", split: "Seen", action: "contain", spectra: "57.18", geal: "0.60" },
  172: { object: "vase", split: "Unseen", action: "contain", spectra: "61.82", geal: "0.24" },
  751: { object: "hat", split: "Seen", action: "grasp", spectra: "59.98", geal: "10.80" }
};
const names = { spectra: "SPECTRA", geal: "GEAL", gt: "Ground truth" };
const selector = document.querySelector("#case-selection");
const modes = document.querySelector(".modes");
const image = document.querySelector("#case-image");
const caption = document.querySelector("#case-caption");

function updateExample() {
  const id = selector.value;
  const example = examples[id];
  const mode = modes.querySelector("input:checked").value;
  const method = names[mode];
  image.src = "assets/" + id + "-" + mode + ".webp";
  const region = example.object === "hat"
    ? (mode === "geal" ? "A faint response appears near the brim." : "The strongest response follows the brim.")
    : (mode === "geal" ? "The response is concentrated near the opening." : "The response extends into the vase interior.");
  image.alt = method + " on the " + example.split.toLowerCase() + " " + example.object + " for “" + example.action + "”. " + region;
  const description = "PIAD " + example.split + " · " + example.object + " · 2,048 points. ";
  caption.textContent = description + (mode === "gt" ? "Annotated response." : method + " example aIoU " + example[mode] + "%.");
}

document.querySelector(".case-control").hidden = false;
document.querySelector(".view-controls").hidden = false;
selector.addEventListener("change", updateExample);
modes.addEventListener("change", updateExample);
updateExample();
