/**
 * ANKITPALANCHOKE PORTFOLIO - JAVASCRIPT
 * =========================================
 * Inspired by:
 * - whyson.com (centered layout, image physics)
 * - landonorris.com (text scramble, curved lines, mouse parallax)
 * 
 * Libraries used:
 * - GSAP (animations, ScrollTrigger)
 * - Matter.js (physics for floating photos)
 */

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
    // Register GSAP plugins
    gsap.registerPlugin(ScrollTrigger);

    // Initialize loader first
    initLoader(() => {
        // After loader completes, initialize everything else
        initParticles();
        initNameAnimation();
        initPhysicsPhotos();
        initMenu();
        initScrollIndicator();
        initVideoFrames();
        initPageTransitions();
        initCustomCursor();
        initSectionVisibility();
    });
});

// ============================================================================
// TEXT SCRAMBLE ANIMATION
// Similar to landonorris.com - characters cycle through random chars
// ============================================================================

class TextScrambler {
    constructor(element) {
        this.element = element;
        this.originalText = element.getAttribute('data-english') || element.textContent;
        this.nepaliText = element.getAttribute('data-nepali') || this.originalText;
        this.chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*';
        this.nepaliChars = 'अआइईउऊऋएऐओऔकखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह';
        this.isAnimating = false;
        this.isNepali = false;
        this.frameRequest = null;
        this.queue = [];
        this.frame = 0;
    }

    scramble(targetText, useNepaliChars = false) {
        return new Promise((resolve) => {
            if (this.isAnimating) return;
            this.isAnimating = true;

            const currentText = this.element.textContent;
            const length = Math.max(currentText.length, targetText.length);

            this.queue = [];

            for (let i = 0; i < length; i++) {
                const from = currentText[i] || '';
                const to = targetText[i] || '';
                const start = Math.floor(Math.random() * 20);
                const end = start + Math.floor(Math.random() * 20);
                this.queue.push({ from, to, start, end, char: '' });
            }

            cancelAnimationFrame(this.frameRequest);
            this.frame = 0;

            const update = () => {
                let output = '';
                let complete = 0;

                for (let i = 0; i < this.queue.length; i++) {
                    let { from, to, start, end, char } = this.queue[i];

                    if (this.frame >= end) {
                        complete++;
                        output += to;
                    } else if (this.frame >= start) {
                        if (!char || Math.random() < 0.28) {
                            const charSet = useNepaliChars ? this.nepaliChars : this.chars;
                            char = charSet[Math.floor(Math.random() * charSet.length)];
                            this.queue[i].char = char;
                        }
                        output += `<span class="char scrambling">${char}</span>`;
                    } else {
                        output += from;
                    }
                }

                this.element.innerHTML = output;

                if (complete === this.queue.length) {
                    this.isAnimating = false;
                    resolve();
                } else {
                    this.frameRequest = requestAnimationFrame(update);
                    this.frame++;
                }
            };

            update();
        });
    }

    async toggle() {
        if (this.isNepali) {
            await this.scramble(this.originalText, false);
        } else {
            await this.scramble(this.nepaliText, true);
        }
        this.isNepali = !this.isNepali;
    }
}

function initTextScramble() {
    // Text scramble removed - keeping simple hover effects via CSS only
    // The name now just uses the mouse parallax effect
}

// ============================================================================
// MOUSE PARALLAX EFFECT
// Text responds to mouse position like landonorris.com
// ============================================================================

// ============================================================================
// NAME SPLIT ANIMATION
// Splits "ankit" and "palanchoke." to corners on scroll
// ============================================================================

function initNameAnimation() {
    const leftPart = document.querySelector('.name-part.left');
    const rightPart = document.querySelector('.name-part.right');

    if (!leftPart || !rightPart) return;

    // Create the split animation linked to scroll
    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: '#hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 1
        }
    });

    // Move to corners with safe relative values
    // Using vw/vh ensures responsiveness
    tl.to(leftPart, {
        x: '-38vw',
        y: '-44vh',
        scale: 0.5,
        transformOrigin: "center center",
        ease: 'power1.inOut'
    }, 0);

    tl.to(rightPart, {
        x: '38vw',
        y: '-44vh',
        scale: 0.5,
        transformOrigin: "center center",
        ease: 'power1.inOut'
    }, 0);
}

