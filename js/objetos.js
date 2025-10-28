// Objetos como cajas del mismo tamaño del personaje agachado (50x50)
const objects = [
    {
        type: 'dynamite_box',
        x: 100,
        y: 850,
        width: 50,
        height: 50,
        color: 'orange',
        collected: false,
        respawnTimer: 0,
        respawnTime: 360
    },
    {
        type: 'bomb_box',
        x: 900,
        y: 850,
        width: 50,
        height: 50,
        color: 'blue',
        collected: false,
        respawnTimer: 0,
        respawnTime: 360
    },
    {
        type: 'slingshot_box',
        x: 1650,
        y: 650,
        width: 50,
        height: 50,
        color: 'sandybrown',
        collected: false,
        respawnTimer: 0,
        respawnTime: 360
    },
    {
        type: 'bandage',
        x: 280,
        y: 300,
        width: 50,
        height: 50,
        color: 'white',
        collected: false,
        respawnTimer: 0,
        respawnTime: 360
    },
    {
        type: 'medkit',
        x: 570,
        y: 450,
        width: 50,
        height: 50,
        color: 'lightgreen',
        collected: false,
        respawnTimer: 0,
        respawnTime: 360
    },
    {
        type: 'food',
        x: 1800,
        y: 850,
        width: 50,
        height: 50,
        color: 'yellow',
        collected: false,
        respawnTimer: 0,
        respawnTime: 360
    },
    {
        type: 'vest',
        x: 1300,
        y: 150,
        width: 50,
        height: 50,
        color: 'darkgray',
        collected: false,
        respawnTimer: 0,
        respawnTime: 360
    },
    {
        type: 'shield',
        x: 2000,
        y: 650,
        width: 50,
        height: 50,
        color: 'cyan',
        collected: false,
        respawnTimer: 0,
        respawnTime: 360
    }
];

// Sonidos para recoger objetos
const objectPickupSounds = {
    dynamite_box: new Audio('efectos-sonidos/objeto-sonido.mp3'),
    bomb_box: new Audio('efectos-sonidos/objeto-sonido.mp3'),
    slingshot_box: new Audio('efectos-sonidos/objeto-sonido.mp3'),
    shield: new Audio('efectos-sonidos/objeto-sonido.mp3'),
    vest: new Audio('efectos-sonidos/tesoro2-sonido.mp3'),
    food: new Audio('efectos-sonidos/comida-sonido.mp3'),
    medkit: new Audio('efectos-sonidos/botequin-sonido.mp3'),
    bandage: new Audio('efectos-sonidos/vendas-sonido.mp3')
};

// Sonidos para armas
const weaponSounds = {
    bomb_explosion: new Audio('efectos-sonidos/bomba-sonido.mp3'),      // 1.97s
    dynamite_explosion: new Audio('efectos-sonidos/dinamita-sonido.mp3'), // 1.63s
    slingshot_shot: new Audio('efectos-sonidos/resoltera-sonido.mp3')    // 1.26s
};

// Constantes actualizadas basadas en duración de sonidos (60 FPS)
const FPS = 60;
const bombExplosionTime = Math.round(2.50 * FPS); // 118 frames
const dynamiteExplosionTime = Math.round(1.63 * FPS); // 98 frames
const dynamiteCooldown = dynamiteExplosionTime * 2; // 196 frames (3.27s)
const slingshotCooldown = Math.round(1.26 * FPS); // 76 frames

// Constantes para armas
const dynamites = [];
const dynamiteSize = 15;
const launchVelocity = 8;
const explosionSize = 350;
const explosionDuration = 180; // CORREGIDO: Definido explícitamente
const gravity = 0.3;

const bombs = [];
const bombExplosionSize = explosionSize * 1.5;
const bombExplosionDuration = 180;

const projectiles = [];
const projectileSize = 10;
const projectileVelocity = 15;

