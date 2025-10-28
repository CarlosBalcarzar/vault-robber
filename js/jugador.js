// jugador.js - MODIFICADO: Daño por caída (400px umbral, 50px por daño), velocidad 3, salto -10.5
const player = {
    x: 100,
    y: 1000, // Posición inicial sobre el piso
    width: 50,
    height: 100,
    color: 'red',
    velocityX: 0,
    velocityY: 0,
    facing: 'right',
    isCrouching: false,
    kickActive: false,
    kickDuration: 200, // Duración de la patada en ms
    kickRect: {
        color: 'pink'
    },
    maxHealth: 10,
    health: 10, // Indicador de vida inicial
    shieldHealth: 0, // Vida extra del escudo
    hasDynamite: false,
    dynamiteCount: 0, // Usos de dinamita (max 3)
    dynamiteCooldownTimer: 0, // Cooldown para dinamita
    hasSlingshot: false,
    slingshotCount: 0, // Usos de resortera (max 6)
    slingshotCooldownTimer: 0, // Cooldown para resortera
    bombCount: 0, // Usos de bomba (max 1)
    hasVest: false, // Chaleco para reducir daño
    foodCount: 0, // Contador de comidas (max 10)
    powerColor: null, // Color del poder actual para HUD
    isInvincible: false, // Invencible durante parpadeo
    foodBlinkEndTime: 0, // Para parpadeo lento de comida
    shieldBlink: false, // Para parpadeo de escudo
    isOnLadder: false, // Detectar si está en escalera
    ladderX: 0, // Posición X de la escalera actual
    fallStartY: 0, // Posición Y (top) al inicio de la caída
    isFalling: false, // Indica si está en caída
    isDead: false, // NUEVO: Estado muerto
    deathTimer: 0, // NUEVO: Temporizador de muerte (3 seg = 3000ms)
    deathPhase: 'jump', // NUEVO: Fases: 'jump' → 'shrink' → 'blink'
    deathBlinkTimer: 0, // NUEVO: Temporizador para parpadeo local
    originalWidth: 50, // NUEVO: Guardar ancho original
    originalHeight: 100 // NUEVO: Guardar alto original
};

// Parámetros de daño por caída
const FALL_DAMAGE_THRESHOLD = 400; // Umbral de caída segura (400 píxeles)
const FALL_DAMAGE_DIVISOR = 50; // 1 daño por cada 50 píxeles después del umbral

// Cargar sonidos
const jumpSound = new Audio('efectos-sonidos/salto-sonido.mp3');
const damageSound = new Audio('efectos-sonidos/daño-sonido.mp3');
const gameOverSound = new Audio('efectos-sonidos/9 - Game Over.mp3')

// NUEVO: Sonido para baja vida
const lowHealthSound = new Audio('efectos-sonidos/poco-vida-sonido.mp3');
const LOW_HEALTH_THRESHOLD = 0.40; // 10% de vida máxima
const LOW_HEALTH_INTERVAL = 2000; // Sonido cada 2 segundos
let lowHealthSoundActive = false;
let lowHealthTimer = 0;

const keys = {
    left: false,
    right: false,
    down: false,
    up: false
};

function isOnGround() {
    return player.y + player.height >= currentWorld.height - currentWorld.groundHeight;
}

function checkPlatformCollision() {
    for (let platform of currentWorld.platforms) {
        if (
            player.x + player.width > platform.x && 
            player.x < platform.x + platform.width &&
            player.y + player.height <= platform.y + 1 &&
            player.y + player.height + player.velocityY >= platform.y
        ) {
            player.y = platform.y - player.height;
            player.velocityY = 0;
            player.isOnLadder = false;
            return true;
        }
    }
    return false;
}

function checkLadderCollision() {
    const ladders = currentWorld.ladders || [];
    for (let ladder of ladders) {
        if (
            player.x + player.width > ladder.x && 
            player.x < ladder.x + ladder.width &&
            player.y + player.height > ladder.y &&
            player.y < ladder.y + ladder.height
        ) {
            player.ladderX = ladder.x + (ladder.width / 2) - (player.width / 2);
            return ladder;
        }
    }
    player.isOnLadder = false;
    return null;
}

function checkDoorCollision() {
    for (let door of currentWorld.doors) {
        if (
            player.x + player.width > door.x &&
            player.x < door.x + door.width &&
            player.y + player.height > door.y &&
            player.y < door.y + door.height
        ) {
            return door;
        }
    }
    return null;
}

function jump() {
    if ((isOnGround() || checkPlatformCollision()) && !player.isCrouching && !player.isOnLadder && !player.isDead) {
        player.velocityY = -10.5;
        jumpSound.play().catch(err => console.error('Error reproduciendo salto:', err));
    }
}

function crouch() {
    if (!player.isCrouching && !player.kickActive && !player.isOnLadder && !player.isDead && (isOnGround() || checkPlatformCollision())) {
        player.isCrouching = true;
        player.height = 50;
        player.y += 50;
    }
}