// ============================================================================
// CURVED BACKGROUND LINES - MOUSE REACTIVE
// Lines attract towards mouse pointer
// ============================================================================

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let linePaths = [];

function initCurvedLines() {
    const container = document.getElementById('lines-container');
    if (!container) return;

    const numberOfLines = 8;

    // Track mouse position
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Generate curved paths
    for (let i = 0; i < numberOfLines; i++) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const yBase = (1080 / (numberOfLines + 1)) * (i + 1);

        path.setAttribute('d', generateMouseReactivePath(i, numberOfLines, yBase, mouseX, mouseY));
        path.setAttribute('stroke', 'rgba(0,0,0,0.08)');
        path.setAttribute('stroke-width', '1.5');
        path.setAttribute('fill', 'none');

        container.appendChild(path);
        const length = path.getTotalLength();

        path.style.strokeDasharray = length;
        path.style.strokeDashoffset = length;

        linePaths.push({ element: path, yBase, index: i });

        // Initial draw animation
        gsap.to(path, {
            strokeDashoffset: 0,
            duration: 2 + i * 0.2,
            ease: 'power2.inOut',
            delay: i * 0.1
        });
    }

    // Animate lines towards mouse
    function animateLines() {
        linePaths.forEach((p) => {
            const newPath = generateMouseReactivePath(p.index, numberOfLines, p.yBase, mouseX, mouseY);
            p.element.setAttribute('d', newPath);
        });
        requestAnimationFrame(animateLines);
    }

    // Start animation after initial draw
    setTimeout(animateLines, 2000);
}

function generateMouseReactivePath(index, total, yBase, mx, my) {
    const viewWidth = 1920;
    const viewHeight = 1080;

    // Convert mouse position to SVG coordinates
    const svgMouseX = (mx / window.innerWidth) * viewWidth;
    const svgMouseY = (my / window.innerHeight) * viewHeight;

    const startX = -100;
    const endX = viewWidth + 100;

    // Calculate attraction strength based on distance from line
    const distanceFromLine = Math.abs(svgMouseY - yBase);
    const maxAttractionDistance = 300;
    const attractionStrength = Math.max(0, 1 - distanceFromLine / maxAttractionDistance) * 80;

    // Control points that bend towards mouse
    const cp1x = viewWidth * 0.25;
    const cp1y = yBase + (svgMouseX < viewWidth * 0.35 ? attractionStrength * (svgMouseY > yBase ? 1 : -1) : 0);

    const cp2x = viewWidth * 0.5;
    const cp2y = yBase + (svgMouseX > viewWidth * 0.35 && svgMouseX < viewWidth * 0.65 ? attractionStrength * (svgMouseY > yBase ? 1 : -1) : 0);

    const cp3x = viewWidth * 0.75;
    const cp3y = yBase + (svgMouseX > viewWidth * 0.65 ? attractionStrength * (svgMouseY > yBase ? 1 : -1) : 0);

    return `M ${startX} ${yBase} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${cp3x} ${cp3y} S ${endX} ${yBase}, ${endX} ${yBase}`;
}


