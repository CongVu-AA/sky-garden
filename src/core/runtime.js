const IMAGES = {};
let assetsLoaded = 0;
const assetKeys = Object.keys(ASSET_DATA).filter(k => typeof ASSET_DATA[k] === "string" && /\.(?:png|webp|jpe?g|gif|svg)$/i.test(ASSET_DATA[k]));
const FONT_FAM = '"Be Vietnam Pro", system-ui, sans-serif';

// Full game viewport: 972 x 594 (no external portal sidebar).
const VW = 972, VH = 594;

// Uniform viewport scaler — guarantees 100% identical 1:1 proportions on any screen!
function fitStage() {
  const scaler = document.getElementById("stage-scaler");
  if (!scaler) return;
  const s = Math.min((window.innerWidth - 12) / 972, (window.innerHeight - 12) / 594);
  scaler.style.transform = `scale(${Math.max(0.4, s)})`;
}
window.addEventListener("resize", fitStage);