function standUp() {
    if (player.isCrouching && !player.kickActive && !player.isOnLadder && !player.isDead) {
        player.isCrouching = false;
        player.height = 100;
        player.y -= 50;
    }
}

function kick() {
    if (!player.kickActive && !player.isCrouching && !player.isOnLadder && !player.isDead) {
        player.kickActive = true;
        setTimeout(() => {
            player.kickActive = false;
        }, player.kickDuration);
    } else if (player.isCrouching && !player.isOnLadder && !player.isDead) {
        placeBomb();
    }
}

function takeDamage(amount) {
    if (player.isInvincible || player.isDead) return;

    let finalDamage = player.hasVest ? Math.ceil(amount / 1.5) : amount;

    if (player.shieldHealth > 0) {
        player.shieldHealth -= finalDamage;
        player.shieldBlink = true;
        if (player.shieldHealth < 0) {
            player.health += player.shieldHealth;
            player.shieldHealth = 0;
            player.shieldBlink = false;
        }
    } else {
        player.health -= finalDamage;
        player.shieldBlink = false;
    }

    if (player.health <= 0) {
        player.health = 0;
        startDeathAnimation();
        return;
    }

    damageSound.play().catch(err => console.error('Error reproduciendo daño:', err));
    player.isInvincible = true;
    window.blinkActive = true;
    window.blinkEndTime = performance.now() + 1250;
    setTimeout(() => {
        player.isInvincible = false;
        player.shieldBlink = false;
        window.blinkActive = false;
    }, 1250);
}

//Función para iniciar animación de muerte
function startDeathAnimation() {
    player.isDead = true;
    player.deathTimer = 200; // 0.2 segundos total
    player.deathPhase = 'jump';
    player.velocityY = -8; // Mini salto inicial
    lowHealthSoundActive = false;
    
    // Detener música de fondo
    if (typeof mainThemeSound !== 'undefined') {
        mainThemeSound.pause();
        mainThemeSound.currentTime = 0;
    }
    
    // Reproducir sonido de Game Over
    gameOverSound.currentTime = 0;
    gameOverSound.play().catch(err => console.error('Error reproduciendo Game Over:', err));
    
    // NUEVO: Reiniciar bandera para permitir que SFX 3 suene en la pantalla de Game Over
    window.gameOverSfxPlayed = false;
    
    console.log('¡GAME OVER! Iniciando animación de muerte...');
}

// NUEVO: Función para actualizar animación de muerte (reformulada para secuencialidad: salto → toca suelo → encoge y parpadea)
function updateDeathAnimation(deltaTime) {
    if (!player.isDead) return;

    player.deathTimer -= deltaTime;

    if (player.deathTimer <= 0) {
        player.isDead = true; // Mantener muerto hasta pantalla de Game Over
        console.log('Animación de muerte terminada');
        return;
    }

    // Lógica secuencial: Salto hasta tocar suelo, luego encoge y parpadea
    if (player.deathPhase === 'jump') {
        player.velocityY += 0.5; // Gravedad suave
        player.y += player.velocityY;

        // Clamp al suelo y transición a fase de encoger
        if (player.y + player.height > currentWorld.height - currentWorld.groundHeight) {
            player.y = currentWorld.height - currentWorld.groundHeight - player.height;
            player.velocityY = 0;
            player.deathPhase = 'shrink_blink'; // Transición a encoger y parpadear
            player.width = 50;
            player.height = 50;
            player.y = currentWorld.height - currentWorld.groundHeight - player.height; // Ajustar al suelo
            player.x += (player.originalWidth - player.width) / 2; // Centrar horizontalmente
        }
    } else if (player.deathPhase === 'shrink_blink') {
        // Encoge (ya hecho en transición) y parpadea el resto del tiempo
        window.blinkActive = true;
        window.blinkSpeed = 3; // Parpadeo rápido
        player.deathBlinkTimer += deltaTime;
        if (player.deathBlinkTimer > 2) { // Cambiar color cada 50ms (más rápido)
            player.deathBlinkTimer = 0;
            window.blinkIndex = (window.blinkIndex + 1) % window.blinkColors.length;
        }
    }
}

function updateLowHealthSound(deltaTime) {
    const currentHealthPercent = player.health / player.maxHealth;
    
    if (currentHealthPercent <= LOW_HEALTH_THRESHOLD && !player.isDead) {
        if (!lowHealthSoundActive) {
            lowHealthSound.currentTime = 0;
            lowHealthSound.play().catch(err => console.error('Error baja vida:', err));
            lowHealthSoundActive = true;
            lowHealthTimer = 0;
        } else {
            lowHealthTimer += deltaTime;
            if (lowHealthTimer >= LOW_HEALTH_INTERVAL) {
                lowHealthSound.currentTime = 0;
                lowHealthSound.play().catch(err => console.error('Error baja vida:', err));
                lowHealthTimer = 0;
            }
        }
    } else {
        lowHealthSoundActive = false;
        lowHealthTimer = 0;
    }
}

