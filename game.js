// Five Nights at Ajays - Game Engine
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Game Variables
let gameState = {
    currentNight: 1,
    currentHour: 0,
    power: 100,
    maxPower: 100,
    powerDrain: 0.5,
    isGameOver: false,
    cameraActive: false,
    animatronics: [],
    events: []
};

// Animatronic Class
class Animatronic {
    constructor(name, color, speed) {
        this.name = name;
        this.color = color;
        this.speed = speed;
        this.position = Math.random() * 100; // 0-100 (stage position)
        this.aggressiveness = 0;
        this.isAttacking = false;
        this.animationFrame = 0;
    }

    update(nightMultiplier) {
        // Increase aggressiveness over time
        this.aggressiveness += (0.1 + gameState.currentNight * 0.05) * nightMultiplier;
        
        // Move toward camera randomly
        if (Math.random() < this.aggressiveness * 0.01) {
            this.position += this.speed;
        }

        // Animate
        this.animationFrame += 0.1;
        if (this.animationFrame > 10) {
            this.animationFrame = 0;
        }
    }

    draw(x, y, width, height) {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = 0.7 + Math.sin(this.animationFrame) * 0.3;
        
        // Draw animatronic body
        ctx.fillRect(x, y, width, height);
        
        // Draw eyes
        ctx.fillStyle = '#ffff00';
        ctx.globalAlpha = 1;
        ctx.fillRect(x + 15, y + 10, 8, 8);
        ctx.fillRect(x + 37, y + 10, 8, 8);
        
        ctx.globalAlpha = 1;
    }

    isAtCamera() {
        return this.position > 90;
    }
}

// Initialize Animatronics
function initAnimatronics() {
    gameState.animatronics = [
        new Animatronic('Ajay', '#ff6b6b', 2 + gameState.currentNight * 0.5),
        new Animatronic('Clockwork', '#6b9bff', 1.5 + gameState.currentNight * 0.4),
        new Animatronic('Spectral', '#9b6bff', 1 + gameState.currentNight * 0.3),
        new Animatronic('Echo', '#6bff9b', 2.5 + gameState.currentNight * 0.6)
    ];
}

// Draw Office View
function drawOfficeView() {
    // Draw desk
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(0, canvas.height - 150, canvas.width, 150);
    
    // Draw monitor bezels
    ctx.fillStyle = '#000';
    ctx.fillRect(50, 50, canvas.width - 100, canvas.height - 200);
    
    // Draw stage in monitor
    ctx.fillStyle = '#1a1a3a';
    ctx.fillRect(100, 100, canvas.width - 200, canvas.height - 300);
    
    // Draw curtains
    ctx.fillStyle = '#330033';
    ctx.fillRect(100, 100, 30, canvas.height - 300);
    ctx.fillRect(canvas.width - 130, 100, 30, canvas.height - 300);
    
    // Draw stage lights
    ctx.fillStyle = 'rgba(255, 200, 0, 0.3)';
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(150 + i * (canvas.width - 300) / 4, 120, 20, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Draw Animatronics on Stage
function drawAnimatronics() {
    const stageLeft = 130;
    const stageRight = canvas.width - 130;
    const stageTop = 150;
    const stageBottom = canvas.height - 150;
    const stageHeight = stageBottom - stageTop;

    gameState.animatronics.forEach((anim, index) => {
        const x = stageLeft + (anim.position / 100) * (stageRight - stageLeft);
        const y = stageTop + index * (stageHeight / 4);
        
        anim.draw(x, y, 50, 40);
        
        // Draw name
        ctx.fillStyle = anim.color;
        ctx.font = '14px Arial';
        ctx.fillText(anim.name, x, y - 10);
        
        // Draw position indicator
        if (anim.isAtCamera()) {
            ctx.fillStyle = '#ff0000';
            ctx.font = 'bold 16px Arial';
            ctx.fillText('AT CAMERA!', x - 20, y + 60);
        }
    });
}

// Draw Camera Feed
function drawCameraView() {
    if (!gameState.cameraActive) return;
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#00ff00';
    ctx.font = 'bold 24px Arial';
    ctx.fillText('CAMERA FEED', 50, 100);
    
    // Draw camera grid
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 3; j++) {
            const x = 100 + i * 250;
            const y = 150 + j * 200;
            ctx.strokeRect(x, y, 200, 150);
            ctx.fillText(`CAM ${i * 3 + j + 1}`, x + 10, y + 30);
        }
    }
    
    ctx.fillText('Press C to exit camera', canvas.width - 400, canvas.height - 50);
}

