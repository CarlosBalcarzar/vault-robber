// funciones-juego.js - MODIFICACIONES para integrar enemigos.js

let lastTime = 0;
let currentWorld = world;
let currentDrawFunction = drawWorld;
let gameOver = false;
let gameOverSfxPlayed = false; // Bandera para SFX 3

function gameLoop(timestamp) {
    const deltaTime = (timestamp - lastTime) / 16.67;
    lastTime = timestamp;

    if (gameOver) {
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawGameOverScreen(ctx);
        return requestAnimationFrame(gameLoop);
    }

    updatePlayer(timestamp, deltaTime);
    
    // NUEVO: Actualizar enemigos
    if (typeof updateEnemies === 'function') {
        updateEnemies(deltaTime);
    }
    
    if (typeof checkObjectCollision === 'function') checkObjectCollision();
    if (typeof checkScoreObjectCollision === 'function') checkScoreObjectCollision();
    if (typeof checkSafeBoxExplosions === 'function') checkSafeBoxExplosions();
    if (typeof checkSafeBoxRewards === 'function') checkSafeBoxRewards();
    if (typeof updateObjects === 'function') updateObjects();
    if (typeof updateDynamites === 'function') updateDynamites();
    if (typeof updateBombs === 'function') updateBombs();
    if (typeof updateProjectiles === 'function') updateProjectiles();
    
    // NUEVO: Verificar colisiones jugador <-> enemigos
    if (typeof checkPlayerEnemyCollision === 'function') {
        checkPlayerEnemyCollision();
    }
    
    updateCamera();

    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    currentDrawFunction(ctx);
    if (typeof drawObjects === 'function') drawObjects(ctx);
    if (typeof drawSafeBoxes === 'function') drawSafeBoxes(ctx);
    drawPlayer(ctx);
    
    // NUEVO: Dibujar enemigos DESPUÉS del jugador
    if (typeof drawEnemies === 'function') {
        drawEnemies(ctx);
    }
    
    if (typeof drawDynamites === 'function') drawDynamites(ctx);
    if (typeof drawBombs === 'function') drawBombs(ctx);
    if (typeof drawProjectiles === 'function') drawProjectiles(ctx);

    ctx.restore();

    drawHealthBar(ctx, timestamp);
    drawPowerBox(ctx);
    drawBombBox(ctx);
    drawCoordinates(ctx);

    if (player.isDead && player.deathTimer <= 0) {
        gameOver = true;
        gameOverSfxPlayed = false; // ← CORREGIDO
    }

    requestAnimationFrame(gameLoop);
}
// Función para cambiar de escena (mundo) - MODIFICADA para reiniciar enemigos
function changeScene(sceneName) {
    console.log('Cambiando a escena:', sceneName);

    if (sceneName === 'mundo_principal') {
        currentWorld = world;
        currentDrawFunction = drawWorld;
    } else if (sceneName === 'casa1') {
        currentWorld = casa1;
        currentDrawFunction = drawCasa1;
    } else {
        console.warn('Escena no reconocida:', sceneName);
        return;
    }

    // Reposicionar al jugador al entrar en una nueva escena
    player.x = 100;
    player.y = currentWorld.height - currentWorld.groundHeight - player.height;
    player.velocityX = 0;
    player.velocityY = 0;

    // NUEVO: Reiniciar enemigos para la nueva escena
    if (typeof resetEnemiesForScene === 'function') {
        resetEnemiesForScene(sceneName);
    }

    // Reiniciar cámara
    camera.x = 0;
    camera.y = 0;
}

// Hacerla global para que todos los archivos la vean
window.changeScene = changeScene;
// Solo un listener (elimina el duplicado)
window.addEventListener('keydown', (e) => {
    if (gameOver && (e.key === 'r' || e.key === 'R')) {
        gameOver = false;
        gameOverSfxPlayed = false; // ← CORREGIDO
        resetGame();
    }
});