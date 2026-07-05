/**
 * Srish V - Interactive Portfolio Logic
 * Handles Three.js 3D Particles, 3D Tilt Cards, Custom Cursor, Navigation, and the College Hallora Mini-Game.
 */

document.addEventListener('DOMContentLoaded', () => {
    initThreeBackground();
    initCustomCursor();
    initMobileNav();
    initTiltCards();
    initCollegeHalloraGame();
    initScrollAnimations();
});

/* ==========================================================================
   1. THREE.JS 3D PARTICLE BACKGROUND
   ========================================================================== */
function initThreeBackground() {
    const canvas = document.getElementById('three-canvas');
    if (!canvas) return;

    let scene, camera, renderer, particleSystem;
    const particleCount = 150;
    const particlesData = [];
    
    let mouseX = 0, mouseY = 0;
    let targetX = 0, targetY = 0;

    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    // Initialization
    function init() {
        scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x03050d, 0.0015);

        camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 1000);
        camera.position.z = 250;

        // Particle geometry
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        const color1 = new THREE.Color(0x00f2fe); // Cyan
        const color2 = new THREE.Color(0x7f00ff); // Purple

        for (let i = 0; i < particleCount; i++) {
            // Position
            const x = Math.random() * 600 - 300;
            const y = Math.random() * 600 - 300;
            const z = Math.random() * 600 - 300;

            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = z;

            // Velocities and details for animation
            particlesData.push({
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.3,
                    (Math.random() - 0.5) * 0.3 + 0.1, // Drifting upward slightly
                    (Math.random() - 0.5) * 0.3
                ),
                numConnections: 0
            });

            // Color interpolation
            const mixedColor = color1.clone().lerp(color2, Math.random());
            colors[i * 3] = mixedColor.r;
            colors[i * 3 + 1] = mixedColor.g;
            colors[i * 3 + 2] = mixedColor.b;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        // Circle texture for smooth round particles
        const material = new THREE.PointsMaterial({
            size: 4,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        // Create Points system
        particleSystem = new THREE.Points(geometry, material);
        scene.add(particleSystem);

        // Renderer
        renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(window.innerWidth, window.innerHeight);

        // Listeners
        window.addEventListener('resize', onWindowResize);
        document.addEventListener('mousemove', onMouseMove);
    }

    function onMouseMove(event) {
        mouseX = (event.clientX - windowHalfX) * 0.05;
        mouseY = (event.clientY - windowHalfY) * 0.05;
    }

    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    // Animation Loop
    function animate() {
        requestAnimationFrame(animate);

        targetX += (mouseX - targetX) * 0.05;
        targetY += (mouseY - targetY) * 0.05;

        // Camera movements
        camera.position.x += (targetX - camera.position.x) * 0.05;
        camera.position.y += (-targetY - camera.position.y) * 0.05;
        camera.lookAt(scene.position);

        // Rotate particle system slightly
        if (particleSystem) {
            particleSystem.rotation.y += 0.001;
            particleSystem.rotation.x += 0.0005;

            const positions = particleSystem.geometry.attributes.position.array;

            for (let i = 0; i < particleCount; i++) {
                const data = particlesData[i];

                positions[i * 3] += data.velocity.x;
                positions[i * 3 + 1] += data.velocity.y;
                positions[i * 3 + 2] += data.velocity.z;

                // Wrap boundary checks
                if (positions[i * 3 + 1] > 300) positions[i * 3 + 1] = -300;
                if (positions[i * 3] > 300) positions[i * 3] = -300;
                if (positions[i * 3] < -300) positions[i * 3] = 300;
                if (positions[i * 3 + 2] > 300) positions[i * 3 + 2] = -300;
                if (positions[i * 3 + 2] < -300) positions[i * 3 + 2] = 300;
            }

            particleSystem.geometry.attributes.position.needsUpdate = true;
        }

        renderer.render(scene, camera);
    }

    init();
    animate();
}

/* ==========================================================================
   2. CUSTOM CURSOR TRACKING
   ========================================================================== */
