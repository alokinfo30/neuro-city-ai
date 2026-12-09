import * as THREE from "three";

const textureCache = new Map<string, THREE.CanvasTexture>();

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

export function getAsphaltTexture(): THREE.CanvasTexture {
  const key = "asphalt";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = "#181d26";
  ctx.fillRect(0, 0, 256, 256);

  // Subtle deterministic aggregate speckle
  for (let i = 0; i < 4200; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137 + Math.floor(i / 256) * 29) % 256;
    const shade = 22 + (i % 18);
    ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Faint tire-wear sheen bands
  ctx.fillStyle = "rgba(12, 16, 24, 0.25)";
  ctx.fillRect(42, 0, 44, 256);
  ctx.fillRect(170, 0, 44, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 10);
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

export function getSidewalkTexture(): THREE.CanvasTexture {
  const key = "sidewalk";
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = "#2b3444";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "#1d2430";
  ctx.lineWidth = 3;
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  for (let i = 0; i < 1200; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.05)";
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

export function getFacadeWindowTexture(
  theme: "glass" | "brick" | "industrial" | "skyline"
): THREE.CanvasTexture {
  const key = `facade-${theme}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = createCanvas(256, 256);

  const palettes = {
    glass: { wall: "#0e2233", litA: "#38bdf8", litB: "#bae6fd", unlit: "#081420" },
    brick: { wall: "#231924", litA: "#f59e0b", litB: "#c084fc", unlit: "#120c14" },
    industrial: { wall: "#272320", litA: "#fbbf24", litB: "#fed7aa", unlit: "#171412" },
    skyline: { wall: "#0b1322", litA: "#60a5fa", litB: "#fde68a", unlit: "#060b14" },
  };

  const pal = palettes[theme];
  ctx.fillStyle = pal.wall;
  ctx.fillRect(0, 0, 256, 256);

  const cols = theme === "skyline" ? 8 : 6;
  const rows = theme === "skyline" ? 10 : 6;
  const cellW = 256 / cols;
  const cellH = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const seed = (r * 31 + c * 17 + theme.length * 7) % 11;
      const isLit = seed < (theme === "glass" ? 6 : 4);
      ctx.fillStyle = isLit ? (seed % 2 === 0 ? pal.litA : pal.litB) : pal.unlit;
      ctx.globalAlpha = isLit ? 0.78 : 0.92;
      ctx.fillRect(
        c * cellW + 4,
        r * cellH + 5,
        cellW - 8,
        cellH - 10
      );
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

export function getNeonSignTexture(
  title: string,
  subtitle: string,
  accentHex: string
): THREE.CanvasTexture {
  const key = `sign-${title}-${accentHex}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = createCanvas(512, 128);
  ctx.fillStyle = "#060913";
  ctx.fillRect(0, 0, 512, 128);

  // Neon border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);

  // Main title
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 38px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = accentHex;
  ctx.shadowBlur = 16;
  ctx.fillText(title, 256, 50);

  // Subtitle
  ctx.shadowBlur = 8;
  ctx.fillStyle = accentHex;
  ctx.font = "600 20px Inter, system-ui, sans-serif";
  ctx.fillText(subtitle, 256, 92);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}
