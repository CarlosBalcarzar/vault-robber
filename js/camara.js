// Cámara como ventana que sigue al jugador, solo muestra lo que está dentro
const camera = {
    x: 0,
    y: 0,
    width: 1200, // Ancho más amplio (ajustado de 800 a 1200)
    height: 600 // Alto de la vista visible
};

function updateCamera() {
    // Centrar cámara en el jugador
    camera.x = player.x + (player.width / 2) - (camera.width / 2);
    camera.y = player.y + (player.height / 2) - (camera.height / 2);
    
    console.log('Cámara antes de clamp: x=', camera.x, 'y=', camera.y); // DEPURACIÓN
    
    // Clamp para no salir del mundo
    if (camera.x < 0) camera.x = 0;
    if (camera.x + camera.width > currentWorld.width) camera.x = currentWorld.width - camera.width;
    if (camera.y < 0) camera.y = 0;
    if (camera.y + camera.height > currentWorld.height) camera.y = currentWorld.height - camera.height;
    
    console.log('Cámara después de clamp (mundo:', currentWorld.width, 'x', currentWorld.height, '): x=', camera.x, 'y=', camera.y); // DEPURACIÓN
}