let ship;
let ships = [];

let spawnTimer = 0;
let nextSpawn = 100;

async function setup() {
  createCanvas(800, 600);
  ship = await loadImage("ship.png");
}

function draw() {
  background(180, 220, 240);

  spawnTimer++;

  if (spawnTimer > nextSpawn) {
    ships.push({
      x: -ship.width, 
      y: 0,
      speed: 0.6
    });

    spawnTimer = 0;
    nextSpawn = random(5000, 10000);
  }

  for (let i = ships.length - 1; i >= 0; i--) {
    let s = ships[i];

    s.x += s.speed;

    image(ship, s.x, s.y, ship.width, ship.height);

    if (s.x > width) {
      ships.splice(i, 1);
    }
  }
}