function checkObjectCollision() {
    for (let obj of objects) {
        if (obj.collected) continue;
        if (player.x + player.width > obj.x &&
            player.x < obj.x + obj.width &&
            player.y + player.height > obj.y &&
            player.y < obj.y + obj.height) {
            
            const sound = objectPickupSounds[obj.type];
            sound.currentTime = 0;
            sound.play().catch(err => console.error('Error reproduciendo sonido de objeto:', err));
            
            if (obj.type === 'dynamite_box') {
                if (player.hasSlingshot) {
                    player.hasSlingshot = false;
                    player.slingshotCount = 0;
                }
                player.hasDynamite = true;
                player.powerColor = 'orange';
                player.dynamiteCount = 3;
            } else if (obj.type === 'bomb_box') {
                player.bombCount = 1;
            } else if (obj.type === 'slingshot_box') {
                if (player.hasDynamite) {
                    player.hasDynamite = false;
                    player.dynamiteCount = 0;
                }
                player.hasSlingshot = true;
                player.powerColor = 'sandybrown';
                player.slingshotCount = 6;
            } else if (obj.type === 'bandage') {
                player.health = Math.min(player.health + 4, player.maxHealth);
            } else if (obj.type === 'medkit') {
                player.health = Math.min(player.health + 15, player.maxHealth);
            } else if (obj.type === 'food') {
                if (player.foodCount < 10) {
                    player.maxHealth += 2;
                    player.health = Math.min(player.health + 2, player.maxHealth);
                    player.foodCount++;
                    player.foodBlinkEndTime = performance.now() + 1000;
                }
            } else if (obj.type === 'vest') {
                player.hasVest = true;
            } else if (obj.type === 'shield') {
                player.shieldHealth = Math.min(player.shieldHealth + 5, player.maxHealth);
            }
            obj.collected = true;
            obj.respawnTimer = 0;
        }
    }
}

function updateObjects() {
    for (let obj of objects) {
        if (obj.collected) {
            obj.respawnTimer++;
            if (obj.respawnTimer >= obj.respawnTime) {
                obj.collected = false;
                obj.respawnTimer = 0;
            }
        }
    }
}

function launchDynamite() {
    if (!player.hasDynamite || player.dynamiteCount <= 0 || player.dynamiteCooldownTimer > 0) return;

    const dynamite = {
        x: player.x + (player.width / 2) - (dynamiteSize / 2),
        y: player.y + (player.height / 2) - (dynamiteSize / 2),
        width: dynamiteSize,
        height: dynamiteSize,
        color: 'rgba(255, 0, 0, 0.5)',
        velocityX: player.facing === 'right' ? launchVelocity : -launchVelocity,
        velocityY: -5,
        timer: 0,
        explosionTime: dynamiteExplosionTime, // 98 frames (1.63s)
        isExploding: false,
        explosionDuration: explosionDuration, // CORREGIDO: Usa constante definida
        explosionSize: explosionSize,
        onGround: false
    };
    dynamites.push(dynamite);
    player.dynamiteCount--;
    player.dynamiteCooldownTimer = dynamiteCooldown; // 196 frames (3.27s)
}

function launchProjectile() {
    if (!player.hasSlingshot || player.slingshotCount <= 0 || player.slingshotCooldownTimer > 0) return;

    weaponSounds.slingshot_shot.currentTime = 0;
    weaponSounds.slingshot_shot.play().catch(err => console.error('Error resoltera:', err));

    const projectile = {
        x: player.x + (player.width / 2) - (projectileSize / 2),
        y: player.y + (player.height / 2) - (projectileSize / 2),
        width: projectileSize,
        height: projectileSize,
        color: 'white',
        velocityX: player.facing === 'right' ? projectileVelocity : -projectileVelocity
    };
    projectiles.push(projectile);
    player.slingshotCount--;
    player.slingshotCooldownTimer = slingshotCooldown;
}

function placeBomb() {
    if (player.bombCount <= 0 || !player.isCrouching) return;

    const bomb = {
        x: player.x + (player.width / 2) - (50 / 2),
        y: player.y + player.height - 50,
        width: 50,
        height: 50,
        color: 'blue',
        timer: 0,
        explosionTime: bombExplosionTime,
        isExploding: false,
        explosionDuration: bombExplosionDuration,
        explosionSize: bombExplosionSize
    };
    bombs.push(bomb);
    player.bombCount = 0;
}