function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];

    // Configuration
    const spacing = 45;
    const radius = 1.5;
    const mouseRadius = 250;

    // Update global mouse position
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Resize handler
    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        createParticles();
    }

    function createParticles() {
        particles = [];
        const cols = Math.ceil(width / spacing) + 2;
        const rows = Math.ceil(height / spacing) + 2;

        const offsetX = (width - ((cols - 1) * spacing)) / 2;
        const offsetY = (height - ((rows - 1) * spacing)) / 2;

        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
                particles.push({
                    x: offsetX + i * spacing,
                    y: offsetY + j * spacing,
                    originX: offsetX + i * spacing,
                    originY: offsetY + j * spacing,
                    vx: 0,
                    vy: 0
                });
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        particles.forEach(p => {
            // Distance to mouse
            const dx = mouseX - p.x;
            const dy = mouseY - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Attraction logic
            if (dist < mouseRadius) {
                const angle = Math.atan2(dy, dx);
                const force = (mouseRadius - dist) / mouseRadius;

                // Attraction strength
                const strength = 0.8;

                p.vx += Math.cos(angle) * force * strength;
                p.vy += Math.sin(angle) * force * strength;
            }

            // Spring back to origin
            const ox = p.originX - p.x;
            const oy = p.originY - p.y;

            p.vx += ox * 0.05;
            p.vy += oy * 0.05;

            // Friction/Damping
            p.vx *= 0.9;
            p.vy *= 0.9;

            p.x += p.vx;
            p.y += p.vy;

            // Draw
            ctx.beginPath();
            ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
            ctx.fill();
        });

        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    resize();
    animate();
}

// ============================================================================
// PHYSICS PHOTOS (MATTER.JS)
// Square photos appear and float with physics on mouse move
// ============================================================================

let physicsEngine = null;
let physicsWorld = null;
let physicsRunner = null;
let photoBodies = [];
let lastPhotoTime = 0;

function initPhysicsPhotos() {
    const canvas = document.getElementById('physics-canvas');
    if (!canvas) return;

    // Setup Matter.js
    const Engine = Matter.Engine;
    const Render = Matter.Render;
    const World = Matter.World;
    const Bodies = Matter.Bodies;
    const Runner = Matter.Runner;
    const Mouse = Matter.Mouse;

    physicsEngine = Engine.create();
    physicsWorld = physicsEngine.world;

    // Reduced gravity for floating effect
    physicsEngine.world.gravity.y = 0.3;

    // Custom renderer using canvas
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');

    // Create boundaries
    const wallThickness = 50;
    const walls = [
        // Bottom
        Bodies.rectangle(
            window.innerWidth / 2,
            window.innerHeight + wallThickness / 2,
            window.innerWidth,
            wallThickness,
            { isStatic: true }
        ),
        // Left
        Bodies.rectangle(
            -wallThickness / 2,
            window.innerHeight / 2,
            wallThickness,
            window.innerHeight,
            { isStatic: true }
        ),
        // Right
        Bodies.rectangle(
            window.innerWidth + wallThickness / 2,
            window.innerHeight / 2,
            wallThickness,
            window.innerHeight,
            { isStatic: true }
        )
    ];

    World.add(physicsWorld, walls);

    // Runner
    physicsRunner = Runner.create();
    Runner.run(physicsRunner, physicsEngine);

    // Placeholder photos (colors for now, can be replaced with images)
    const photoColors = [
        '#1a1a1a', '#2d2d2d', '#404040', '#555555',
        '#0a0a0a', '#333333', '#4a4a4a', '#1f1f1f'
    ];

    // Render loop
    function render() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        photoBodies.forEach((body, index) => {
            const { position, angle, circleRadius } = body;
            const size = body.photoSize || 80;

            ctx.save();
            ctx.translate(position.x, position.y);
            ctx.rotate(angle);

            // Draw square photo (no rounded corners)
            ctx.fillStyle = body.photoColor || '#1a1a1a';
            ctx.globalAlpha = body.opacity || 1;
            ctx.fillRect(-size / 2, -size / 2, size, size);

            ctx.restore();

            // Fade out over time
            if (body.opacity !== undefined) {
                body.opacity -= 0.002;
                if (body.opacity <= 0) {
                    Matter.World.remove(physicsWorld, body);
                    photoBodies.splice(index, 1);
                }
            }
        });

        requestAnimationFrame(render);
    }

    render();

    // Spawn photos on mouse move - ONLY ON HERO SECTION
    document.addEventListener('mousemove', (e) => {
        // Check if we're on the hero section
        const heroSection = document.getElementById('hero');
        const heroRect = heroSection ? heroSection.getBoundingClientRect() : null;

        // Only spawn photos if mouse is within hero section viewport
        const isInHero = heroRect &&
            e.clientY >= heroRect.top &&
            e.clientY <= heroRect.bottom &&
            window.scrollY < window.innerHeight * 0.5;

        if (!isInHero) return;

        const now = Date.now();

        // Throttle photo creation (every 400ms for subtlety)
        if (now - lastPhotoTime > 400 && photoBodies.length < 8) {
            lastPhotoTime = now;

            const size = 30 + Math.random() * 40; // Smaller size 30-70px
            const photo = Bodies.rectangle(
                e.clientX,
                e.clientY,
                size,
                size,
                {
                    restitution: 0.4, // Less bounce
                    friction: 0.1,
                    frictionAir: 0.03, // More air friction
                    angle: Math.random() * Math.PI * 0.15 // Less rotation
                }
            );

            // Add velocity based on mouse movement
            Matter.Body.setVelocity(photo, {
                x: (Math.random() - 0.5) * 3,
                y: -1 + Math.random() * -2
            });

            photo.photoSize = size;
            photo.photoColor = photoColors[Math.floor(Math.random() * photoColors.length)];
            photo.opacity = 0.5; // More subtle opacity

            World.add(physicsWorld, photo);
            photoBodies.push(photo);
        }
    });

    // Handle window resize
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// ============================================================================
// MENU TOGGLE
// ============================================================================

