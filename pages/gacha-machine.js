// 扭蛋機動畫：用「空的扭蛋機＋可動零件」組合
// 負責人：主視覺
// 1. 扭蛋在球罩裡亂跑  2. 轉鈕與齒輪轉動  3. 出口掉出扭蛋  4. 彈到中央、閃光打開
// 所有座標都以 900×900 的扭蛋機圖片為準（樣式在 css/gacha.css 的 .gm）
const SRC = "img/gacha/";
const HOME = [
  [338, 110, "cube"], [428, 100, "star"], [520, 108, "heart"], [606, 138, "ring"],
  [268, 170, "bolt"], [355, 178, "bolt"], [450, 165, "heart"], [545, 160, "bolt"], [630, 198, "cube"],
  [250, 250, "heart"], [340, 250, "star"], [432, 245, "ring"], [525, 240, "star"], [615, 268, "cube"],
  [280, 330, "star"], [365, 335, "cube"], [455, 330, "star"], [545, 320, "heart"], [625, 325, "ring"],
  [320, 385, "bolt"], [410, 392, "cube"], [500, 390, "star"], [585, 375, "bolt"],
];
const DOME = { cx: 449, cy: 228, rx: 244, ry: 172 };
const R = 48;
const BALL = 96;
// 掉出來的扭蛋：5 種圖案，每次抽取隨機挑一種（只是畫面變化，和抽到什麼收藏無關）；每種有自己的光色
export const BALL_GLOW = { ring: "#4fe0c8", cube: "#a98bff", star: "#ffc857", heart: "#ff5fb7", bolt: "#ffa53a" };
export const RARITY_BALL = BALL_GLOW; // 舊名稱保留，避免其他檔案引用時壞掉

const ballStyle = (x, y, a = 0) => `transform: translate(${(x - R) / BALL * 100}%, ${(y - R) / BALL * 100}%) rotate(${a}deg)`;

export function machineHTML(label = "透明水晶扭蛋機") {
  const balls = HOME.map(([x, y, k]) => `<img src="${SRC}ball-${k}.webp" alt="" style="${ballStyle(x, y)}">`).join("");
  return `<div class="gm" role="img" aria-label="${label}">
    <div class="gm-balls">${balls}</div>
    <img class="gm-p gm-gear" data-gear="1" src="${SRC}gear-big.webp" alt="" style="--x:350;--y:535;--w:96">
    <img class="gm-p gm-gear" data-gear="2" src="${SRC}gear-mid.webp" alt="" style="--x:350;--y:624;--w:66">
    <img class="gm-p gm-gear" data-gear="3" src="${SRC}gear-small.webp" alt="" style="--x:349;--y:691;--w:62">
    <img class="gm-p gm-drop" src="${SRC}ball-ring.webp" alt="" style="--x:470;--y:790;--w:72">
    <img class="gm-machine" src="${SRC}machine-empty.webp" alt="">
    <img class="gm-p gm-knob" src="${SRC}knob.webp" alt="" style="--x:500;--y:558;--w:150">
    <div class="gm-flash"></div>
    <img class="gm-open" src="${SRC}open-ring.webp" alt="">
  </div>`;
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function churn(stage, ms) {
  const balls = [...stage.querySelectorAll(".gm-balls img")].map((el, i) => {
    const [x, y] = HOME[i];
    return { el, x, y, hx: x, hy: y, vx: (Math.random() - .5) * 8, vy: -6 - Math.random() * 6, a: 0 };
  });
  const place = b => { b.el.style.transform = ballStyle(b.x, b.y, b.a).slice("transform: ".length); };
  const t0 = performance.now();
  let last = t0;
  return new Promise(done => {
    function frame(now) {
      if (!stage.isConnected) return done();
      const t = now - t0, dt = Math.min(32, now - last) / 16.7;
      last = now;
      const stir = t < ms - 600;
      for (const b of balls) {
        if (stir) {
          b.vy += .45 * dt;
          if (Math.random() < .07 * dt) { const g = Math.random() * Math.PI * 2, f = 5 + Math.random() * 6; b.vx += Math.cos(g) * f; b.vy += Math.sin(g) * f - 3; }
        } else {
          // 最後 0.6 秒慢慢回到原位
          b.vx += (b.hx - b.x) * .1 * dt; b.vy += (b.hy - b.y) * .1 * dt; b.vx *= .72; b.vy *= .72;
        }
        b.x += b.vx * dt; b.y += b.vy * dt;
        const nx = (b.x - DOME.cx) / (DOME.rx - R), ny = (b.y - DOME.cy) / (DOME.ry - R), d = nx * nx + ny * ny;
        if (stir && d > 1) {
          const k = Math.sqrt(d);
          b.x = DOME.cx + nx / k * (DOME.rx - R); b.y = DOME.cy + ny / k * (DOME.ry - R);
          const gx = nx / (DOME.rx - R), gy = ny / (DOME.ry - R), len = Math.hypot(gx, gy), ux = gx / len, uy = gy / len, dot = b.vx * ux + b.vy * uy;
          b.vx = (b.vx - 2 * dot * ux) * .8; b.vy = (b.vy - 2 * dot * uy) * .8;
        }
        b.a += b.vx * 2.4 * dt;
        place(b);
      }
      if (t < ms) requestAnimationFrame(frame);
      else { balls.forEach(b => { b.x = b.hx; b.y = b.hy; b.a = 0; place(b); }); done(); }
    }
    requestAnimationFrame(frame);
  });
}

// 播放整段抽扭蛋動畫（約 4.5 秒）；kind 不指定就從 5 種球隨機挑一種
export async function playDraw(stage, kind = null) {
  if (!stage) return;
  const kinds = Object.keys(BALL_GLOW);
  kind = { common: "ring", rare: "cube", limited: "star" }[kind] ?? kind; // 舊的任務抽扭蛋頁仍用稀有度指定
  if (!kinds.includes(kind)) kind = kinds[Math.floor(Math.random() * kinds.length)];
  const glow = BALL_GLOW[kind];
  stage.style.setProperty("--glow", glow);
  const drop = stage.querySelector(".gm-drop"), open = stage.querySelector(".gm-open"), flash = stage.querySelector(".gm-flash");
  drop.src = `${SRC}ball-${kind}.webp`;
  open.src = `${SRC}open-${kind}.webp`;
  stage.classList.add("spinning");
  await churn(stage, 2200);
  drop.classList.add("fall");
  await wait(950);
  drop.classList.add("pop");
  await wait(650);
  flash.classList.add("on");
  await wait(140);
  drop.classList.add("gone");
  open.classList.add("on");
  await wait(1100);
}
