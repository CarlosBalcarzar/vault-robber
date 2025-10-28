// enemigos.js - MODIFICADO: Daño por armas + Sonidos muerte/respawn

// Array global de enemigos
const enemies = [];

// Tipos de enemigos
const ENEMY_TYPES = {
    POLICE: 'police'
};

// NUEVO: Cargar sonidos para enemigos
const enemySounds = {
    death: new Audio('efectos-sonidos/sound-effect-5.mp3'),
    respawn: new Audio('efectos-sonidos/sound-effect-10.mp3')
};

// Crear policía patrullador (SIN CAMBIOS)
function createPoliceEnemy(x, y, patrolRange = 400, patrolSpeed = 1) {
    return {
        type: ENEMY_TYPES.POLICE,
        x: x,
        y: y,
        width: 50,
        height: 100,
        color: '#0000FF',
        velocityX: patrolSpeed,
        patrolRange: patrolRange,
        patrolStartX: x,
        patrolEndX: x + patrolRange,
        health: 1,
        maxHealth: 1,
        isDead: false,
        deathTimer: 0,
        deathPhase: 'jump',
        deathBlinkTimer: 0,
        respawnTimer: 0,
        respawnBlinkActive: false,
        originalX: x,
        originalY: y,
        velocityY: 0  // ← NUEVO: Para animación muerte
    };
}

function initWorldEnemies() {
    enemies.length = 0;
    
    enemies.push(createPoliceEnemy(250, 500, 300, 1.2));
    enemies.push(createPoliceEnemy(650, 400, 250, 1.0));
    enemies.push(createPoliceEnemy(1150, 350, 400, 1.1));
    enemies.push(createPoliceEnemy(1800, 800, 200, 0.9));
    enemies.push(createPoliceEnemy(2050, 100, 300, 1.3));
    
    console.log(`Inicializados ${enemies.length} policías en mundo principal`);
}

function initCasa1Enemies() {
    enemies.length = 0;
    
    enemies.push(createPoliceEnemy(600, 680-100, 200, 1.0));
    enemies.push(createPoliceEnemy(1400, 480-100, 250, 1.1));
    
    console.log(`Inicializados ${enemies.length} policías en casa1`);
}

// NUEVA: Verificar si enemigo está en explosión de DINAMITA
function checkDynamiteExplosion(enemy) {
    for (let dyn of dynamites) {
        if (dyn.isExploding) {
            const expX = dyn.x + (dyn.width / 2) - (dyn.explosionSize / 2);
            const expY = dyn.y + (dyn.height / 2) - (dyn.explosionSize / 2);
            
            if (enemy.x + enemy.width > expX &&
                enemy.x < expX + dyn.explosionSize &&
                enemy.y + enemy.height > expY &&
                enemy.y < expY + dyn.explosionSize) {
                return true;
            }
        }
    }
    return false;
}

// NUEVA: Verificar si enemigo está en explosión de BOMBA
function checkBombExplosion(enemy) {
    for (let bomb of bombs) {
        if (bomb.isExploding) {
            const expX = bomb.x + (bomb.width / 2) - (bomb.explosionSize / 2);
            const expY = bomb.y + (bomb.height / 2) - (bomb.explosionSize / 2);
            
            if (enemy.x + enemy.width > expX &&
                enemy.x < expX + bomb.explosionSize &&
                enemy.y + enemy.height > expY &&
                enemy.y < expY + bomb.explosionSize) {
                return true;
            }
        }
    }
    return false;
}

// NUEVA: Verificar si proyectil toca enemigo
function checkProjectileHit(enemy) {
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const proj = projectiles[i];
        
        if (enemy.x + enemy.width > proj.x &&
            enemy.x < proj.x + proj.width &&
            enemy.y + enemy.height > proj.y &&
            enemy.y < proj.y + proj.height) {
            
            projectiles.splice(i, 1); // Eliminar proyectil
            return true;
        }
    }
    return false;
}

// FUNCIÓN MODIFICADA: Daño a enemigo (AHORA CON SONIDO)
function enemyTakeDamage(enemy, damage) {
    if (enemy.isDead) return;
    
    enemy.health -= damage;
    
    if (enemy.health <= 0) {
        enemy.isDead = true;
        enemy.deathTimer = 0;
        
        // SONIDO MUERTE
        enemySounds.death.currentTime = 0;
        enemySounds.death.play().catch(err => console.error('Error sonido muerte:', err));
        
        console.log('¡Policía eliminado!');
    }
}

