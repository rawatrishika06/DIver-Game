let layers = [
  { file: "Layer1.png", img: undefined, x: 0, speed: 0.25 },
  { file: "Layer2.png", img: undefined, x: 0, speed: 0.5 },
  { file: "Layer3.png", img: undefined, x: 0, speed: 1 },
  { file: "Layer4.png", img: undefined, x: 0, speed: 1.25 }
];

let foreground = [
  { file: "fish.png",     x: null, y: 0, speed: -1,    minWait: 1000, maxWait: 3000, firstWait: 100 },
  { file: "treasure.png", x: null, y: 0, speed: -1.25, minWait: 4000, maxWait: 6000, firstWait: 400 },
  { file: "weed1.png",    x: null, y: 0, speed: -1.25, minWait: 400,  maxWait: 800,  firstWait: 0 },
  { file: "weed2.png",    x: null, y: 0, speed: -1.25, minWait: 400,  maxWait: 800,  firstWait: 50 }
];

// ship
let ship;
let ships = [];
let spawnTimer = 0;
let nextSpawn = 100;

// one of these four is picked at random each time
let enemies = [
  {
    file: "shark.png", move: "swim",
    frameX: [20, 272, 524, 20], frameY: 264, w: 230, h: 120,
    scale: 1, animSpeed: 8, minSpeed: 1.3, maxSpeed: 1.5, minY: 180, maxY: 180
  },
  {
    file: "piranha.png", move: "swim",
    frameX: [68, 188], frameY: 480, w: 104, h: 84,
    scale: 1, animSpeed: 10, minSpeed: 1.4, maxSpeed: 1.6, minY: 200, maxY: 200
  },
  {
    file: "eel.png", move: "diagonal",
    frameX: [0, 220, 440, 660], frameY: 376, w: 170, h: 72,
    scale: 1, animSpeed: 8, minSpeed: 1.8, maxSpeed: 2.4
  },
  {
    file: "anchor.png", move: "fall",
    frameX: [335, 648, 950, 1250, 1560, 1860], frameY: 600, w: 220, h: 570,
    depth: [160, 200, 290, 370, 470, 570],   // how far down the anchor is in each picture
    lowest: 560,   // where the anchor stops; the canvas is 600 tall
    scale: 0.5, minSpeed: 2.5, maxSpeed: 4
  }
];
let enemyTimer = 0;
let nextEnemy = 300;

let active = [];   // every enemy on screen now

// main character
let mc;
let currentFrame = 0;
let animSpeed = 5;   // change picture every 5 frames: 60 / 5 = 12 per second
let characterX = -420;
let characterY = 200;
let frameX = [312, 541, 759, 977, 1195, 1419, 1647];
let frameY = 780;
let frameWidth = 210;
let frameHeight = 140;

// voice
let mic;
let amp;
let speedMultiplier = 1;
let smoothedVolume = 0;
let micStarted = false;

async function setup() {
  createCanvas(800, 600);
  noCursor();
  noSmooth();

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

  for (let e of enemies) {
    e.img = await loadImage(e.file);
  }

  mc = await loadImage("sprite.png");

  mic = new p5.AudioIn();
  amp = new p5.Amplitude();
  mic.disconnect();     // stops your voice playing through the speakers
  amp.setInput(mic);    // sends the mic to the volume meter
}

function draw() {
  updateVoice();

  let topColor = color(72, 202, 228);
  let bottomColor = color(0, 105, 148);

  drawLinearGradient(topColor, bottomColor);

  spawnShips();

  drawLayer(layers[0]);
  drawLayer(layers[1]);
  drawShips();
  drawLayer(layers[2]);
  drawLayer(layers[3]);

  for (let f of foreground) {
    updateForeground(f);
  }

  spawnEnemies();
  drawEnemies();

  mainCharacter();
}

function updateVoice() {
  let volume = 0;

  if (micStarted) {
    volume = amp.getLevel();
  }

  smoothedVolume = lerp(smoothedVolume, volume, 0.15);
  speedMultiplier = map(smoothedVolume, 0, 0.03, 1, 10, true);

  if (frameCount % 60 === 0) {
    console.log("Volume:", volume.toFixed(6), "Speed:", speedMultiplier.toFixed(2));
  }
}

