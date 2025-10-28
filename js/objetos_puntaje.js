// objetos_puntaje.js - Sistema de objetos de puntaje y cajas fuertes

// SOLO los objetos de puntaje que están dentro de cajas fuertes
const scoreObjects = []; // Vaciamos este array, ya no habrá objetos dispersos

// Sistema de cajas fuertes
const safeBoxes = [
    {
        id: 1,
        x: 450,  // Se ajustará automáticamente
        y: 250,  // Se ajustará automáticamente
        width: 80,
        height: 100,
        color: '#808080',
        isOpen: false,
        containsScore: null
    },
    {
        id: 2,
        x: 1250,
        y: 150,
        width: 80,
        height: 100,
        color: '#808080',
        isOpen: false,
        containsScore: null
    },
    {
        id: 3,
        x: 1850,
        y: 350,
        width: 80,
        height: 100,
        color: '#808080',
        isOpen: false,
        containsScore: null
    },
    {
        id: 4,
        x: 650,
        y: 550,
        width: 80,
        height: 100,
        color: '#808080',
        isOpen: false,
        containsScore: null
    },
    {
        id: 5,
        x: 1650,
        y: 750,
        width: 80,
        height: 100,
        color: '#808080',
        isOpen: false,
        containsScore: null
    }
];

// NUEVO: Cargar sonidos para objetos de puntaje
const scoreSounds = {
    yellow: new Audio('efectos-sonidos/tesoro2-sonido.mp3'),      // #FFFF00 (10-5000)
    gold: new Audio('efectos-sonidos/objeto-sonido.mp3'),         // #FFD700 (250-750)
    orange1: new Audio('efectos-sonidos/objeto-sonido.mp3'),      // #FFA500 (500-1000)
    orange2: new Audio('efectos-sonidos/tesoro1-sonido.mp3'),     // #FF8C00 (750-1250)
    red: new Audio('efectos-sonidos/tesoro1-sonido.mp3')          // #FF4500 (1000-5000)
};