// Actualizar animación de muerte (CORREGIDO: deltaTime en ms, timers realistas)
function updateEnemyDeathAnimation(enemy, deltaTime) {
    enemy.deathTimer += deltaTime;
    
    if (enemy.deathPhase === 'jump') {
        enemy.velocityY = (enemy.velocityY || 0) + 0.5;
        enemy.y += enemy.velocityY;
        
        if (enemy.y + enemy.height > currentWorld.height - currentWorld.groundHeight) {
            enemy.y = currentWorld.height - currentWorld.groundHeight - enemy.height;
            enemy.velocityY = 0;
            enemy.deathPhase = 'shrink_blink';
            enemy.width = 25;
            enemy.height = 50;
            enemy.y += 50;
        }
    } else if (enemy.deathPhase === 'shrink_blink') {
        enemy.deathBlinkTimer += deltaTime;
        if (enemy.deathBlinkTimer > 40) { // 50ms = parpadeo rápido
            enemy.deathBlinkTimer = 0;
            window.blinkIndex = (window.blinkIndex + 1) % window.blinkColors.length;
        }
    }
    
    // Animación termina → RESPAWN (500ms = 0.5s)
    if (enemy.deathTimer > 300) {
        enemy.respawnTimer = 0;
        enemy.respawnBlinkActive = true;
    }
}

// Fase RESPAWN (CORREGIDO: 2000ms = 2s)
function updateEnemyRespawn(enemy, deltaTime) {
    enemy.respawnTimer += deltaTime;
    
    enemy.x = enemy.originalX;
    enemy.y = enemy.originalY;
    
    if (enemy.respawnTimer > 300) { // 2s parpadeo → REAPARECE
        enemy.isDead = false;
        enemy.health = 1;
        enemy.deathTimer = 0;
        enemy.deathPhase = 'jump';
        enemy.deathBlinkTimer = 0;
        enemy.respawnTimer = 0;
        enemy.respawnBlinkActive = false;
        enemy.width = 50;
        enemy.height = 100;
        enemy.velocityX = Math.abs(enemy.velocityX || 1);
        
        // SONIDO RESPAWN
        enemySounds.respawn.currentTime = 0;
        enemySounds.respawn.play().catch(err => console.error('Error sonido respawn:', err));
        
        console.log(`Policía reaparecido en ${enemy.originalX},${enemy.originalY}`);
    }
}

// Actualizar enemigos (NUEVO: Daño por armas)
function updateEnemies(deltaTime) {
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        
        if (enemy.isDead) {
            if (enemy.respawnBlinkActive) {
                updateEnemyRespawn(enemy, deltaTime);
            } else {
                updateEnemyDeathAnimation(enemy, deltaTime);
            }
            continue;
        }
        
        // *** NUEVO: Verificar daño por ARMAS ***
        if (checkDynamiteExplosion(enemy)) {
            enemyTakeDamage(enemy, 999);
        }
        if (checkBombExplosion(enemy)) {
            enemyTakeDamage(enemy, 999);
        }
        if (checkProjectileHit(enemy)) {
            enemyTakeDamage(enemy, 999);
        }
        
        // Patrulla horizontal (SIN GRAVEDAD)
        enemy.x += enemy.velocityX;
        
        if (enemy.x <= enemy.patrolStartX) {
            enemy.x = enemy.patrolStartX;
            enemy.velocityX = Math.abs(enemy.velocityX);
        } else if (enemy.x + enemy.width >= enemy.patrolEndX) {
            enemy.x = enemy.patrolEndX - enemy.width;
            enemy.velocityX = -Math.abs(enemy.velocityX);
        }
    }
}

// Colisión jugador <-> enemigo (SIN CAMBIOS)
function checkPlayerEnemyCollision() {
    for (let enemy of enemies) {
        if (enemy.isDead) continue;
        
        if (player.x + player.width > enemy.x &&
            player.x < enemy.x + enemy.width &&
            player.y + player.height > enemy.y &&
            player.y < enemy.y + enemy.height) {
            
            if (player.kickActive) {
                enemyTakeDamage(enemy, 999);
                return;
            }
            takeDamage(5);
        }
    }
}

// Dibujar enemigos (SIN CAMBIOS)
function drawEnemies(ctx) {
    for (let enemy of enemies) {
        if (enemy.respawnBlinkActive) {
            const time = Math.floor(performance.now() / 100) % 4;
            let drawColor = time === 0 ? enemy.color : window.blinkColors[time % window.blinkColors.length];
            ctx.fillStyle = drawColor;
            ctx.fillRect(enemy.x, enemy.y, 50, 100);
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 2;
            ctx.strokeRect(enemy.x, enemy.y, 50, 100);
            continue;
        }
        
        if (enemy.isDead) {
            if (Math.floor(performance.now() / 100) % 2) continue;
        }
        
        let drawColor = enemy.color;
        if (enemy.isDead) {
            const time = Math.floor(performance.now() / 50) % 4;
            drawColor = window.blinkColors[time];
        }
        
        ctx.fillStyle = drawColor;
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.strokeRect(enemy.x, enemy.y, enemy.width, enemy.height);
    }
}

function resetEnemiesForScene(sceneName) {
    if (sceneName === 'mundo_principal') {
        initWorldEnemies();
    } else if (sceneName === 'casa1') {
        initCasa1Enemies();
    }
}

// EXPORTAR FUNCIONES
window.updateEnemies = updateEnemies;
window.drawEnemies = drawEnemies;
window.checkPlayerEnemyCollision = checkPlayerEnemyCollision;
window.resetEnemiesForScene = resetEnemiesForScene;

initWorldEnemies();