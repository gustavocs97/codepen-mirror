// Verifique se o navegador suporta WebGL
if (WEBGL.isWebGLAvailable()) {
    // Inicialize a cena, câmera e renderizador
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('houseCanvas'), antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);

    // Adicione uma luz ambiente
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Adicione uma luz direcional
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 7.5);
    scene.add(directionalLight);

    // Carregue o modelo 3D da casa
    const loader = new THREE.GLTFLoader();
    loader.load('path/to/house_model.glb', function (gltf) {
        const house = gltf.scene;
        scene.add(house);

        // Posicione a casa e a câmera
        house.position.set(0, -1, 0);
        camera.position.set(0, 1, 5);

        // Função de animação
        function animate() {
            requestAnimationFrame(animate);

            // Rotacione a casa lentamente
            house.rotation.y += 0.01;

            renderer.render(scene, camera);
        }

        animate();
    }, undefined, function (error) {
        console.error(error);
    });

    // Ajuste o tamanho do renderizador ao redimensionar a janela
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
} else {
    // Exiba uma mensagem de erro se o WebGL não estiver disponível
    const warning = WEBGL.getWebGLErrorMessage();
    document.getElementById('animation').appendChild(warning);
}
