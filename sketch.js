let backgroundImage;
let weaponImage;
let spilImage;
let playerImage;
let enemyImage;
let health = 100;
let score = 0;
let gameoverImage;
let randomComment;

// Player object for movement
let player = {
  x: 200,
  y: 300,
  width: 400,
  height: 520,
  speed: 5
};

// Enemy object
let enemy = {
  x: 400,
  y: 450,
  width: 400,
  height: 520,
  speed: 3,
  velocity: 0,
  acceleration: 0.3,
  friction: 0.92,
  dir: -1 // start moving left by default
};


let startButton;
let weaponButton;
let restartButton;

let gameState = "start";

let selectedWeapon;
let allowWeaponSelect = false; // only true when we want clicks to pick a weapon

let knifeImage, stickImage, chakramImage;
let weapon = [];
weapon[0] = {
  type: "knife",
  damage: 15,
  x: 410,
  y: 370,
  size: 220,

}

weapon[1] = {
  type: "stick",
  damage: 10,
  x: 750,
  y: 380,
  size: 340,

}

weapon[2] = {
  type: "chakram",
  damage: 20,
  x: 1100,
  y: 380,
  size: 230,

}

//array of comments to deliver when gameover    
let gameoverComments = ["Your husband died from natural causes", 
  "Your husband was brutally murdered. You get 30 days in jail", 
  "Your husband was discovered dead by relatives. No futher charges", 
  "It looks like your husband felt from the stairs and accidently died. No futher comments", 
  "Your husband died, but he probably asked for it. No futher charges" ]


function preload() {
  knifeImage = loadImage("assets/knife.png");
  stickImage = loadImage("assets/stick.png");
  chakramImage = loadImage("assets/chakram.png");
  backgroundImage = loadImage("assets/scene.png");
  weaponImage = loadImage("assets/weaponscene.png");
  spilImage = loadImage("assets/spil.png");
  playerImage = loadImage("assets/player.png");
  enemyImage = loadImage("assets/enemy.png");
  gameoverImage = loadImage("assets/gameover.png");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  startButton = createButton("Start Game");
  weaponButton = createButton("Select Weapon");
  restartButton = createButton("Restart Game");
  restartButton.hide();
   restartButton.mousePressed(restartGame);
  imageMode(CENTER);
  weapon[0].image = knifeImage;
  weapon[1].image = stickImage;
  weapon[2].image = chakramImage;
  selectedWeapon = floor(random(0, weapon.length));
  console.log(selectedWeapon);
}

function draw() {
  // for debugging, you can remove this later
  // console.log(gameState);

  if (gameState === "start") {
    setupStartScene();
  } else if (gameState === "weapon") {
    // keep drawing the weapon scene each frame in case anything animates
    setupWeaponScene();
    // allow selection only after the scene has been shown
    allowWeaponSelect = true;
  } else if (gameState === "game") {
    //health should increase over time but max to 100
    health += 0.1;
    health = min(health, 100);
    // Game loop: draw background, update player, handle input
    image(spilImage, width / 2, height / 2, width, height);
    
    // Handle left/right arrow key movement
    if (keyIsDown(LEFT_ARROW)) {
      player.x -= player.speed;
    }
    if (keyIsDown(RIGHT_ARROW)) {
      player.x += player.speed;
    }
    
    // Keep player within screen bounds
    player.x = constrain(player.x, 0, width);
    
    // Draw game elements
    // enemy movement: smooth physics-based movement with acceleration and friction
    // only moves if player is close
    
    let distToPlayer = dist(player.x, player.y, enemy.x, enemy.y);
    if (distToPlayer < 300) {
      if (random() >= 0.1) { // 10% chance to not accelerate this frame
        if (random() < 0.5) {
          enemy.dir = enemy.x > player.x ? 1 : -1;
        }
        // accelerate in the chosen direction
        enemy.velocity += enemy.acceleration * enemy.dir;
      }
    } else {
      // when far away, decelerate smoothly
      enemy.velocity *= enemy.friction;
    }
    // apply friction every frame
    enemy.velocity *= enemy.friction;
    // update position based on velocity
    enemy.x += enemy.velocity;
    // if enemy hits screen edges, flip direction and bounce
    if (enemy.x < 50) {
      enemy.x = 50;
      enemy.velocity *= -0.5; // bounce with energy loss
      enemy.dir = 1;
    }
    if (enemy.x > width - 50) {
      enemy.x = width - 50;
      enemy.velocity *= -0.5; // bounce with energy loss
      enemy.dir = -1;
    }

    image(enemyImage, enemy.x, enemy.y, enemy.width, enemy.height);
    image(playerImage, player.x, player.y, player.width, player.height);
    if (selectedWeapon == 0) {
      image(weapon[selectedWeapon].image, player.x - 80, player.y +10, 50, 50);
    } else if (selectedWeapon == 1) {
      image(weapon[selectedWeapon].image, player.x - 15, player.y -30, 350, 350);
    } else if (selectedWeapon == 2) {
      image(weapon[selectedWeapon].image, player.x + 20, player.y -20, 80, 80);
    }
    
    // Display info
    fill(165, 44, 25);
    textSize(20);
    textFont('Georgia');
    text("Weapon: " + weapon[selectedWeapon].type + " | Damage: " + weapon[selectedWeapon].damage, 10, 50);
    //round health to whole number
    textFont('Georgia');
    text("Health: " + Math.round(health), 1000, 60);
    text("Score: " + score, 1300, 60);
  } else if (gameState === "gameover") {
    image(gameoverImage, width / 2, height / 2, width, height);
    fill(255, 255, 255);
    textSize(30);
    text("Final Score: " + score, width / 2 - 100, height / 2 - 80);
    fill(255, 255, 255);
  // Display a random comment from the gameoverComments array
  textFont('Georgia');
  textSize(20);
    text(gameoverComments[randomComment], width / 2 - 200, height / 2 - 10,400, 400);
    restartButton.position(width / 2 - 130, height / 2 + 150);
    restartButton.show();

  }
}