function initMenu() {
    const menuBtn = document.getElementById('menu-btn');
    const menuOverlay = document.getElementById('menu-overlay');
    const menuLinks = document.querySelectorAll('.menu-link');

    if (!menuBtn || !menuOverlay) return;

    menuBtn.addEventListener('click', () => {
        document.body.classList.toggle('menu-open');
    });

    // Close menu when clicking a link
    menuLinks.forEach(link => {
        link.addEventListener('click', () => {
            document.body.classList.remove('menu-open');
        });
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
            document.body.classList.remove('menu-open');
        }
    });
}

// ============================================================================
// SCROLL INDICATOR
// ============================================================================

function initScrollIndicator() {
    const indicator = document.getElementById('scroll-indicator');
    if (!indicator) return;

    // Hide indicator when scrolled
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            document.body.classList.add('scrolled');
        } else {
            document.body.classList.remove('scrolled');
        }
    });

    // Click to scroll to next section
    indicator.addEventListener('click', () => {
        const nextSection = document.getElementById('video-work');
        if (nextSection) {
            nextSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
}

// ============================================================================
// CATEGORY NAVIGATION (Video Work Page)
// ============================================================================

function initVideoFrames() {
    // Work category links
    const categoryLinks = document.querySelectorAll('.work-category');
    const categoryPages = document.querySelectorAll('.category-page');
    const mainSections = document.querySelectorAll('#hero, #video-work, #about, #contact');
    const backBtns = document.querySelectorAll('.back-btn');

    // Category click handlers
    categoryLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').replace('#', '');
            openCategoryPage(targetId);
        });
    });

    // Back button handlers
    backBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            closeCategoryPages();
        });
    });

    function openCategoryPage(pageId) {
        const targetPage = document.getElementById(pageId);
        if (!targetPage) return;

        // Hide main sections
        mainSections.forEach(section => {
            gsap.to(section, {
                opacity: 0,
                duration: 0.3,
                onComplete: () => {
                    section.style.display = 'none';
                }
            });
        });

        // Show category page
        setTimeout(() => {
            targetPage.style.display = 'flex';
            targetPage.setAttribute('data-active', 'true');
            gsap.fromTo(targetPage,
                { opacity: 0 },
                { opacity: 1, duration: 0.4 }
            );

            // Scroll to top
            window.scrollTo(0, 0);
        }, 300);
    }

    function closeCategoryPages() {
        categoryPages.forEach(page => {
            if (page.getAttribute('data-active') === 'true') {
                gsap.to(page, {
                    opacity: 0,
                    duration: 0.3,
                    onComplete: () => {
                        page.style.display = 'none';
                        page.setAttribute('data-active', 'false');
                    }
                });
            }
        });

        // Show main sections
        setTimeout(() => {
            mainSections.forEach(section => {
                section.style.display = 'flex';
                gsap.to(section, {
                    opacity: 1,
                    duration: 0.4
                });
            });

            // Scroll to video-work section
            const videoWork = document.getElementById('video-work');
            if (videoWork) {
                videoWork.scrollIntoView({ behavior: 'smooth' });
            }
        }, 300);
    }
}

