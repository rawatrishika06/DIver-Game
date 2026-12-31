let layers = [
  {
    file: "Layer1.png", img: undefined, x: 0, speed: 0.25
  },
    {
    file: "Layer2.png", img: undefined, x: 0, speed: 0.5
  },
    {
    file: "Layer3.png", img: undefined, x: 0, speed: 1
  },
  {
    file: "Layer4.png", img: undefined, x: 0, speed: 1.25
  }
];

async function setup() {
  createCanvas(800, 600);
  noCursor();

  for (let layer of layers) {
    layer.img = await loadImage(layer.file);
  }
}

function draw() {
  let topColor = color(72, 202, 228);
  let bottomColor = color(0, 105, 148);

  drawLinearGradient(topColor, bottomColor);

  loopLayers();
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

function loopLayers() {
  for (let layer of layers) {
    image(layer.img, int(layer.x), height - layer.img.height);
image(layer.img, int(layer.x) + width, height - layer.img.height);

    layer.x -= layer.speed;

    if (layer.x < -width) {
      layer.x = 0;
    }
  }
}
