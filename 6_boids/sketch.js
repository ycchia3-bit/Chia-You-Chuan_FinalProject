/* DN1010 Experimental Interaction, Ashley Hi 2026
 * Week 4 - Generative Drawing
 * Continuous Stroke Boids
 */

/* DN1010 Experimental Interaction, Ashley Hi 2026
 * Week 4 - Generative Drawing
 * 3-Stroke Edition (Red, Green, Blue)p
 */
//In my final project, I decided to modify one of my weekly assignments, boids, to create a sketching tool. 
//Instead of drawing with a pen or stylus, the sketching tool allows people to draw using a cursor instead. 
//Neon colours were used such that the contrast is stronger 
//Click on spacebar to remove or clear the artboard
//Click on “P” key to save the sketch as a png file

let flock;

function setup() {
  createCanvas(1000, 1000);
  background(0,0,0);

  flock = new Flock();

  // Create exactly 3 boids with specific colors
  let redBoid = new Boid(random(width), random(height), color(255, 0, 238, 40));
  let greenBoid = new Boid(random(width), random(height), color(0, 255, 132, 40));
  let blueBoid = new Boid(random(width), random(height), color(83, 83, 227, 40));

  flock.addBoid(redBoid);
  flock.addBoid(greenBoid);
  flock.addBoid(blueBoid);
}

function draw() {
  // background is NOT called here so strokes persist
  flock.run();
}

// Function to handle clearing and saving
function keyPressed() {
  // Press Space to clear the drawing
  if (key === ' ') {
    background(0,0,0);
  }
  // Press 'p' to save your artwork as a PNG
  if (key === 'p' || key === 'P') {
    saveCanvas('my_generative_art', 'png');
  }
}

///////////////////////////////////////////////////////////////////
// Boid Class
///////////////////////////////////////////////////////////////////

function Boid(x, y, col) {
  this.acceleration = createVector(0, 0);
  this.velocity = createVector(random(-1, 1), random(-1, 1));
  this.position = createVector(x, y);
  this.prevPosition = this.position.copy();
  this.color = col; // Use the color passed in setup
  this.r = 1.0;
  this.maxSpeed = 4; // Slightly faster since there are only 3
  this.maxForce = 0.2;
}

Boid.prototype.run = function (boids) {
  this.flock(boids);
  this.update();
  this.borders();
  this.render();
};

Boid.prototype.flock = function (boids) {
  let sep = this.separate(boids);
  let ali = this.align(boids);
  let coh = this.cohesion(boids);
  let fol = this.mouse();

  // Weighting the forces
  sep.mult(2.5); // Higher separation so the 3 colors don't overlap perfectly
  ali.mult(1.0);
  coh.mult(1.0);
  fol.mult(0.6);

  this.applyForce(sep);
  this.applyForce(ali);
  this.applyForce(coh);
  this.applyForce(fol);
};

Boid.prototype.update = function () {
  this.prevPosition = this.position.copy();
  this.velocity.add(this.acceleration);
  this.velocity.limit(this.maxSpeed);
  this.position.add(this.velocity);
  this.acceleration.mult(0);
};

Boid.prototype.render = function () {
  push();
  stroke(this.color);
  strokeWeight(5); // Slightly thicker lines for visibility
  line(this.position.x, this.position.y, this.prevPosition.x, this.prevPosition.y);
  pop();
};

Boid.prototype.borders = function () {
  let wrapped = false;
  if (this.position.x < -this.r) { this.position.x = width + this.r; wrapped = true; }
  else if (this.position.x > width + this.r) { this.position.x = -this.r; wrapped = true; }
  if (this.position.y < -this.r) { this.position.y = height + this.r; wrapped = true; }
  else if (this.position.y > height + this.r) { this.position.y = -this.r; wrapped = true; }

  if (wrapped) this.prevPosition = this.position.copy();
};

// Simplified Seek Logic
Boid.prototype.seek = function (target) {
  let desired = p5.Vector.sub(target, this.position);
  desired.normalize();
  desired.mult(this.maxSpeed);
  let steer = p5.Vector.sub(desired, this.velocity);
  steer.limit(this.maxForce);
  return steer;
};

Boid.prototype.mouse = function () {
  return this.seek(createVector(mouseX, mouseY));
};

// Flocking Rules (Standard)
Boid.prototype.separate = function (boids) {
  let desiredSeparation = 50.0;
  let steer = createVector(0, 0);
  let count = 0;
  for (let i = 0; i < boids.length; i++) {
    let d = p5.Vector.dist(this.position, boids[i].position);
    if (d > 0 && d < desiredSeparation) {
      let diff = p5.Vector.sub(this.position, boids[i].position);
      diff.normalize();
      diff.div(d);
      steer.add(diff);
      count++;
    }
  }
  if (count > 0) steer.div(count);
  if (steer.mag() > 0) {
    steer.normalize(); steer.mult(this.maxSpeed);
    steer.sub(this.velocity); steer.limit(this.maxForce);
  }
  return steer;
};

Boid.prototype.align = function (boids) {
  let neighbordist = 100;
  let sum = createVector(0, 0);
  let count = 0;
  for (let i = 0; i < boids.length; i++) {
    let d = p5.Vector.dist(this.position, boids[i].position);
    if (d > 0 && d < neighbordist) { sum.add(boids[i].velocity); count++; }
  }
  if (count > 0) {
    sum.div(count); sum.normalize(); sum.mult(this.maxSpeed);
    let steer = p5.Vector.sub(sum, this.velocity);
    steer.limit(this.maxForce);
    return steer;
  }
  return createVector(0, 0);
};

Boid.prototype.cohesion = function (boids) {
  let neighbordist = 100;
  let sum = createVector(0, 0);
  let count = 0;
  for (let i = 0; i < boids.length; i++) {
    let d = p5.Vector.dist(this.position, boids[i].position);
    if (d > 0 && d < neighbordist) { sum.add(boids[i].position); count++; }
  }
  if (count > 0) { sum.div(count); return this.seek(sum); }
  return createVector(0, 0);
};

function Flock() { this.boids = []; }
Flock.prototype.run = function () {
  for (let i = 0; i < this.boids.length; i++) { this.boids[i].run(this.boids); }
};
Flock.prototype.addBoid = function (b) { this.boids.push(b); };

Boid.prototype.applyForce = function (force) { this.acceleration.add(force); };