function initCustomCursor() {
    const cursor = document.getElementById('custom-cursor');
    const cursorBlur = document.getElementById('custom-cursor-blur');
    if (!cursor || !cursorBlur) return;

    let cursorX = 0, cursorY = 0;
    let blurX = 0, blurY = 0;

    document.addEventListener('mousemove', (e) => {
        cursorX = e.clientX;
        cursorY = e.clientY;
        
        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;
    });

    // Smooth drag lag for outer blur circle
    function animateBlur() {
        blurX += (cursorX - blurX) * 0.15;
        blurY += (cursorY - blurY) * 0.15;
        
        cursorBlur.style.left = `${blurX}px`;
        cursorBlur.style.top = `${blurY}px`;
        
        requestAnimationFrame(animateBlur);
    }
    animateBlur();

    // Hover state expansions
    const interactiveElements = document.querySelectorAll('a, button, .tilt-card, .btn-arc, .game-choice-btn');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.style.width = '20px';
            cursor.style.height = '20px';
            cursor.style.backgroundColor = 'rgba(0, 242, 254, 0.2)';
            cursorBlur.style.width = '60px';
            cursorBlur.style.height = '60px';
            cursorBlur.style.borderColor = 'rgba(127, 0, 255, 0.8)';
            cursorBlur.style.backgroundColor = 'rgba(127, 0, 255, 0.05)';
        });
        
        el.addEventListener('mouseleave', () => {
            cursor.style.width = '8px';
            cursor.style.height = '8px';
            cursor.style.backgroundColor = 'var(--color-primary)';
            cursorBlur.style.width = '40px';
            cursorBlur.style.height = '40px';
            cursorBlur.style.borderColor = 'rgba(0, 242, 254, 0.3)';
            cursorBlur.style.backgroundColor = 'transparent';
        });
    });
}

/* ==========================================================================
   3. MOBILE MENU TOGGLE
   ========================================================================== */
function initMobileNav() {
    const toggle = document.getElementById('mobile-menu-toggle');
    const menu = document.getElementById('nav-menu');
    const links = document.querySelectorAll('.nav-link');
    const header = document.getElementById('main-header');

    if (toggle && menu) {
        toggle.addEventListener('click', () => {
            toggle.classList.toggle('open');
            menu.classList.toggle('open');
        });

        // Close when clicking nav links
        links.forEach(link => {
            link.addEventListener('click', () => {
                toggle.classList.remove('open');
                menu.classList.remove('open');
            });
        });
    }

    // Scroll header styling
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.padding = '5px 0';
            header.style.background = 'rgba(3, 5, 13, 0.9)';
        } else {
            header.style.padding = '0';
            header.style.background = 'rgba(3, 5, 13, 0.7)';
        }

        // Active link highlighting based on section scroll
        let current = '';
        const sections = document.querySelectorAll('section');
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });

        links.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').includes(current)) {
                link.classList.add('active');
            }
        });
    });
}

/* ==========================================================================
   4. 3D CARD TILT EFFECT
   ========================================================================== */
function initTiltCards() {
    const cards = document.querySelectorAll('.tilt-card');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // x position within element
            const y = e.clientY - rect.top;  // y position within element
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Calculate tilt degrees (max 12 deg)
            const rotateX = ((centerY - y) / centerY) * 12;
            const rotateY = ((x - centerX) / centerX) * 12;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        });
    });
}

/* ==========================================================================
   5. COLLEGE HALLORA SIMULATOR GAME
   ========================================================================== */