function updatePlayer(timestamp, deltaTime) {
    if (player.isDead) {
        updateDeathAnimation(deltaTime);
        return;
    }
    
    player.velocityX = 0;
    if (keys.left && !player.isCrouching && !player.isOnLadder) {
        player.velocityX = -3;
        player.facing = 'left';
    }
    if (keys.right && !player.isCrouching && !player.isOnLadder) {
        player.velocityX = 3;
        player.facing = 'right';
    }

    let currentLadder = checkLadderCollision();
    if (currentLadder && (keys.up || keys.down) && !player.isCrouching) {
        player.isOnLadder = true;
        player.x = player.ladderX;
        player.velocityY = keys.up ? -5 : (keys.down ? 5 : 0);
        player.y += player.velocityY;
        player.isFalling = false;
    } else if (player.isOnLadder && !keys.up && !keys.down) {
        player.velocityY = 0;
        player.y += player.velocityY;
        player.isFalling = false;
    } else {
        player.y += player.velocityY;
        const onSurface = isOnGround() || checkPlatformCollision();
        if (!onSurface && !player.isOnLadder) {
            if (!player.isFalling) {
                player.isFalling = true;
                player.fallStartY = player.y;
            }
            player.velocityY += 0.3;
        } else if (onSurface) {
            if (player.isFalling) {
                const fallDistance = player.y - player.fallStartY;
                if (fallDistance > FALL_DAMAGE_THRESHOLD) {
                    const fallDamage = Math.floor((fallDistance - FALL_DAMAGE_THRESHOLD) / FALL_DAMAGE_DIVISOR);
                    takeDamage(fallDamage);
                    console.log(`Daño por caída: ${fallDamage} (distancia: ${Math.floor(fallDistance)})`);
                }
                player.isFalling = false;
            }
            player.velocityY = 0;
            player.isOnLadder = false;
        }
    }

    player.x += player.velocityX;
    
    if (player.y + player.height > currentWorld.height - currentWorld.groundHeight) {
        player.y = currentWorld.height - currentWorld.groundHeight - player.height;
        if (player.isFalling) {
            const fallDistance = player.y - player.fallStartY;
            if (fallDistance > FALL_DAMAGE_THRESHOLD) {
                const fallDamage = Math.floor((fallDistance - FALL_DAMAGE_THRESHOLD) / FALL_DAMAGE_DIVISOR);
                takeDamage(fallDamage);
                console.log(`Daño por caída en piso: ${fallDamage} (distancia: ${Math.floor(fallDistance)})`);
            }
            player.isFalling = false;
        }
    }
    
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > currentWorld.width) player.x = currentWorld.width - player.width;

    if (player.dynamiteCooldownTimer > 0) player.dynamiteCooldownTimer--;
    if (player.slingshotCooldownTimer > 0) player.slingshotCooldownTimer--;

    // NUEVO: Llamar a updateLowHealthSound para activar el sonido de baja vida
    updateLowHealthSound(deltaTime);
}
function drawPlayer(ctx) {
    // Usar parpadeo global (window.blinkActive, window.blinkColors)
    let drawColor = player.color;
    if (window.blinkActive && !player.shieldBlink) {
        drawColor = window.blinkColors[window.blinkIndex];
    }
    ctx.fillStyle = drawColor;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    if (player.kickActive) {
        let kickWidth = player.width / 2;
        let kickHeight = player.height;
        let kickX = player.facing === 'right' ? player.x + player.width : player.x - kickWidth;
        ctx.fillStyle = player.kickRect.color;
        ctx.fillRect(kickX, player.y, kickWidth, kickHeight);
    }
}

function setupKeyListeners() {
    window.addEventListener('keydown', (e) => {
        if (player.isDead) return;
        
        if (e.key === 'ArrowLeft') keys.left = true;
        if (e.key === 'ArrowRight') keys.right = true;
        if (e.key === ' ') jump();
        if (e.key === 'ArrowDown') {
            keys.down = true;
            if (isOnGround() || checkPlatformCollision()) {
                crouch();
            }
        }
        if (e.key === 'ArrowUp') {
            keys.up = true;
            const door = checkDoorCollision();
            if (door && (isOnGround() || checkPlatformCollision())) {
                changeScene(door.destination);
            }
        }
        if (e.key === 'x' || e.key === 'X') kick();
        if (e.key === 'z' || e.key === 'Z') {
            if (player.hasDynamite) launchDynamite();
            if (player.hasSlingshot) launchProjectile();
        }
        if (e.key === 'd' || e.key === 'D') takeDamage(5);
    });

    window.addEventListener('keyup', (e) => {
        if (player.isDead) return;
        
        if (e.key === 'ArrowLeft') keys.left = false;
        if (e.key === 'ArrowRight') keys.right = false;
        if (e.key === 'ArrowDown') {
            keys.down = false;
            standUp();
        }
        if (e.key === 'ArrowUp') keys.up = false;
    });
}