// Update Power
function updatePower() {
    if (gameState.cameraActive) {
        gameState.power -= gameState.powerDrain * 2; // Double drain when using camera
    } else {
        gameState.power -= gameState.powerDrain;
    }
    
    // Increase drain based on aggressiveness
    const avgAggressiveness = gameState.animatronics.reduce((sum, a) => sum + a.aggressiveness, 0) / gameState.animatronics.length;
    gameState.power -= avgAggressiveness * 0.01;
    
    gameState.power = Math.max(0, gameState.power);
    
    // Power out - lights off, animatronics attack
    if (gameState.power <= 0) {
        gameState.isGameOver = true;
        showGameOver('POWER OUT!\n\nAjay got you...');
    }
}

// Update Game
function update() {
    // Update animatronics
    const nightMultiplier = 1 + (gameState.currentNight - 1) * 0.3;
    gameState.animatronics.forEach(anim => anim.update(nightMultiplier));
    
    // Check for attacks
    gameState.animatronics.forEach(anim => {
        if (anim.isAtCamera() && !gameState.cameraActive) {
            gameState.isGameOver = true;
            showGameOver(`${anim.name} got you!\n\nGAME OVER`);
        }
    });
    
    updatePower();
    updateHUD();
    
    // Advance time every 60 frames (approximately 1 second = 1 hour in game)
    if (frameCount % 60 === 0) {
        gameState.currentHour++;
        if (gameState.currentHour >= 6) {
            nightComplete();
        }
    }
}

// Draw Game
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (gameState.cameraActive) {
        drawCameraView();
    } else {
        drawOfficeView();
        drawAnimatronics();
    }
}

// Update HUD
function updateHUD() {
    document.getElementById('nightNumber').textContent = gameState.currentNight;
    const period = gameState.currentHour >= 12 ? 'PM' : 'AM';
    const displayHour = gameState.currentHour % 12 || 12;
    document.getElementById('hourNumber').textContent = displayHour;
    
    const powerPercent = Math.max(0, Math.floor(gameState.power));
    document.getElementById('powerPercent').textContent = powerPercent + '%';
    
    // Draw power bar
    const barLength = 100;
    const filledLength = Math.round((powerPercent / 100) * barLength);
    const powerBar = '[' + '█'.repeat(filledLength) + '░'.repeat(barLength - filledLength) + ']';
    document.getElementById('powerBar').textContent = powerBar;
}

// Show Game Over
function showGameOver(message) {
    document.getElementById('gameOverMessage').textContent = message;
    document.getElementById('gameOver').classList.add('show');
}

// Night Complete
function nightComplete() {
    const message = `You survived Night ${gameState.currentNight}!\n\nAnimatronics faced: ${gameState.animatronics.length}\nPower used: ${Math.floor(100 - gameState.power)}%`;
    document.getElementById('nightCompleteMessage').textContent = message;
    document.getElementById('nightComplete').classList.add('show');
}

// Start Next Night
function startNextNight() {
    gameState.currentNight++;
    gameState.currentHour = 0;
    gameState.power = 100;
    gameState.isGameOver = false;
    gameState.cameraActive = false;
    document.getElementById('nightComplete').classList.remove('show');
    initAnimatronics();
}

// Input Handling
document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'c') {
        gameState.cameraActive = !gameState.cameraActive;
    }
});

document.getElementById('cameraInfo').addEventListener('click', () => {
    gameState.cameraActive = !gameState.cameraActive;
});

// Game Loop
let frameCount = 0;
function gameLoop() {
    frameCount++;
    
    if (!gameState.isGameOver) {
        update();
    }
    draw();
    
    requestAnimationFrame(gameLoop);
}

// Start Game
initAnimatronics();
gameLoop();
