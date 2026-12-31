let layers = [
  { file: "Layer1.png", img: undefined, x: 0, speed: 0.25 },
  { file: "Layer2.png", img: undefined, x: 0, speed: 0.5 },
  { file: "Layer3.png", img: undefined, x: 0, speed: 1 },
  { file: "Layer4.png", img: undefined, x: 0, speed: 1.25 }
];

let foreground = [
  { file: "fish.png",     x: null, y: 0, speed: -1,    minWait: 1000, maxWait: 3000, firstWait: 100 },
  { file: "treasure.png", x: null, y: 0, speed: -1.25, minWait: 4000, maxWait: 6000, firstWait: 400 },
  { file: "weed1.png",    x: null, y: 0, speed: -1.25, minWait: 400,  maxWait: 800,  firstWait: -10 },
  { file: "weed2.png",    x: null, y: 0, speed: -1.25, minWait: 400,  maxWait: 800,  firstWait: 0 }
];

let ship;
let ships = [];

let spawnTimer = 0;
let nextSpawn = 100;

async function setup() {
  createCanvas(800, 600);
  noCursor();

  for (let layer of layers) {
    layer.img = await loadImage(layer.file);
  }

  ship = await loadImage("ship.png");

  for (let f of foreground) {
    f.img = await loadImage(f.file);
    f.timer = 0;
    f.nextSpawn = f.firstWait;
    f.items = [];
  }
}

function draw() {
  let topColor = color(72, 202, 228);
  let bottomColor = color(0, 105, 148);

  drawLinearGradient(topColor, bottomColor);

  spawnShips();

  drawLayer(layers[0]);
  drawLayer(layers[1]);
  drawShips();
  drawLayer(layers[2]);
  drawLayer(layers[3]);

  for (let f of foreground) {   // now inside draw()
    updateForeground(f);
  }
}

function drawLinearGradient(c1, c2) {
  push();

  for (let y = 0; y < height; y++) {
    let t = map(y, 0, height, 0, 1);
    stroke(lerpColor(c1, c2, t));
    line(0, y, width, y);
  }

  pop();
}

function drawLayer(layer) {
  image(layer.img, int(layer.x), height - layer.img.height);
  image(layer.img, int(layer.x) + width, height - layer.img.height);

  layer.x -= layer.speed;

  if (layer.x < -width) {
    layer.x = 0;
  }
}

function spawnShips() {
  spawnTimer++;

  if (spawnTimer > nextSpawn) {
    ships.push({
      x: width,          // starts just off the right edge
      y: 0,
      speed: 0.6
    });

    spawnTimer = 0;
    nextSpawn = random(5000, 10000);
  }
}

function drawShips() {
  for (let i = ships.length - 1; i >= 0; i--) {
    let s = ships[i];

    s.x -= s.speed;      // moves left, same as the layers

    image(ship, s.x, s.y, ship.width, ship.height);

    if (s.x < -ship.width) {   // fully off the left edge
      ships.splice(i, 1);
    }
  }
}

function updateForeground(f) {
  f.timer++;

  if (f.timer > f.nextSpawn) {
    let startX = f.x;

    if (startX === null) {
      startX = f.speed > 0 ? -f.img.width : width;
    }

    f.items.push({ x: startX, y: f.y });
    f.timer = 0;
    f.nextSpawn = random(f.minWait, f.maxWait);
  }

  for (let i = f.items.length - 1; i >= 0; i--) {
    let s = f.items[i];

    s.x += f.speed;

    image(f.img, s.x, s.y);

    let goneRight = f.speed > 0 && s.x > width;
    let goneLeft = f.speed < 0 && s.x < -f.img.width;

    if (goneRight || goneLeft) {
      f.items.splice(i, 1);
    }
  }
}