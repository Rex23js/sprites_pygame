const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const attackButton = document.getElementById("attackButton");

const width = 640;
const height = 480;
const frog = {
  x: 100,
  y: 100,
  width: 128 * 3,
  height: 64 * 3,
  frame: 0,
  attacking: false,
};

const frames = [];
const framePromises = Array.from({ length: 10 }, (_, index) => {
  const image = new Image();
  frames.push(image);

  return new Promise((resolve, reject) => {
    image.addEventListener("load", resolve, { once: true });
    image.addEventListener("error", reject, { once: true });
    image.src = `animation/attack_${index + 1}.png`;
  });
});

let accumulator = 0;
let previousTime = 0;

function startAttack() {
  if (!frog.attacking) {
    frog.frame = 0;
  }
  frog.attacking = true;
}

function update() {
  if (!frog.attacking) {
    return;
  }

  frog.frame += 0.5;

  if (frog.frame >= frames.length) {
    frog.frame = 0;
    frog.attacking = false;
  }
}

function drawBackground() {
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, width, height);

  const floorGradient = ctx.createLinearGradient(0, 0, 0, height);
  floorGradient.addColorStop(0, "rgba(12, 30, 20, 0)");
  floorGradient.addColorStop(1, "rgba(28, 85, 40, 0.28)");
  ctx.fillStyle = floorGradient;
  ctx.fillRect(0, 0, width, height);
}

function drawFrog() {
  const sprite = frames[Math.floor(frog.frame)];
  if (!sprite.complete) {
    return;
  }

  ctx.drawImage(sprite, frog.x, frog.y, frog.width, frog.height);
}

function render() {
  drawBackground();
  drawFrog();
}

function loop(timestamp) {
  if (!previousTime) {
    previousTime = timestamp;
  }

  accumulator += timestamp - previousTime;
  previousTime = timestamp;

  while (accumulator >= 1000 / 30) {
    update();
    accumulator -= 1000 / 30;
  }

  render();
  requestAnimationFrame(loop);
}

document.addEventListener("keydown", startAttack);
attackButton.addEventListener("click", startAttack);
canvas.addEventListener("pointerdown", startAttack);

Promise.all(framePromises)
  .then(() => {
    render();
    requestAnimationFrame(loop);
  })
  .catch((error) => {
    console.error("Falha ao carregar os sprites.", error);
  });
