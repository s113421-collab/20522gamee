const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- Game Configuration ---
const laneCount = 6;
const laneHeight = 50;
const roadHeight = laneCount * laneHeight;
const safeZoneHeight = 60;

canvas.width = 500;
canvas.height = roadHeight + safeZoneHeight * 2;

const playerSize = 30; // Slightly larger for emoji
const playerSpeed = laneHeight / 2;

// --- Graphics ---
const EMOJIS = {
    player: '🧍',
    cars: ['🚗', '🚕', '🚙', '🚌', '🚚', '🚓']
};

const COLORS = {
    road: '#34495e',       // Wet Asphalt
    safeZone: '#27ae60',    // Nephritis
};

// --- Player --- //
const player = {
    x: canvas.width / 2 - playerSize / 2,
    y: canvas.height - safeZoneHeight + (safeZoneHeight - playerSize) / 2,
    width: playerSize,
    height: playerSize,
    char: EMOJIS.player,
    draw() {
        ctx.font = `${this.width}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.char, this.x + this.width / 2, this.y + this.height / 2);
    },
    reset() {
        this.x = canvas.width / 2 - playerSize / 2;
        this.y = canvas.height - safeZoneHeight + (safeZoneHeight - playerSize) / 2;
    }
};

// --- Cars --- //
let cars = [];
const carWidth = 50;
const carHeight = 30;

function createCar(laneIndex) {
    const direction = (laneIndex % 2 === 0) ? 1 : -1; // Alternate directions
    const speed = (Math.random() * 2) + 1; // Random speed between 1 and 3
    const car = {
        x: direction === 1 ? -carWidth : canvas.width,
        y: safeZoneHeight + laneIndex * laneHeight + (laneHeight - carHeight) / 2,
        width: carWidth,
        height: carHeight,
        speed: speed * direction,
        char: EMOJIS.cars[Math.floor(Math.random() * EMOJIS.cars.length)],
        draw() {
            ctx.font = `${this.height * 1.2}px sans-serif`; // Emoji font size
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            const drawX = this.x + this.width / 2;
            const drawY = this.y + this.height / 2;

            if (this.speed < 0) { // Flip for left-moving cars
                ctx.save();
                ctx.translate(drawX, drawY);
                ctx.scale(-1, 1);
                ctx.fillText(this.char, 0, 0);
                ctx.restore();
            } else {
                ctx.fillText(this.char, drawX, drawY);
            }
        },
        update() {
            this.x += this.speed;
        }
    };
    return car;
}

function generateCars() {
    cars = []; // Clear existing cars
    for (let i = 0; i < laneCount; i++) {
        const carCount = Math.floor(Math.random() * 2) + 1;
        for (let j = 0; j < carCount; j++) {
            const newCar = createCar(i);
            newCar.x = Math.random() * canvas.width;
            cars.push(newCar);
        }
    }
}

// --- Game Logic --- //
let score = 0;
let gameActive = true;

function update() {
    if (!gameActive) return;

    cars.forEach(car => {
        car.update();
        if (car.speed > 0 && car.x > canvas.width) car.x = -car.width;
        else if (car.speed < 0 && car.x < -car.width) car.x = canvas.width;
    });

    cars.forEach(car => {
        if (
            player.x < car.x + car.width &&
            player.x + player.width > car.x &&
            player.y < car.y + car.height &&
            player.y + player.height > car.y
        ) {
            endGame('遊戲結束！您被車撞了！');
        }
    });

    if (player.y < safeZoneHeight) {
        score++;
        alert(`恭喜！您成功過馬路了！目前分數：${score}`)
        player.reset();
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = COLORS.safeZone;
    ctx.fillRect(0, 0, canvas.width, safeZoneHeight);
    ctx.fillRect(0, canvas.height - safeZoneHeight, canvas.width, safeZoneHeight);

    ctx.strokeStyle = '#7f8c8d';
    ctx.lineWidth = 2;
    for (let i = 1; i < laneCount; i++) {
        const y = safeZoneHeight + i * laneHeight;
        ctx.beginPath();
        ctx.setLineDash([10, 10]);
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
    ctx.setLineDash([]);

    player.draw();
    cars.forEach(car => car.draw());
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function endGame(message) {
    gameActive = false;
    // A short delay to let the player see the collision
    setTimeout(() => {
        alert(`${message}\n最終分數：${score}`);
        score = 0;
        player.reset();
        generateCars();
        gameActive = true;
    }, 100);
}

// --- Keyboard Controls --- //
document.addEventListener('keydown', (e) => {
    if (!gameActive) return;
    switch (e.key) {
        case 'ArrowUp':
            player.y = Math.max(player.y - playerSpeed, 0);
            break;
        case 'ArrowDown':
            player.y = Math.min(player.y + playerSpeed, canvas.height - player.height - safeZoneHeight / 2);
            break;
        case 'ArrowLeft':
            player.x = Math.max(player.x - playerSpeed, 0);
            break;
        case 'ArrowRight':
            player.x = Math.min(player.x + playerSpeed, canvas.width - player.width);
            break;
    }
});

// --- Start Game --- //
score = 0;
generateCars();
gameLoop();