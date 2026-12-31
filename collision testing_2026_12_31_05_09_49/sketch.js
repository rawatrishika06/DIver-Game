let chaser, runner;
let size = 20;
let gameOver = false;

function setup() {
  createCanvas(800, 600);
  textAlign(CENTER, CENTER);
  textSize(24);
  startChase();
}

function startChase() {
  chaser = { x: 100, y: random(100, 500) };
  runner = { x: 600, y: random(100, 500), vx: 2, vy: 1.5 };
  gameOver = false;
}

function draw() {
  background(180, 220, 240);

  if (!gameOver) {
    // Runner moves and bounces off the edges
    runner.x += runner.vx;
    runner.y += runner.vy;
    if (runner.x < 25 || runner.x > width - 25) runner.vx *= -1;
    if (runner.y < 25 || runner.y > height - 25) runner.vy *= -1;

    // Chaser steps towards the runner
    let angle = atan2(runner.y - chaser.y, runner.x - chaser.x);
    chaser.x += cos(angle) * 3.5;
    chaser.y += sin(angle) * 3.5;

    // Library check: true when they touch
    gameOver = collideCircleCircle(chaser.x, chaser.y, size, runner.x, runner.y, size);
  }

  fill(220, 70, 60);
  circle(chaser.x, chaser.y, size);
  fill(40, 90, 180);
  circle(runner.x, runner.y, size);

  if (gameOver) {
    fill(255);
    rect(250, 225, 300, 150);
    fill(0);
    text("Click to restart", 400, 300);
  }
}

function mousePressed() {
  if (gameOver) startChase();
}