// Función para generar valor aleatorio entre min y max
function getRandomScore(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// FUNCIÓN MODIFICADA: getRandomScoreObjectType con sonidos específicos
function getRandomScoreObjectType() {
    const types = [
        { min: 10, max: 5000, color: '#FFFF00', soundKey: 'yellow' },      // TESORO2
        { min: 250, max: 750, color: '#FFD700', soundKey: 'gold' },        // OBJETO
        { min: 500, max: 1000, color: '#FFA500', soundKey: 'orange1' },    // OBJETO
        { min: 750, max: 1250, color: '#FF8C00', soundKey: 'orange2' },    // TESORO1
        { min: 1000, max: 5000, color: '#FF4500', soundKey: 'red' }        // TESORO1
    ];
    return types[Math.floor(Math.random() * types.length)];
}

// FUNCIÓN MODIFICADA: Reproducir sonido específico según el tipo de objeto
function playScoreSound(soundKey) {
    const sound = scoreSounds[soundKey];
    if (sound) {
        sound.currentTime = 0; // Reiniciar sonido si está reproduciéndose
        sound.play().catch(err => console.error('Error reproduciendo sonido de puntaje:', err));
    }
}

// Función para verificar colisión con objetos de puntaje (solo de cajas fuertes)
function checkScoreObjectCollision() {
    // Verificar objetos de cajas fuertes abiertas
    for (let safeBox of safeBoxes) {
        if (safeBox.isOpen && safeBox.containsScore && !safeBox.containsScore.collected) {
            const reward = safeBox.containsScore;
            
            if (player.x + player.width > reward.x &&
                player.x < reward.x + reward.width &&
                player.y + player.height > reward.y &&
                player.y < reward.y + reward.height) {
                
                // Calcular puntaje aleatorio
                const points = getRandomScore(reward.value.min, reward.value.max);
                window.score += points; // Usar window.score (variable global)
                
                // NUEVO: Reproducir sonido específico según el tipo de objeto
                playScoreSound(reward.soundKey);
                
                console.log(`+${points} puntos de caja fuerte! (${reward.color}) Total: ${window.score}`);
                
                reward.collected = true;
                safeBox.containsScore = null;
            }
        }
    }
}

// Función para verificar si una bomba está tocando una caja fuerte
function isBombTouchingSafeBox(bomb, safeBox) {
    return  bomb.x + bomb.width > safeBox.x &&
            bomb.x < safeBox.x + safeBox.width &&
            bomb.y + bomb.height > safeBox.y &&
            bomb.y < safeBox.y + safeBox.height;
}

// Función para verificar explosiones de BOMBAS en cajas fuertes
function checkSafeBoxExplosions() {
    for (let safeBox of safeBoxes) {
        if (safeBox.isOpen) continue; // Si ya está abierta, ignorar
        
        // Verificar colisión con explosiones de BOMBAS solamente
        for (let bomb of bombs) {
            if (bomb.isExploding) {
                // Primero verificar si la bomba estaba tocando la caja fuerte
                const wasTouching = isBombTouchingSafeBox(bomb, safeBox);
                
                if (wasTouching) {
                    const expX = bomb.x + (bomb.width / 2) - (bomb.explosionSize / 2);
                    const expY = bomb.y + (bomb.height / 2) - (bomb.explosionSize / 2);
                    
                    // Verificar que la explosión alcance la caja fuerte
                    if (safeBox.x + safeBox.width > expX &&
                        safeBox.x < expX + bomb.explosionSize &&
                        safeBox.y + safeBox.height > expY &&
                        safeBox.y < expY + bomb.explosionSize) {
                        
                        openSafeBox(safeBox);
                        break;
                    }
                }
            }
        }
    }
}

// Función para abrir una caja fuerte
function openSafeBox(safeBox) {
    safeBox.isOpen = true;
    
    // Crear un objeto de puntaje aleatorio dentro de la caja
    const scoreType = getRandomScoreObjectType();
    safeBox.containsScore = {
        type: 'safe_box_reward',
        x: safeBox.x + (safeBox.width / 2) - 12.5, // Centrado
        y: safeBox.y + (safeBox.height / 2) - 12.5,
        width: 25,
        height: 25,
        color: scoreType.color,
        value: { min: scoreType.min, max: scoreType.max },
        soundKey: scoreType.soundKey, // NUEVO: Guardar clave del sonido
        collected: false
    };
    
    console.log(`¡Caja fuerte ${safeBox.id} abierta con bomba! Recompensa: ${scoreType.color}`);
}

// Función para verificar colisión con objetos de cajas fuertes abiertas
function checkSafeBoxRewards() {
    for (let safeBox of safeBoxes) {
        if (safeBox.isOpen && safeBox.containsScore && !safeBox.containsScore.collected) {
            const reward = safeBox.containsScore;
            
            if (player.x + player.width > reward.x &&
                player.x < reward.x + reward.width &&
                player.y + player.height > reward.y &&
                player.y < reward.y + reward.height) {
                
                // Calcular puntaje aleatorio
                const points = getRandomScore(reward.value.min, reward.value.max);
                window.score += points; // Usar window.score (variable global)
                
                // NUEVO: Reproducir sonido específico según el tipo de objeto
                playScoreSound(reward.soundKey);
                
                console.log(`+${points} puntos de caja fuerte! (${reward.color}) Total: ${window.score}`);
                
                reward.collected = true;
                safeBox.containsScore = null;
            }
        }
    }
}

// Función para dibujar cajas fuertes (CORREGIDA: objetos solo visibles al abrir)
function drawSafeBoxes(ctx) {
    for (let safeBox of safeBoxes) {
        if (!safeBox.isOpen) {
            // Caja fuerte cerrada - rectángulo gris sólido
            ctx.fillStyle = safeBox.color;
            ctx.fillRect(safeBox.x, safeBox.y, safeBox.width, safeBox.height);
            
            // Borde oscuro para definición
            ctx.strokeStyle = '#404040';
            ctx.lineWidth = 3;
            ctx.strokeRect(safeBox.x, safeBox.y, safeBox.width, safeBox.height);
            
            // Dibujar un símbolo de candado o algo que indique que necesita bomba
            ctx.fillStyle = '#202020';
            ctx.fillRect(safeBox.x + 30, safeBox.y + 40, 20, 30);
        } else {
            // Caja fuerte abierta - solo bordes
            ctx.strokeStyle = '#606060';
            ctx.lineWidth = 3;
            ctx.strokeRect(safeBox.x, safeBox.y, safeBox.width, safeBox.height);
            
            // CORREGIDO: Dibujar el objeto de puntaje SOLO si la caja está abierta y no recolectado
            if (safeBox.containsScore && !safeBox.containsScore.collected && safeBox.isOpen) {
                const reward = safeBox.containsScore;
                ctx.fillStyle = reward.color;
                ctx.fillRect(reward.x, reward.y, reward.width, reward.height);
                
                ctx.strokeStyle = 'white';
                ctx.lineWidth = 2;
                ctx.strokeRect(reward.x, reward.y, reward.width, reward.height);
            }
        }
    }
}

// FUNCIÓN CORREGIDA: Posicionar cajas fuertes SOBRE SUS PLATAFORMAS específicas
function positionSafeBoxesOnPlatforms() {
    // Mapeo EXACTO: cada caja a SU plataforma específica (por posición)
    const platformMappings = [
        { safeIndex: 0, platIndex: 5, centerOffset: 0 },  // Caja 1 -> Plataforma y:300 x:500 (index 5)
        { safeIndex: 1, platIndex: 14, centerOffset: 0 }, // Caja 2 -> Plataforma y:200 x:1100 (index 14)
        { safeIndex: 2, platIndex: 11, centerOffset: 50 }, // Caja 3 -> Plataforma y:300 x:1900 (index 11)
        { safeIndex: 3, platIndex: 3, centerOffset: 50 },  // Caja 4 -> Plataforma y:600 x:200 (index 3)
        { safeIndex: 4, platIndex: 16, centerOffset: -150 } // Caja 5 -> Plataforma y:800 x:1700 (index 16)
    ];
    
    platformMappings.forEach(mapping => {
        const safeBox = safeBoxes[mapping.safeIndex];
        const platform = world.platforms[mapping.platIndex];
        safeBox.x = platform.x + (platform.width / 2) - (safeBox.width / 2) + mapping.centerOffset;
        safeBox.y = platform.y - safeBox.height; // JUSTO encima de la plataforma
    });
    
    console.log("Cajas fuertes posicionadas correctamente sobre plataformas:");
    safeBoxes.forEach((box, i) => console.log(`Caja ${box.id}: x=${Math.floor(box.x)}, y=${Math.floor(box.y)}`));
}

// Inicializar posiciones de cajas fuertes al cargar
positionSafeBoxesOnPlatforms();