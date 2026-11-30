// Loader
window.addEventListener('load', () => {
    setTimeout(() => {
        document.querySelector('.loader').classList.add('hidden');
    }, 1500);
});

// Custom Cursor
const cursor = document.querySelector('.cursor');
const links = document.querySelectorAll('a, button');

document.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
});

links.forEach(link => {
    link.addEventListener('mouseenter', () => cursor.classList.add('hover'));
    link.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
});

// THREE.JS Background em todo o site
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
const renderer = new THREE.WebGLRenderer({
    canvas: document.querySelector('#bg-canvas'),
    alpha: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
camera.position.z = 5;

// Criar partículas
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 5000;
const posArray = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 10;
}

particlesGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(posArray, 3)
);

const particlesMaterial = new THREE.PointsMaterial({
    size: 0.005,
    color: 0x64ffda,
    transparent: true,
    opacity: 0.8
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// Mouse movement effect
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', (event) => {
    mouseX = event.clientX / window.innerWidth - 0.5;
    mouseY = event.clientY / window.innerHeight - 0.5;
});

// Animação do THREE.JS
function animate() {
    requestAnimationFrame(animate);
    // Rotação das partículas
    particlesMesh.rotation.y += 0.001;
    // Segue o mouse
    particlesMesh.rotation.x += mouseY * 0.001;
    particlesMesh.rotation.y += mouseX * 0.001;
    renderer.render(scene, camera);
}
animate();

// Typewriter Effect
const texts = [
    'Gestão',
    'Marketing',
    'Sistemas',
    'Design',
    'Desenvolvimento'
];
let textIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typingDelay = 100;

function typeWriter() {
    const currentText = texts[textIndex];
    const typedTextElement = document.getElementById('typed-text');
    
    if (isDeleting) {
        typedTextElement.textContent = currentText.substring(0, charIndex - 1);
        charIndex--;
    } else {
        typedTextElement.textContent = currentText.substring(0, charIndex + 1);
        charIndex++;
    }
    
    if (!isDeleting && charIndex === currentText.length) {
        // Pausa antes de deletar
        isDeleting = true;
        typingDelay = 2000;
    } else if (isDeleting && charIndex === 0) {
        // Próximo texto
        isDeleting = false;
        textIndex = (textIndex + 1) % texts.length;
        typingDelay = 500;
    } else {
        typingDelay = isDeleting ? 50 : 100;
    }
    setTimeout(typeWriter, typingDelay);
}
setTimeout(typeWriter, 1000);

// Scroll Reveal usando Intersection Observer
const observerOptions = {
    threshold: 0.25
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            // Adiciona a classe que revela a seção
            entry.target.classList.add('visible');
            
            // Animação das skill bars se estiver na seção de habilidades
            if (entry.target.closest('#habilidades')) {
                const bars = entry.target.querySelectorAll('.progress');
                bars.forEach(bar => {
                    const value = bar.getAttribute('data-value');
                    bar.style.width = `${value}%`;
                });
            }
            
            // Animação dos counters se estiver na seção "sobre"
            if (entry.target.closest('#sobre')) {
                const counters = entry.target.querySelectorAll('.stat-number');
                counters.forEach(counter => {
                    const target = counter.closest('.stat-item').getAttribute('data-value');
                    let count = 0;
                    const updateCounter = () => {
                        const increment = target / 50;
                        if (count < target) {
                            count += increment;
                            counter.textContent = Math.ceil(count);
                            setTimeout(updateCounter, 20);
                        } else {
                            counter.textContent = target;
                        }
                    };
                    updateCounter();
                });
            }
        }
    });
}, observerOptions);

document.querySelectorAll('.section-content').forEach(section => {
    observer.observe(section);
});

// Form handling (exemplo simples)
const form = document.getElementById('contact-form');
if (form) {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        // Aqui você pode adicionar a lógica de envio do formulário (Fetch API, EmailJS, etc.)
        alert('Mensagem enviada com sucesso!');
        form.reset();
    });
}

// Ajuste do render e câmera ao redimensionar a janela
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