// ============================================================================
// PAGE TRANSITIONS
// ============================================================================

function initPageTransitions() {
    // ScrollTrigger for section transitions
    gsap.utils.toArray('.page-section').forEach((section, i) => {
        ScrollTrigger.create({
            trigger: section,
            start: 'top center',
            end: 'bottom center',
            onEnter: () => {
                gsap.to(section, {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    ease: 'power2.out'
                });
            },
            onLeave: () => {
                gsap.to(section, {
                    opacity: 0.5,
                    y: -30,
                    duration: 0.6,
                    ease: 'power2.in'
                });
            },
            onEnterBack: () => {
                gsap.to(section, {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    ease: 'power2.out'
                });
            },
            onLeaveBack: () => {
                gsap.to(section, {
                    opacity: 0.5,
                    y: 30,
                    duration: 0.6,
                    ease: 'power2.in'
                });
            }
        });
    });
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

// Debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function for performance
function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

console.log('ankitpalanchoke. portfolio initialized');

// ============================================================================
// LOADER ANIMATION
// ============================================================================

function initLoader(callback) {
    const loader = document.getElementById('loader');
    const loaderChars = document.querySelectorAll('.loader-char');
    const loaderBar = document.querySelector('.loader-bar');

    if (!loader) {
        callback();
        return;
    }

    // Stagger character reveal animation
    loaderChars.forEach((char, i) => {
        char.style.animationDelay = `${i * 0.05}s`;
    });

    // Animate progress bar
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
            progress = 100;
            clearInterval(progressInterval);

            // Complete loading
            setTimeout(() => {
                loader.classList.add('hidden');
                callback();
            }, 500);
        }
        loaderBar.style.width = `${progress}%`;
    }, 100);
}

// ============================================================================
// CUSTOM CURSOR
// ============================================================================

function initCustomCursor() {
    const cursor = document.getElementById('cursor');
    if (!cursor) return;

    const cursorDot = cursor.querySelector('.cursor-dot');
    const cursorRing = cursor.querySelector('.cursor-ring');

    let mouseX = 0;
    let mouseY = 0;
    let dotX = 0;
    let dotY = 0;
    let ringX = 0;
    let ringY = 0;

    // Track mouse position
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Smooth cursor animation
    function animateCursor() {
        // Dot follows immediately
        dotX += (mouseX - dotX) * 0.8;
        dotY += (mouseY - dotY) * 0.8;
        cursorDot.style.left = `${dotX}px`;
        cursorDot.style.top = `${dotY}px`;

        // Ring follows with delay
        ringX += (mouseX - ringX) * 0.25;
        ringY += (mouseY - ringY) * 0.25;
        cursorRing.style.left = `${ringX}px`;
        cursorRing.style.top = `${ringY}px`;

        requestAnimationFrame(animateCursor);
    }

    animateCursor();

    // Hover state for interactive elements
    const hoverables = document.querySelectorAll('a, button, .video-frame, #main-name, .menu-link');

    hoverables.forEach(el => {
        el.addEventListener('mouseenter', () => {
            document.body.classList.add('cursor-hover');
        });

        el.addEventListener('mouseleave', () => {
            document.body.classList.remove('cursor-hover');
        });
    });

    // Click state
    document.addEventListener('mousedown', () => {
        document.body.classList.add('cursor-active');
    });

    document.addEventListener('mouseup', () => {
        document.body.classList.remove('cursor-active');
    });

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => {
        cursor.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
        cursor.style.opacity = '1';
    });
}

