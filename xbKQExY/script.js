document.addEventListener('DOMContentLoaded', () => {
    // GSAP and Three.js Plugins Registration
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

    // Custom Cursor Functionality
    const initCustomCursor = () => {
        const cursor = document.querySelector('.custom-cursor');
        
        // Cursor Movement
        document.addEventListener('mousemove', (e) => {
            gsap.to(cursor, {
                x: e.clientX - 10,
                y: e.clientY - 10,
                duration: 0.3,
                ease: 'power2.out'
            });
        });

        // Hover Effects for Interactive Elements
        const hoverables = document.querySelectorAll('a, button, .service-card');
        hoverables.forEach(el => {
            el.addEventListener('mouseenter', () => {
                gsap.to(cursor, {
                    scale: 3,
                    backgroundColor: 'rgba(0, 240, 255, 0.5)',
                    duration: 0.3
                });
            });

            el.addEventListener('mouseleave', () => {
                gsap.to(cursor, {
                    scale: 1,
                    backgroundColor: 'var(--neon-blue)',
                    duration: 0.3
                });
            });
        });
    };

    // 3D Background Initialization
    const init3DBackground = () => {
        const canvas = document.getElementById('background-canvas');
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
        renderer.setSize(window.innerWidth, window.innerHeight);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 5;

        // Particle System
        const particlesGeometry = new THREE.BufferGeometry();
        const particlesCount = 5000;
        const posArray = new Float32Array(particlesCount * 3);

        for (let i = 0; i < particlesCount * 3; i++) {
            posArray[i] = (Math.random() - 0.5) * 20;
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        const particlesMaterial = new THREE.PointsMaterial({ 
            size: 0.005, 
            color: 0x00f0ff,
            opacity: 0.5,
            transparent: true
        });

        const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
        scene.add(particlesMesh);

        // Animation Loop
        function animate() {
            requestAnimationFrame(animate);
            
            particlesMesh.rotation.y += 0.001;
            particlesMesh.rotation.x += 0.0005;

            renderer.render(scene, camera);
        }

        animate();

        // Responsive Handling
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
    };

    // Page Animations and Interactions
    const initPageAnimations = () => {
        // Hide Loading Screen
        const loadingScreen = document.getElementById('loading-screen');
        gsap.to(loadingScreen, {
            opacity: 0,
            duration: 1,
            onComplete: () => loadingScreen.style.display = 'none'
        });

        // Hero Section Animations
        gsap.fromTo('.hero-title', 
            { opacity: 0, y: 50 }, 
            { 
                opacity: 1, 
                y: 0, 
                duration: 1, 
                ease: 'power3.out' 
            }
        );

        gsap.fromTo('.hero-subtitle', 
            { opacity: 0, y: 50 }, 
            { 
                opacity: 1, 
                y: 0, 
                duration: 1, 
                delay: 0.3, 
                ease: 'power3.out' 
            }
        );

        // Services Section Reveal
        gsap.fromTo('.services-title', 
            { opacity: 0, scale: 0.8 }, 
            {
                scrollTrigger: {
                    trigger: '#services',
                    start: 'top 70%'
                },
                opacity: 1,
                scale: 1,
                duration: 1,
                ease: 'back.out(1.7)'
            }
        );

        // Service Cards Stagger Animation
        gsap.fromTo('.service-card', 
            { opacity: 0, y: 50 }, 
            {
                scrollTrigger: {
                    trigger: '.services-grid',
                    start: 'top 70%'
                },
                opacity: 1,
                y: 0,
                stagger: 0.2,
                duration: 0.8,
                ease: 'power2.out'
            }
        );

        // Enhanced Service Card Hover Effects
        const serviceCards = document.querySelectorAll('.service-card');
        serviceCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                gsap.to(card, {
                    scale: 1.05,
                    boxShadow: '0 20px 45px rgba(0, 240, 255, 0.4)',
                    duration: 0.3
                });
            });

            card.addEventListener('mouseleave', () => {
                gsap.to(card, {
                    scale: 1,
                    boxShadow: '0 15px 35px rgba(0, 240, 255, 0.2)',
                    duration: 0.3
                });
            });
        });

        // Smooth Scrolling for Navigation
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                gsap.to(window, {
                    duration: 1, 
                    scrollTo: this.getAttribute('href'),
                    ease: 'power2.inOut'
                });
            });
        });

        // Form Submission
        const contactForm = document.getElementById('contactForm');
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            gsap.to(contactForm, {
                scale: 0.9,
                opacity: 0.5,
                duration: 0.3,
                onComplete: () => {
                    contactForm.reset();
                    gsap.to(contactForm, {
                        scale: 1,
                        opacity: 1,
                        duration: 0.3
                    });
                    alert('Mensagem enviada com sucesso!');
                }
            });
        });
    };

    // Initialize All Functionalities
    const init = () => {
        initCustomCursor();
        init3DBackground();
        initPageAnimations();
    };

    init();
});