function mousePressed() {
  // only perform the selection loop when we are in the weapon state
  // and we've allowed picking (skip the click that opened the scene)
  if (gameState === "weapon" && allowWeaponSelect) {
    console.log("Mouse pressed at: " + mouseX + ", " + mouseY);
    for (let i = 0; i < weapon.length; i++) {
      let d = dist(mouseX, mouseY, weapon[i].x, weapon[i].y);
      if (d < 100) {
        selectedWeapon = i;
        console.log("You clicked on a " + weapon[i].type + " that does " + weapon[i].damage + " damage!");
        startGame();
        break; // stop checking after we found one
      }
    }
  }
}
function keyPressed() {
  if (gameState === "game") {
    if (keyCode === 32) { // spacebar to attack
      let distToEnemy = dist(player.x, player.y, enemy.x, enemy.y);
      if (distToEnemy < 150) { // attack range
        //if health is below 30 score descreases by damage, otherwise it increases
        health -= weapon[selectedWeapon].damage;
        if (health < 30) {
          score -= weapon[selectedWeapon].damage;
        } else {
          score += weapon[selectedWeapon].damage;
        }
        console.log("Attacked enemy! Health: " + health + ", Score: " + score);
        if (health <= 0) {
          //gameover if health is 0 or below
          gameState = "gameover";
           randomComment = floor(random(gameoverComments.length));
console.log(randomComment)
        }
    
      }
    }
  }
}

function setupStartScene() {
  image(backgroundImage, width / 2, height / 2, width, height);
  startButton.position(width / 2 - 180, height / 2-210);
  startButton.mousePressed(startGame);

  weaponButton.position(width / 2 - 180, height / 2 -140);
  weaponButton.mousePressed(setupWeaponScene);
  restartButton.hide();

}

function setupWeaponScene() {
  console.log("Setting up weapon scene");
  gameState = "weapon";
  image(weaponImage, width / 2, height / 2, width, height);
  image(weapon[0].image, weapon[0].x, weapon[0].y, weapon[0].size, weapon[0].size);
  image(weapon[1].image, weapon[1].x, weapon[1].y, weapon[1].size, weapon[1].size);
  image(weapon[2].image, weapon[2].x, weapon[2].y, weapon[2].size, weapon[2].size);
  //Show the selected weapon
  fill(165, 44, 25);
  textFont('Georgia');
  textSize(30);
  text("Selected Weapon: " + weapon[selectedWeapon].type, 600, 100);




  startButton.hide();
  weaponButton.hide();

}

function startGame() {
  gameState = "game";
  startButton.hide();
  weaponButton.hide();
  // Reset player and enemy positions
  player.x = 200;
  player.y = 450;
  enemy.x = width - 700;
  enemy.dir = -1;
  health = 100;
  score = 0;  

}

function restartGame() {
  gameState = "start";
  setupStartScene();
  health = 100;
  score = 0;
  startButton.show();
  weaponButton.show();
  restartButton.hide();
 
}