function updateDynamites() {
    for (let i = dynamites.length - 1; i >= 0; i--) {
        const dyn = dynamites[i];
        
        if (!dyn.isExploding) {
            if (!dyn.onGround) {
                dyn.x += dyn.velocityX;
                dyn.y += dyn.velocityY;
                dyn.velocityY += gravity;
                
                if (dyn.y + dyn.height >= world.height - world.groundHeight) {
                    dyn.y = world.height - world.groundHeight - dyn.height;
                    dyn.onGround = true;
                    dyn.velocityY = 0;
                    dyn.velocityX = 0;
                }
                for (let platform of world.platforms) {
                    if (dyn.x + dyn.width > platform.x && 
                        dyn.x < platform.x + platform.width &&
                        dyn.y + dyn.height <= platform.y + 1 &&
                        dyn.y + dyn.height + dyn.velocityY >= platform.y) {
                        dyn.y = platform.y - dyn.height;
                        dyn.onGround = true;
                        dyn.velocityY = 0;
                        dyn.velocityX = 0;
                        break;
                    }
                }
            }
            dyn.timer++;
            
            if (dyn.timer >= dyn.explosionTime) {
                weaponSounds.dynamite_explosion.currentTime = 0;
                weaponSounds.dynamite_explosion.play().catch(err => console.error('Error dinamita:', err));
                
                dyn.isExploding = true;
                dyn.timer = 0;
            }
        } else {
            dyn.timer++;
            if (dyn.timer >= dyn.explosionDuration) {
                dynamites.splice(i, 1);
                continue;
            }
            
            const expX = dyn.x + (dyn.width / 2) - (dyn.explosionSize / 2);
            const expY = dyn.y + (dyn.height / 2) - (dyn.explosionSize / 2);
            if (!player.isInvincible &&
                player.x + player.width > expX &&
                player.x < expX + dyn.explosionSize &&
                player.y + player.height > expY &&
                player.y < expY + dyn.explosionSize) {
                takeDamage(10);
            }
        }
    }
}

function updateBombs() {
    for (let i = bombs.length - 1; i >= 0; i--) {
        const bomb = bombs[i];
        
        if (!bomb.isExploding) {
            bomb.timer++;
            
            if (bomb.timer >= bombExplosionTime) {
                weaponSounds.bomb_explosion.currentTime = 0;
                weaponSounds.bomb_explosion.play().catch(err => console.error('Error bomba:', err));
                
                bomb.isExploding = true;
                bomb.timer = 0;
            }
        } else {
            bomb.timer++;
            if (bomb.timer >= bombExplosionDuration) {
                bombs.splice(i, 1);
                continue;
            }
            
            const expX = bomb.x + (bomb.width / 2) - (bomb.explosionSize / 2);
            const expY = bomb.y + (bomb.height / 2) - (bomb.explosionSize / 2);
            if (!player.isInvincible &&
                player.x + player.width > expX &&
                player.x < expX + bomb.explosionSize &&
                player.y + player.height > expY &&
                player.y < expY + bomb.explosionSize) {
                takeDamage(20);
            }
        }
    }
}

function updateProjectiles() {
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const proj = projectiles[i];
        proj.x += proj.velocityX;

        if (proj.x < 0 || proj.x > world.width) {
            projectiles.splice(i, 1);
        }
    }
}

function drawObjects(ctx) {
    for (let obj of objects) {
        if (!obj.collected) {
            ctx.fillStyle = obj.color;
            ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
        }
    }
}

function drawDynamites(ctx) {
    for (let dyn of dynamites) {
        if (!dyn.isExploding) {
            ctx.fillStyle = dyn.color;
            ctx.fillRect(dyn.x, dyn.y, dyn.width, dyn.height);
        } else {
            const expX = dyn.x + (dyn.width / 2) - (dyn.explosionSize / 2);
            const expY = dyn.y + (dyn.height / 2) - (dyn.explosionSize / 2);
            ctx.fillStyle = 'rgba(255, 165, 0, 0.7)';
            ctx.fillRect(expX, expY, dyn.explosionSize, dyn.explosionSize);
        }
    }
}

function drawBombs(ctx) {
    for (let bomb of bombs) {
        if (!bomb.isExploding) {
            ctx.fillStyle = bomb.color;
            ctx.fillRect(bomb.x, bomb.y, bomb.width, bomb.height);
        } else {
            const expX = bomb.x + (bomb.width / 2) - (bomb.explosionSize / 2);
            const expY = bomb.y + (bomb.height / 2) - (bomb.explosionSize / 2);
            ctx.fillStyle = 'rgba(255, 165, 0, 0.7)';
            ctx.fillRect(expX, expY, bomb.explosionSize, bomb.explosionSize);
        }
    }
}

function drawProjectiles(ctx) {
    for (let proj of projectiles) {
        ctx.fillStyle = proj.color;
        ctx.fillRect(proj.x, proj.y, proj.width, proj.height);
    }
}