// game_over.js
const gameOverSfx = new Audio('efectos-sonidos/SFX 3.mp3'); // Cargar SFX 3.mp3
gameOverSfx.volume = 0.7;

function drawGameOverScreen(ctx) {
    // Fondo negro opaco
    ctx.fillStyle = 'rgba(0, 0, 0, 1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Texto "GAME OVER" en blanco
    ctx.fillStyle = 'white';
    ctx.font = 'bold 40px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 50);

    // Texto "Press R to Restart" en blanco
    ctx.fillStyle = 'white';
    ctx.font = '16px "Press Start 2P"';
    ctx.fillText('Press R to Restart', canvas.width / 2, canvas.height / 2 + 50);

    // Reproducir SFX 3.mp3 solo una vez
    if (!window.gameOverSfxPlayed) {
        gameOverSfx.currentTime = 0; // Reiniciar sonido
        gameOverSfx.play().catch(err => console.error('Error reproduciendo SFX 3:', err));
        window.gameOverSfxPlayed = true; // Marcar como reproducido
    }
}

function resetGame() {
    player.isDead = false;
    player.health = player.maxHealth;
    player.shieldHealth = 0;
    player.x = 100;
    player.y = currentWorld.height - currentWorld.groundHeight - player.height;
    player.velocityX = 0;
    player.velocityY = 0;
    player.isCrouching = false;
    player.isOnLadder = false;
    player.isFalling = false;
    player.deathTimer = 0;
    player.deathPhase = '';
    player.deathBlinkTimer = 0;
    player.width = player.originalWidth;
    player.height = player.originalHeight;
    window.blinkActive = false;
    window.score = 0;

    // Reproducir música
    if (typeof mainThemeSound !== 'undefined') {
        mainThemeSound.play().catch(err => console.error('Error tema principal:', err));
    }

    // Cambiar a mundo principal
    if (typeof window.changeScene === 'function') {
        window.changeScene('mundo_principal');
    }
}