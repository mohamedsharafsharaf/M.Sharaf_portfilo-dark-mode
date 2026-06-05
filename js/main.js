/**
 * Mohamed Sharaf — Portfolio JavaScript
 * Premium interactions: Dark Neural network canvas, scroll animations,
 * parallax floating orbs, mobile menu, and typing effect
 */

document.addEventListener('DOMContentLoaded', () => {

    // ============================================
    // 1. DARK NEURAL NETWORK / CIRCUIT CANVAS
    // ============================================
    const canvas = document.getElementById('neural-canvas');
    const ctx = canvas.getContext('2d');
    let nodes = [];
    let mouseX = -1000;
    let mouseY = -1000;
    let animFrameId;

    // Dark theme neon colors
    const CANVAS_CONFIG = {
        nodeCount: 100,
        maxDistance: 150,
        nodeMinRadius: 1,
        nodeMaxRadius: 2.5,
        nodeSpeed: 0.2,
        mouseInfluenceRadius: 250,
        colors: [
            'rgba(0, 240, 255, 0.8)',   // Cyan
            'rgba(138, 43, 226, 0.6)',  // Purple
            'rgba(0, 102, 255, 0.7)',   // Blue
            'rgba(255, 255, 255, 0.3)', // Subtle white
        ],
    };

    class Node {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * CANVAS_CONFIG.nodeSpeed;
            this.vy = (Math.random() - 0.5) * CANVAS_CONFIG.nodeSpeed;
            this.radius = CANVAS_CONFIG.nodeMinRadius + Math.random() * (CANVAS_CONFIG.nodeMaxRadius - CANVAS_CONFIG.nodeMinRadius);
            this.color = CANVAS_CONFIG.colors[Math.floor(Math.random() * CANVAS_CONFIG.colors.length)];
            this.baseRadius = this.radius;
            this.phase = Math.random() * Math.PI * 2;
        }

        update() {
            // Sine wave drift
            this.phase += 0.005;
            this.x += this.vx + Math.sin(this.phase) * 0.1;
            this.y += this.vy + Math.cos(this.phase * 0.8) * 0.1;

            // Mouse interaction — repulsion and glow
            const dx = mouseX - this.x;
            const dy = mouseY - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < CANVAS_CONFIG.mouseInfluenceRadius && dist > 0) {
                const force = (CANVAS_CONFIG.mouseInfluenceRadius - dist) / CANVAS_CONFIG.mouseInfluenceRadius * 0.015;
                this.vx -= dx * force; // Repel slightly
                this.vy -= dy * force;
                this.radius = this.baseRadius * (1 + (1 - dist / CANVAS_CONFIG.mouseInfluenceRadius) * 1.5);
            } else {
                this.radius += (this.baseRadius - this.radius) * 0.05;
            }

            // Damping
            this.vx *= 0.99;
            this.vy *= 0.99;

            // Boundary wrap
            if (this.x < -50) this.x = canvas.width + 50;
            if (this.x > canvas.width + 50) this.x = -50;
            if (this.y < -50) this.y = canvas.height + 50;
            if (this.y > canvas.height + 50) this.y = -50;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
            
            // Add subtle glow
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
        }
    }

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    function initNodes() {
        nodes = [];
        const area = canvas.width * canvas.height;
        const count = Math.min(CANVAS_CONFIG.nodeCount, Math.floor(area / 10000));
        for (let i = 0; i < count; i++) {
            nodes.push(new Node());
        }
    }

    function drawConnections() {
        ctx.shadowBlur = 0; // Disable shadow for lines to improve performance
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x;
                const dy = nodes[i].y - nodes[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < CANVAS_CONFIG.maxDistance) {
                    const alpha = (1 - dist / CANVAS_CONFIG.maxDistance) * 0.2;
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[j].x, nodes[j].y);
                    ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
    }

    function animateCanvas() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawConnections();
        nodes.forEach(node => {
            node.update();
            node.draw();
        });
        animFrameId = requestAnimationFrame(animateCanvas);
    }

    let mouseThrottle = false;
    document.addEventListener('mousemove', (e) => {
        if (mouseThrottle) return;
        mouseThrottle = true;
        requestAnimationFrame(() => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            mouseThrottle = false;
        });
    });

    document.addEventListener('mouseleave', () => {
        mouseX = -1000;
        mouseY = -1000;
    });

    resizeCanvas();
    initNodes();
    animateCanvas();

    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            resizeCanvas();
            initNodes();
        }, 250);
    });

    // ============================================
    // 2. SCROLL-DRIVEN REVEAL ANIMATIONS
    // ============================================
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ============================================
    // 3. NAVBAR & SMOOTH SCROLLING
    // ============================================
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-links a:not(.nav-cta)');
    const sections = document.querySelectorAll('section[id]');

    function updateNavbar() {
        const scrollY = window.scrollY;
        
        if (scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        let currentSection = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 150;
            const sectionHeight = section.offsetHeight;
            if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + currentSection) {
                link.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', updateNavbar, { passive: true });
    updateNavbar();

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                // Close mobile menu if open
                if (hamburger.classList.contains('active')) {
                    toggleMobileMenu();
                }
            }
        });
    });

    // ============================================
    // 4. MOBILE HAMBURGER MENU
    // ============================================
    const hamburger = document.getElementById('hamburger');
    const navLinksContainer = document.getElementById('navLinks');

    function toggleMobileMenu() {
        hamburger.classList.toggle('active');
        // Simple toggle for display or class, assuming CSS handles `.nav-links.active`
        // In the dark theme, we might just use flex-direction column on active.
        if (navLinksContainer.style.display === 'flex') {
            navLinksContainer.style.display = 'none';
        } else {
            navLinksContainer.style.display = 'flex';
            navLinksContainer.style.flexDirection = 'column';
            navLinksContainer.style.position = 'absolute';
            navLinksContainer.style.top = '80px';
            navLinksContainer.style.left = '5%';
            navLinksContainer.style.width = '90%';
            navLinksContainer.style.background = 'var(--bg-surface)';
            navLinksContainer.style.padding = '2rem';
        }
    }

    hamburger.addEventListener('click', toggleMobileMenu);

    // ============================================
    // 5. PARALLAX FLOATING SHAPES
    // ============================================
    const floatingShapes = document.querySelectorAll('.floating-shape');

    function updateParallax() {
        const scrollY = window.scrollY;
        floatingShapes.forEach((shape, index) => {
            const speed = 0.03 + index * 0.015;
            const yOffset = scrollY * speed;
            shape.style.transform = `translateY(${yOffset}px)`;
        });
    }

    window.addEventListener('scroll', updateParallax, { passive: true });

    // ============================================
    // 6. TERMINAL TYPING EFFECT (Hero Greeting)
    // ============================================
    const greetingEl = document.querySelector('.hero-greeting');
    if (greetingEl) {
        const fullText = greetingEl.textContent;
        greetingEl.textContent = '> ';
        greetingEl.style.borderRight = '2px solid var(--accent-cyan)';
        
        let charIndex = 2; // skip "> "
        
        function typeCharacter() {
            if (charIndex < fullText.length) {
                greetingEl.textContent += fullText.charAt(charIndex);
                charIndex++;
                setTimeout(typeCharacter, Math.random() * 50 + 30);
            } else {
                // Blink cursor
                setInterval(() => {
                    greetingEl.style.borderRightColor = 
                        greetingEl.style.borderRightColor === 'transparent' 
                        ? 'var(--accent-cyan)' : 'transparent';
                }, 500);
            }
        }
        
        setTimeout(typeCharacter, 1000);
    }
});
