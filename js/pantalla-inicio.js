// pantalla-inicio.js - MODIFICADO: Sonido principal + logo más arriba
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameStarted = false;
let introActive = false;
let introTimer = 0;
let introDuration = 100; // ~1.66s a 60fps (100 frames)
let blinkTimer = 0;
let showPressEnter = true;
const blinkSpeed = 10; // Velocidad rápida de parpadeo durante la intro
let startScreenRafId = null; // ID del requestAnimationFrame para cancelarlo

// Cargar audio de intro
const introSound = new Audio('efectos-sonidos/8 - Ending Theme.mp3');
introSound.volume = 0.7;

// Cargar audio del mapa principal (nuevo)
const mainThemeSound = new Audio('efectos-sonidos/1 - Good Enough Main Theme.mp3');
mainThemeSound.volume = 0.7;
mainThemeSound.loop = true; // Bucle infinito para el juego

// Crear elemento de imagen para el logo
const logoImg = new Image();
logoImg.src = 'efectos-sonidos/VAULT ROBBER.png'; // Asegúrate de que la imagen esté en la ruta correcta

function drawStartScreen() {
    if (!gameStarted) {
        // Fondo negro
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Dibujar logo (MODIFICADO: más arriba)
        const logoWidth = 400;
        const logoHeight = logoImg.complete ? logoWidth * (logoImg.height / logoImg.width) : 100; // Fallback si no carga
        const logoX = (canvas.width - logoWidth) / 2;
        const logoY = canvas.height / 2 - 300; // MODIFICADO: Subido más arriba (-200 en lugar de -100)
        if (logoImg.complete) {
            ctx.drawImage(logoImg, logoX, logoY, logoWidth, logoHeight);
        } else {
            // Fallback: Texto temporal
            ctx.fillStyle = 'white';
            ctx.font = '40px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('VAULT ROBBER', canvas.width / 2, canvas.height / 2 - 50);
        }

        // Texto "Press Enter to Play" (solo si no está en intro)
        if (!introActive && showPressEnter) {
            ctx.fillStyle = 'gray';
            ctx.font = '20px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('Press Enter to Play', canvas.width / 2, canvas.height / 2 + 50);
        }

        // Parpadeo de "Press Enter to Play" antes de la intro
        if (!introActive) {
            blinkTimer++;
            if (blinkTimer >= blinkSpeed) {
                showPressEnter = !showPressEnter;
                blinkTimer = 0;
            }
        }

        // Animación de intro después de presionar Enter
        if (introActive) {
            ctx.fillStyle = introTimer % 2 ? 'white' : 'gray'; // Parpadeo rápido
            ctx.font = '20px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('Press Enter to Play', canvas.width / 2, canvas.height / 2 + 50);

            introTimer++;
            if (introTimer >= introDuration) {
                introActive = false;
                gameStarted = true; // Activar el juego
                
                // MODIFICADO: Detener intro y reproducir tema principal
                introSound.pause();
                introSound.currentTime = 0;
                mainThemeSound.play().catch(err => console.error('Error reproduciendo tema principal:', err));
                
                // Reiniciar controladores de teclas y detener el bucle
                if (typeof setupKeyListeners === 'function') {
                    setupKeyListeners(); // Reactivar controles
                }
                if (typeof gameLoop === 'function') {
                    gameLoop(); // Iniciar el juego
                }
                if (startScreenRafId) {
                    cancelAnimationFrame(startScreenRafId); // Detener el bucle de la pantalla de inicio
                }
                return; // Salir para evitar más ejecuciones
            }
        }

        // Programar el próximo frame solo si no ha terminado
        if (!gameStarted) {
            startScreenRafId = requestAnimationFrame(drawStartScreen);
        }
    }
}

function startGame() {
    if (!introActive) {
        introActive = true;
        introTimer = 0;
        introSound.play().catch(err => console.error('Error reproduciendo audio:', err));
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !gameStarted) {
        startGame();
    }
});

// Iniciar la pantalla de inicio sin esperar la imagen
drawStartScreen();