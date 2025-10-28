// casa1.js
const casa1 = {
    width: 2400,  // Mismo tamaño que mundo_principal
    height: 1200, // Mismo tamaño que mundo_principal
    groundHeight: 50, // Igual que mundo_principal
    groundColor: '#00ff00', // Verde igual que mundo_principal
    skyColor: 'black', // Igual que mundo_principal
    platforms: [
        // Plataformas en posiciones diferentes a mundo_principal
        {x: 100, y: 1000, width: 300, height: 20}, // Plataforma inicial más ancha
        {x: 500, y: 700, width: 400, height: 20}, // Plataforma a media altura
        {x: 1000, y: 900, width: 250, height: 20}, // Plataforma alta
        {x: 1200, y: 500, width: 350, height: 20}, // Plataforma central
        {x: 1700, y: 800, width: 300, height: 20}, // Plataforma a la derecha
        {x: 2000, y: 600, width: 200, height: 20}, // Plataforma elevada
        {x: 150, y: 400, width: 200, height: 20}, // Plataforma baja
        {x: 800, y: 300, width: 250, height: 20}, // Plataforma alta
        {x: 1900, y: 200, width: 400, height: 20} // Plataforma en esquina
    ],
    ladders: [
        // Escaleras en posiciones diferentes a mundo_principal
        {x: 250, y: 700, width: 50, height: 300, color: '#b5e61dff'}, // Conecta suelo con plataforma
        {x: 1100, y: 500, width: 50, height: 400, color: '#b5e61dff'}, // Conecta plataformas centrales
        {x: 1800, y: 600, width: 50, height: 200, color: '#b5e61dff'}, // Conecta plataforma derecha
        {x: 700, y: 300, width: 50, height: 400, color: '#b5e61dff'} // Conecta plataforma alta
    ],
    doors: [
        // Puertas en posiciones diferentes
        {x: 300, y: 1050, width: 50, height: 100, color: 'brown', destination: 'mundo_principal'}, // Cerca del inicio
        {x: 1150, y: 850, width: 50, height: 100, color: 'brown', destination: 'mundo_principal'}, // Sobre plataforma
        {x: 2200, y: 1050, width: 50, height: 100, color: 'brown', destination: 'mundo_principal'} // Al final del mapa
    ],
    safeBoxes: [
        
    ]
};

function drawCasa1(ctx) {
    // Mismo fondo degradado que mundo_principal
    ctx.fillStyle = '#0072bc'; // De x=0 a x=799
    ctx.fillRect(0, 0, 800, casa1.height);
    ctx.fillStyle = '#0068ab'; // De x=800 a x=1599
    ctx.fillRect(800, 0, 800, casa1.height);
    ctx.fillStyle = '#0072bc'; // De x=1600 a x=2399
    ctx.fillRect(1600, 0, 800, casa1.height);
    
    // Piso verde igual que mundo_principal
    ctx.fillStyle = casa1.groundColor;
    ctx.fillRect(0, casa1.height - casa1.groundHeight, casa1.width, casa1.groundHeight);
    
    // Dibujar plataformas
    for (let platform of casa1.platforms) {
        ctx.fillStyle = casa1.groundColor;
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    }
    
    // Dibujar escaleras
    for (let ladder of casa1.ladders) {
        ctx.fillStyle = ladder.color;
        ctx.fillRect(ladder.x, ladder.y, ladder.width, ladder.height);
    }
    
    // Dibujar puertas
    for (let door of casa1.doors) {
        ctx.fillStyle = door.color;
        ctx.fillRect(door.x, door.y, door.width, door.height);
        // Borde negro para mejor visibilidad
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.strokeRect(door.x, door.y, door.width, door.height);
    }
    
    // Dibujar cajas fuertes
    for (let safeBox of casa1.safeBoxes) {
        ctx.fillStyle = safeBox.color;
        ctx.fillRect(safeBox.x, safeBox.y, safeBox.width, safeBox.height);
        // Borde negro para mejor visibilidad
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.strokeRect(safeBox.x, safeBox.y, safeBox.width, safeBox.height);
    }
}