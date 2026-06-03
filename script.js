const player = document.getElementById('player');
const collectible = document.getElementById('collectible');
const parallaxFog = document.getElementById('parallax-fog');
const obstaclesContainer = document.getElementById('obstacles-container');
const itemCounterTxt = document.getElementById('item-counter');
const roomCounterTxt = document.getElementById('room-counter');
const timerTxt = document.getElementById('timer');

const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const gameOverReason = document.getElementById('game-over-reason');

let score = 0;
let roomCount = 1;
let timeLeft = 30;
let gameActive = false;

let playerX = 100;
let playerY = 300;
let playerSpeed = 7;

let collectibleX = 400;
let collectibleY = 300;
let parallaxX = 0;

let obstacles = [];
let baseObstacleCount = 5;

let gameLoopInterval;
let countdownInterval;

let keys = {};

window.addEventListener('keydown', function(e) {
    keys[e.code] = true;
});

window.addEventListener('keyup', function(e) {
    keys[e.code] = false;
});

function startGame() {
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    
    score = 0;
    roomCount = 1;
    timeLeft = 30;
    
    playerX = 100;
    playerY = window.innerHeight / 2;
    
    itemCounterTxt.innerText = "ALMAS: " + score;
    roomCounterTxt.innerText = "DISTRITO: " + roomCount;
    timerTxt.innerText = "ESSENCIA: " + timeLeft + "S";
    
    generateObstacles();
    spawnCollectible();
    
    gameActive = true;
    gameLoopInterval = setInterval(updateGame, 20);
    countdownInterval = setInterval(updateTimer, 1000);
}

function generateObstacles() {
    obstaclesContainer.innerHTML = '';
    obstacles = [];
    
    let totalObstacles = baseObstacleCount + Math.floor(roomCount * 1.5);
    
    for (let i = 0; i < totalObstacles; i++) {
        let img = document.createElement('img');
        img.src = "espinho.png";
        img.className = "obstacle-spike";
        
        let obsX = Math.floor(Math.random() * (window.innerWidth - 450)) + 250;
        let obsY = Math.floor(Math.random() * (window.innerHeight - 350)) + 150;
        
        let speedX = (Math.random() > 0.5 ? 1 : -1) * (4 + Math.random() * 4 + (roomCount * 0.5));
        let speedY = (Math.random() > 0.5 ? 1 : -1) * (4 + Math.random() * 4 + (roomCount * 0.5));
        
        obstaclesContainer.appendChild(img);
        
        obstacles.push({
            element: img,
            x: obsX,
            y: obsY,
            speedX: speedX,
            speedY: speedY
        });
    }
}

function spawnCollectible() {
    collectibleX = Math.floor(Math.random() * (window.innerWidth - 450)) + 200;
    collectibleY = Math.floor(Math.random() * (window.innerHeight - 350)) + 150;
    collectible.style.left = collectibleX + 'px';
    collectible.style.top = collectibleY + 'px';
    collectible.classList.remove('hidden');
}

function updateTimer() {
    if (!gameActive) return;
    timeLeft--;
    timerTxt.innerText = "ESSENCIA: " + timeLeft + "S";

    if (timeLeft <= 0) {
        endGame("Sua essencia se dissipou no vento do limbo.");
    }
}

function updateGame() {
    if (!gameActive) return;

    parallaxX -= 1.2;
    parallaxFog.style.backgroundPositionX = parallaxX + 'px';

    if (keys['KeyW'] || keys['ArrowUp']) playerY -= playerSpeed;
    if (keys['KeyS'] || keys['ArrowDown']) playerY += playerSpeed;
    if (keys['KeyA'] || keys['ArrowLeft']) playerX -= playerSpeed;
    if (keys['KeyD'] || keys['ArrowRight']) playerX += playerSpeed;

    if (playerY < 50) playerY = 50;
    if (playerY > window.innerHeight - 180) playerY = window.innerHeight - 180;
    if (playerX < 30) playerX = 30;

    if (playerX > window.innerWidth - 140) {
        playerX = 40;
        roomCount++;
        roomCounterTxt.innerText = "DISTRITO: " + roomCount;
        generateObstacles();
        spawnCollectible();
    }

    player.style.left = playerX + 'px';
    player.style.top = playerY + 'px';

    for (let i = 0; i < obstacles.length; i++) {
        let obs = obstacles[i];
        
        obs.x += obs.speedX;
        obs.y += obs.speedY;
        
        if (obs.x < 30 || obs.x > window.innerWidth - 150) obs.speedX *= -1;
        if (obs.y > window.innerHeight - 160 || obs.y < 50) obs.speedY *= -1;
        
        obs.element.style.left = obs.x + 'px';
        obs.element.style.top = obs.y + 'px';
        
        if (obs.x > playerX - 80 && obs.x < playerX + 90 && obs.y > playerY - 80 && obs.y < playerY + 100) {
            endGame("Sua alma foi destruida pelas ameasas espectrais.");
        }
    }

    if (!collectible.classList.contains('hidden')) {
        if (collectibleX > playerX - 70 && collectibleX < playerX + 90 && collectibleY > playerY - 70 && collectibleY < playerY + 100) {
            score++;
            itemCounterTxt.innerText = "ALMAS: " + score;
            collectible.classList.add('hidden');
            spawnCollectible();
        }
    }
}

function endGame(reason) {
    gameActive = false;
    clearInterval(gameLoopInterval);
    clearInterval(countdownInterval);
    gameOverReason.innerText = reason;
    gameOverScreen.classList.remove('hidden');
}

function restartGame() {
    startGame();
}