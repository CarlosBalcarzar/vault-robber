const world = {
    width: 2400,
    height: 1200,
    groundHeight: 50, // Piso de 50px (1150-1200)
    groundColor: '#00ff00',
    skyColor: 'black',
    platforms: [
        {x: 100, y: 900, width: 100, height: 20},   // Plataforma 1 (100px)
        {x: 0, y: 600, width: 600, height: 20},     // Plataforma 4 (600px)
        {x: 280, y: 350, width: 100, height: 20},   // Plataforma 1 (100px)
        {x: 0, y: 150, width: 600, height: 20},     // Plataforma 4 (600px)
        {x: 260, y: 800, width: 200, height: 20},   // Plataforma 2 (200px)
        {x: 600, y: 50, width: 200, height: 20},    // Plataforma 2 (200px)
        {x: 570, y: 350, width: 200, height: 20},   // Plataforma 2 (200px)
        {x: 570, y: 500, width: 400, height: 20},   // Plataforma 3 (400px)
        {x: 850, y: 700, width: 100, height: 20},   // Plataforma 1 (100px)
        {x: 900, y: 900, width: 200, height: 20},   // Plataforma 2 (200px)
        {x: 900, y: 200, width: 200, height: 20},   // Plataforma 2 (200px)
        {x: 1120, y: 450, width: 600, height: 20},  // Plataforma 4 (600px)
        {x: 1100, y: 700, width: 400, height: 20},  // Plataforma 3 (400px)
        {x: 1300, y: 200, width: 200, height: 20},  // Plataforma 2 (200px)
        {x: 1400, y: 1000, width: 400, height: 20}, // Plataforma 3 (400px)
        {x: 1650, y: 700, width: 100, height: 20},  // Plataforma 1 (100px)
        {x: 1600, y: 150, width: 100, height: 20},  // Plataforma 1 (100px)
        {x: 1800, y: 130, width: 100, height: 20},  // Plataforma 1 (100px)
        {x: 1750, y: 500, width: 200, height: 20},  // Plataforma 2 (200px)
        {x: 2000, y: 200, width: 400, height: 20},  // Plataforma 3 (400px)
        {x: 2080, y: 480, width: 100, height: 20},  // Plataforma 1 (100px)
        {x: 2300, y: 450, width: 100, height: 20},  // Plataforma 1 (100px)
        {x: 2000, y: 700, width: 400, height: 20},  // Plataforma 3 (400px)
        {x: 1800, y: 900, width: 600, height: 20}   // Plataforma 4 (600px)
    ],
    ladders: [ // Escaleras sugeridas automáticamente (ajusta si quieres manuales)
        {x: 100, y: 600, width: 50, height: 300, color: '#b5e61dff'},  // Izquierda (0-300)
        {x: 1050, y: 900, width: 50, height: 250, color: '#b5e61dff'},   // Centro-izq (570-700)
        {x: 900, y: 700, width: 50, height: 200, color: '#b5e61dff'},  // 900s
        {x: 2130, y: 480, width: 50, height: 220, color: '#b5e61dff'}, // 1300s
        {x: 1300, y: 200, width: 50, height: 250, color: '#b5e61dff'}, // 1600s
        {x: 280, y: 150, width: 50, height: 200, color: '#b5e61dff'}, // 1800s
    ],
    doors: [
        {x: 400, y: 1050, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 350, y: 700, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 0, y: 500, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 0, y: 50, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 700, y: 250, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 900, y: 100, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 850, y: 600, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 1200, y: 600, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 1200, y: 1050, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 1400, y: 100, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 1400, y: 350, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 1400, y: 900, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 1650, y: 350, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 1650, y: 600, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 2000, y: 1050, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 2300, y: 350, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 2300, y: 100, width: 50, height: 100, color: 'brown',destination: 'casa1'},
        {x: 2300, y: 800, width: 50, height: 100, color: 'brown',destination: 'casa1'}
    ]
};

function drawWorld(ctx) {
    // Fondo dividido en tres secciones
    ctx.fillStyle = '#0072bc'; // De x=0 a x=799
    ctx.fillRect(0, 0, 800, world.height);
    ctx.fillStyle = '#0068ab'; // De x=800 a x=1599
    ctx.fillRect(800, 0, 800, world.height);
    ctx.fillStyle = '#0072bc'; // De x=1600 a x=2399
    ctx.fillRect(1600, 0, 800, world.height);
    
    // Piso verde
    ctx.fillStyle = world.groundColor;
    ctx.fillRect(0, world.height - world.groundHeight, world.width, world.groundHeight);
    
    // Dibujar plataformas
    for (let platform of world.platforms) {
        ctx.fillStyle = world.groundColor;
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    }
    
    // Dibujar escaleras
    for (let ladder of world.ladders) {
        ctx.fillStyle = ladder.color;
        ctx.fillRect(ladder.x, ladder.y, ladder.width, ladder.height);
    }
    // Dibujar puertas
    for (let door of world.doors) {
        ctx.fillStyle = door.color;
        ctx.fillRect(door.x, door.y, door.width, door.height);
        
        // Opcional: Borde negro para mejor visibilidad
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.strokeRect(door.x, door.y, door.width, door.height);
    }
}