function mousePressed() {
  if (!micStarted) {
    userStartAudio();
    mic.start();
    micStarted = true;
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

  layer.x -= layer.speed * speedMultiplier;

  if (layer.x < -width) {
    layer.x += width;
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

    s.x -= s.speed * speedMultiplier;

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

    s.x += f.speed * speedMultiplier;

    image(f.img, s.x, s.y);

    let goneRight = f.speed > 0 && s.x > width;
    let goneLeft = f.speed < 0 && s.x < -f.img.width;

    if (goneRight || goneLeft) {
      f.items.splice(i, 1);
    }
  }
}

function spawnEnemies() {
  enemyTimer++;

  if (enemyTimer > nextEnemy) {
    // Leave the anchor out if one is already hanging there
    let anchorThere = active.some((e) => e.type.move === "fall");
    let choices = enemies.filter((t) => t.move !== "fall" || !anchorThere);

    addEnemy(random(choices));
    enemyTimer = 0;
    nextEnemy = random(300, 700);
  }
}

function addEnemy(type) {
  let e = { type: type, speed: random(type.minSpeed, type.maxSpeed) };

  if (type.move === "swim") {
    e.x = -type.w * type.scale;   // just off the left edge
    e.y = random(type.minY, type.maxY);
  }

  if (type.move === "diagonal") {
    e.x = -type.w * type.scale;
    e.y = random([-100, height + 100]);   // top left or bottom left corner
    aimEel(e);
  }

  if (type.move === "fall") {
    e.x = random(650, 740);   // to the right of the character
    e.y = 0;                  // bottom tip of the anchor
  }

  active.push(e);
}

function drawEnemies() {
  // Extra background speed from the voice: 0 when quiet, bigger when loud
  let pushBack = layers[3].speed * (speedMultiplier - 1);

  for (let i = active.length - 1; i >= 0; i--) {
    let e = active[i];
    let t = e.type;

    e.x -= pushBack;   // every enemy is carried back with the background

    if (t.move === "swim") {
      e.x += e.speed;
      drawPose(t, currentPose(t), e.x, e.y);
    }

    if (t.move === "diagonal") {
      aimEel(e);   // aim again, in case it was pushed back

      e.x += cos(e.angle) * e.speed;
      e.y += sin(e.angle) * e.speed;

      push();
      translate(e.x, e.y);
      rotate(e.angle);   // tilts the eel to face where it is going
      drawPose(t, currentPose(t), (-t.w * t.scale) / 2, (-t.h * t.scale) / 2);
      pop();
    }

    if (t.move === "fall") {
      e.y = min(e.y + e.speed, t.lowest);   // falls, then rests at the bottom
      drawAnchor(t, e);
    }

    if (e.x > width + t.w || e.x < -t.w - 150) {   // escaped, or swam past
      active.splice(i, 1);
    }
  }
}

function aimEel(e) {
  // The middle of the character
  let targetX = 450 + (frameWidth * 0.6) / 2;
  let targetY = characterY + (frameHeight * 0.6) / 2;

  // Once it is close, it keeps going straight
  if (e.x < targetX - 150) {
    e.angle = atan2(targetY - e.y, targetX - e.x);
  }
}

function drawAnchor(t, e) {
  // Go through the pictures as the anchor falls
  let last = t.frameX.length - 1;
  let pose = floor(map(e.y, 0, t.lowest, 0, last));

  let left = e.x - (t.w * t.scale) / 2;
  let top = e.y - t.depth[pose] * t.scale;

  // Fill the gap above with rope, so it always reaches the top
  if (top > 0) {
    image(
      t.img,
      left, 0,
      t.w * t.scale, top + 2,
      t.frameX[last], t.frameY + 20,   // a piece of plain rope from the last picture
      t.w, 300
    );
  }

  drawPose(t, pose, left, top);
}

function currentPose(t) {
  return floor(frameCount / t.animSpeed) % t.frameX.length;
}

function drawPose(t, pose, x, y) {
  image(
    t.img,
    x, y,
    t.w * t.scale, t.h * t.scale,
    t.frameX[pose], t.frameY,
    t.w, t.h
  );
}

function mainCharacter() {
  if (characterX < 450) {
    characterX += 4;
  }

  image(
    mc,
    characterX, characterY,
    frameWidth * 0.6, frameHeight * 0.6,
    frameX[currentFrame], frameY,
    frameWidth, frameHeight
  );

  // Go to the next picture only on every 5th frame
  if (frameCount % animSpeed === 0) {
    currentFrame++;

    if (currentFrame >= frameX.length) {
      currentFrame = 0;
    }
  }
}