function initCollegeHalloraGame() {
    const startBtn = document.getElementById('game-start-btn');
    const resetBtn = document.getElementById('game-reset-btn');
    const viewStart = document.getElementById('game-view-start');
    const viewPlay = document.getElementById('game-view-play');
    const viewOver = document.getElementById('game-view-over');
    
    // HUD fields
    const hudGpa = document.getElementById('hud-gpa');
    const hudSocial = document.getElementById('hud-social');
    const hudEnergy = document.getElementById('hud-energy');
    const hudDay = document.getElementById('hud-day');
    
    // Main components
    const gameText = document.getElementById('game-text');
    const choicesGrid = document.getElementById('game-choices');
    
    // Result fields
    const resGpa = document.getElementById('res-gpa');
    const resSocial = document.getElementById('res-social');
    const resStatus = document.getElementById('res-status');
    const feedbackText = document.getElementById('game-feedback-text');

    // Arcade controls mapping
    const btnArcA = document.getElementById('btn-arc-a');
    const btnArcB = document.getElementById('btn-arc-b');
    const joystick = document.getElementById('arcade-joystick');

    // Game variables
    let state = {
        gpa: 4.00,
        social: 50,
        energy: 100,
        day: 1
    };

    const maxDays = 5;
    let currentChoices = [];

    // Decisions repository
    const daysData = {
        1: {
            text: "Day 1: It is the first day of the IT semester. How do you plan to start your journey?",
            choices: [
                {
                    text: "A: Attend introductory lectures",
                    action: () => {
                        state.gpa = Math.min(4.00, state.gpa + 0.20);
                        state.energy = Math.max(0, state.energy - 20);
                        return "You took detailed notes and impressed the SQL lab professor! (+GPA, -Energy)";
                    }
                },
                {
                    text: "B: Join the Student Gaming Club",
                    action: () => {
                        state.social = Math.min(100, state.social + 30);
                        state.energy = Math.max(0, state.energy - 10);
                        return "You connected with peers and talked about game logic templates! (+Social, -Energy)";
                    }
                }
            ]
        },
        2: {
            text: "Day 2: A major group project is assigned. What is your strategy?",
            choices: [
                {
                    text: "A: Code the entire project yourself",
                    action: () => {
                        state.gpa = Math.min(4.00, state.gpa + 0.35);
                        state.social = Math.max(0, state.social - 15);
                        state.energy = Math.max(0, state.energy - 35);
                        return "You built a React prototype single-handedly! You're tired, and your team is quiet. (++GPA, -Social, --Energy)";
                    }
                },
                {
                    text: "B: Distribute tasks & go for pizza",
                    action: () => {
                        state.social = Math.min(100, state.social + 25);
                        state.gpa = Math.min(4.00, state.gpa + 0.10);
                        state.energy = Math.max(0, state.energy - 15);
                        return "Team chemistry is high. Collaboration worked out nicely! (+Social, +GPA, -Energy)";
                    }
                }
            ]
        },
        3: {
            text: "Day 3: Mid-semester reviews are here. Exhaustion is setting in. How do you prepare?",
            choices: [
                {
                    text: "A: Pull a study all-nighter",
                    action: () => {
                        state.gpa = Math.min(4.00, state.gpa + 0.30);
                        state.energy = Math.max(0, state.energy - 40);
                        return "You mastered Java OOP polymorphism, but you feel like a zombie. (+GPA, --Energy)";
                    }
                },
                {
                    text: "B: Rest & study in the morning",
                    action: () => {
                        state.energy = Math.min(100, state.energy + 20);
                        state.gpa = Math.max(1.00, state.gpa - 0.10);
                        return "Your mind is fresh, though you skipped a few database normalization topics. (+Energy, -GPA)";
                    }
                }
            ]
        },
        4: {
            text: "Day 4: SNS College holds its annual Symposium. What role do you take?",
            choices: [
                {
                    text: "A: Present your gaming project at a booth",
                    action: () => {
                        state.social = Math.min(100, state.social + 20);
                        state.gpa = Math.min(4.00, state.gpa + 0.15);
                        state.energy = Math.max(0, state.energy - 25);
                        return "Judges loved 'College Hallora'! You gained respect and networks. (+Social, +GPA, -Energy)";
                    }
                },
                {
                    text: "B: Attend events and mingle",
                    action: () => {
                        state.social = Math.min(100, state.social + 35);
                        state.energy = Math.max(0, state.energy - 20);
                        return "You cheered for friends and made new contacts across departments! (++Social, -Energy)";
                    }
                }
            ]
        },
        5: {
            text: "Day 5: Semester Finals! This is your ultimate challenge. What is your final push?",
            choices: [
                {
                    text: "A: Do your absolute best",
                    action: () => {
                        if (state.energy < 25) {
                            state.gpa = Math.max(1.00, state.gpa - 0.40);
                            state.energy = 0;
                            return "You fell asleep mid-exam from total exhaustion! (-GPA, --Energy)";
                        } else {
                            state.gpa = Math.min(4.00, state.gpa + 0.25);
                            state.energy = Math.max(0, state.energy - 25);
                            return "You nailed the algorithm analysis scripts! (+GPA, -Energy)";
                        }
                    }
                },
                {
                    text: "B: Rely on smart sheets & luck",
                    action: () => {
                        // 50% chance success/fail
                        if (Math.random() > 0.5) {
                            state.gpa = Math.min(4.00, state.gpa + 0.30);
                            return "Luck favored the bold. You passed with colors without much study! (+GPA)";
                        } else {
                            state.gpa = Math.max(1.00, state.gpa - 0.70);
                            state.social = Math.max(0, state.social - 20);
                            return "The supervisor caught you talking! Penalized on the exam score. (--GPA, -Social)";
                        }
                    }
                }
            ]
        }
    };

    function updateHud() {
        hudGpa.textContent = state.gpa.toFixed(2);
        hudSocial.textContent = `${state.social}%`;
        hudEnergy.textContent = `${state.energy}%`;
        hudDay.textContent = `${state.day}/${maxDays}`;
    }

    function startGame() {
        state = { gpa: 3.20, social: 40, energy: 100, day: 1 }; // Base starting stats
        viewStart.classList.add('hidden');
        viewOver.classList.add('hidden');
        viewPlay.classList.remove('hidden');
        loadDay();
    }

    function loadDay() {
        updateHud();
        const currentData = daysData[state.day];
        gameText.textContent = currentData.text;
        
        choicesGrid.innerHTML = '';
        currentChoices = currentData.choices;

        currentChoices.forEach((choice, index) => {
            const btn = document.createElement('button');
            btn.className = 'game-choice-btn';
            btn.textContent = choice.text;
            btn.addEventListener('click', () => makeChoice(index));
            choicesGrid.appendChild(btn);
        });
    }

    function makeChoice(index) {
        const choice = currentChoices[index];
        const log = choice.action();
        
        // Show result dialogue first, then step forward
        gameText.textContent = log;
        choicesGrid.innerHTML = '';

        const nextBtn = document.createElement('button');
        nextBtn.className = 'game-choice-btn';
        nextBtn.style.gridColumn = '1 / span 2';
        nextBtn.textContent = state.day < maxDays ? "PROCEED TO NEXT DAY" : "GRADUATE & SEE RESULTS";
        nextBtn.addEventListener('click', () => {
            if (state.day < maxDays) {
                state.day++;
                loadDay();
            } else {
                endGame();
            }
        });
        choicesGrid.appendChild(nextBtn);
    }

    function endGame() {
        viewPlay.classList.add('hidden');
        viewOver.classList.remove('hidden');

        // Translate stats to final B.Tech CGPA scale (e.g. GPA * 2.5 details)
        let finalCgpa = (state.gpa * 2.5);
        if (finalCgpa > 10.0) finalCgpa = 10.0;
        if (finalCgpa < 1.0) finalCgpa = 1.0;
        
        resGpa.textContent = `${finalCgpa.toFixed(2)}/10`;
        resSocial.textContent = `${state.social}%`;

        let status = "";
        let feedback = "";

        if (state.energy <= 0) {
            status = "Burnout Graduate";
            feedback = "You spent all energy studying or socializing without pacing. Balance is key in engineering!";
        } else if (finalCgpa >= 8.5 && state.social >= 70) {
            status = "Elite Gold Medalist";
            feedback = "Outstanding! You balanced academic excellence in IT while keeping a thriving social life.";
        } else if (finalCgpa >= 7.0 && state.social >= 50) {
            status = "Successful Engineer";
            feedback = "Great work. You secured a corporate software engineer placement with strong friendships.";
        } else if (finalCgpa < 6.0) {
            status = "Barely Graduated";
            feedback = "Academics took a hit. You need to focus more on SQL and core code logic in the future!";
        } else {
            status = "Sleek Academic Recluse";
            feedback = "Your grades are solid, but you spent very little time networking. Don't forget teamwork!";
        }

        resStatus.textContent = status;
        feedbackText.textContent = feedback;
    }

    // Trigger listeners
    startBtn.addEventListener('click', startGame);
    resetBtn.addEventListener('click', startGame);

    // Arcade A/B physical button mappings
    if (btnArcA) {
        btnArcA.addEventListener('click', () => {
            const btns = choicesGrid.querySelectorAll('.game-choice-btn');
            if (btns.length > 0 && !btns[0].textContent.includes("PROCEED") && !btns[0].textContent.includes("GRADUATE")) {
                makeChoice(0);
            } else if (btns.length > 0) {
                btns[0].click(); // Click proceed
            } else if (!viewStart.classList.contains('hidden')) {
                startGame();
            } else if (!viewOver.classList.contains('hidden')) {
                startGame();
            }
        });
    }

    if (btnArcB) {
        btnArcB.addEventListener('click', () => {
            const btns = choicesGrid.querySelectorAll('.game-choice-btn');
            if (btns.length > 1) {
                makeChoice(1);
            }
        });
    }

    // Joystick mouse interaction
    if (joystick) {
        joystick.addEventListener('mousedown', (e) => {
            const knob = joystick.querySelector('.joystick-knob');
            
            function moveKnob(moveEvent) {
                const rect = joystick.getBoundingClientRect();
                const x = moveEvent.clientX - rect.left - rect.width/2;
                const y = moveEvent.clientY - rect.top - rect.height/2;
                const limit = 15;
                const dist = Math.sqrt(x*x + y*y);
                
                let dx = x;
                let dy = y;
                if (dist > limit) {
                    dx = (x / dist) * limit;
                    dy = (y / dist) * limit;
                }
                
                knob.style.transform = `translate(${dx}px, ${dy}px)`;
            }

            function stopMove() {
                knob.style.transform = 'translate(0px, 0px)';
                document.removeEventListener('mousemove', moveKnob);
                document.removeEventListener('mouseup', stopMove);
            }

            document.addEventListener('mousemove', moveKnob);
            document.addEventListener('mouseup', stopMove);
        });
    }
}

/* ==========================================================================
   6. SCROLL REVEAL ANIMATIONS
   ========================================================================== */
function initScrollAnimations() {
    // Reveal sections smoothly
    const observerOptions = {
        root: null,
        threshold: 0.15,
        rootMargin: "0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Apply animation classes to elements
    const sections = document.querySelectorAll('section');
    sections.forEach(sec => {
        sec.style.opacity = '0';
        sec.style.transform = 'translateY(40px)';
        sec.style.transition = 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
        revealObserver.observe(sec);
    });

    // Add visible styles dynamically
    const styleSheet = document.createElement("style");
    styleSheet.innerText = `
        section.visible {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
    `;
    document.head.appendChild(styleSheet);
}