// ============================================================================
// SECTION VISIBILITY (for staggered entry animations)
// ============================================================================

function initSectionVisibility() {
    const sections = document.querySelectorAll('.page-section');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
            }
        });
    }, {
        threshold: 0.3
    });

    sections.forEach(section => {
        observer.observe(section);
    });

    // Mark first section as in-view immediately
    if (sections.length > 0) {
        sections[0].classList.add('in-view');
    }
}

// ============================================================================
// ENHANCED PHYSICS PHOTOS WITH IMAGES
// ============================================================================

// Photo paths for physics animation
const portfolioPhotos = [
    'assets/photos/photo1.png',
    'assets/photos/photo2.png',
    'assets/photos/photo3.png'
];

// Preload images
const loadedImages = [];
portfolioPhotos.forEach(src => {
    const img = new Image();
    img.src = src;
    loadedImages.push(img);
});

// Override the render function to use images
function enhancePhysicsRender() {
    const canvas = document.getElementById('physics-canvas');
    if (!canvas || !physicsWorld) return;

    const ctx = canvas.getContext('2d');

    // Enhanced render with images
    function renderWithImages() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        photoBodies.forEach((body, index) => {
            const { position, angle } = body;
            const size = body.photoSize || 80;

            ctx.save();
            ctx.translate(position.x, position.y);
            ctx.rotate(angle);
            ctx.globalAlpha = body.opacity || 1;

            // Try to draw image, fallback to color
            const img = loadedImages[index % loadedImages.length];
            if (img && img.complete && img.naturalWidth > 0) {
                try {
                    ctx.drawImage(img, -size / 2, -size / 2, size, size);
                } catch (e) {
                    ctx.fillStyle = body.photoColor || '#1a1a1a';
                    ctx.fillRect(-size / 2, -size / 2, size, size);
                }
            } else {
                ctx.fillStyle = body.photoColor || '#1a1a1a';
                ctx.fillRect(-size / 2, -size / 2, size, size);
            }

            // Add subtle border
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.lineWidth = 1;
            ctx.strokeRect(-size / 2, -size / 2, size, size);

            ctx.restore();

            // Fade out over time
            if (body.opacity !== undefined) {
                body.opacity -= 0.002;
                if (body.opacity <= 0) {
                    Matter.World.remove(physicsWorld, body);
                    photoBodies.splice(index, 1);
                }
            }
        });

        requestAnimationFrame(renderWithImages);
    }

    // Wait a bit then override render
    setTimeout(renderWithImages, 100);
}

// Call after physics init
const originalInitPhysics = initPhysicsPhotos;
initPhysicsPhotos = function () {
    originalInitPhysics();
    setTimeout(enhancePhysicsRender, 200);
};

// ============================================================================
// MENU LOGIC
// ============================================================================
function initMenu() {
    const menuBtn = document.getElementById('menu-btn');
    const menuOverlay = document.getElementById('menu-overlay');
    const menuClose = document.getElementById('menu-close');
    const menuLinks = document.querySelectorAll('.menu-link');

    if (!menuBtn || !menuOverlay) return;

    function openMenu() {
        menuOverlay.classList.add('active');
        gsap.to(menuOverlay, { opacity: 1, visibility: 'visible', duration: 0.5 });
        gsap.fromTo(menuLinks,
            { y: 50, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, delay: 0.2 }
        );
    }

    function closeMenu() {
        menuOverlay.classList.remove('active');
        gsap.to(menuOverlay, { opacity: 0, visibility: 'hidden', duration: 0.5 });
    }

    menuBtn.addEventListener('click', openMenu);
    if (menuClose) menuClose.addEventListener('click', closeMenu);

    menuLinks.forEach(link => {
        link.addEventListener('click', closeMenu);
    });
}

