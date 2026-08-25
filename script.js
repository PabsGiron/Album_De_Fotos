// ==========================================
// 1. SISTEMA DE CANVAS: ESTRELLAS Y BIG BANG
// ==========================================
const canvas = document.getElementById("espacio-canvas");
const ctx = canvas.getContext("2d");

let stars = [];
const numStars = 250;

let bigBangState = 'text'; // 'text', 'wait', 'exploding', 'done'
let bigBangParticles = [];
let bigBangRadius = 0;
let bigBangOpacity = 1;
let shockwaveRadius = 0;
let shockwaveOpacity = 1;

// Reproductor de audio para el Big Bang (Archivo MP3 real de alta calidad)
function playBigBangSound() {
    try {
        const audio = new Audio("assets/boom.mp3");
        audio.volume = 1.0;
        audio.play().catch(e => console.log("Audio bloqueado por el navegador", e));
    } catch (e) {
        console.log("Error al reproducir el audio", e);
    }
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

function createStar() {
    return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2,
        speed: (Math.random() * 0.5) + 0.1,
        brightness: Math.random(),
        direction: Math.random() > 0.5 ? 1 : -1
    };
}

function initStars() {
    stars = [];
    for (let i = 0; i < numStars; i++) {
        stars.push(createStar());
    }
}

function initBigBang() {
    bigBangParticles = [];
    shockwaveRadius = 0;
    shockwaveOpacity = 1;
    for (let i = 0; i < 800; i++) {
        let angle = Math.random() * Math.PI * 2;
        let speed = (Math.random() * 25) + 5;
        bigBangParticles.push({
            x: canvas.width / 2,
            y: canvas.height / 2,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() * 3 + 1,
            life: 1,
            decay: (Math.random() * 0.015) + 0.005,
            color: `rgba(255, ${Math.floor(Math.random() * 100 + 155)}, 255, `
        });
    }
}

function drawCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (bigBangState === 'done' || bigBangState === 'exploding') {
        ctx.fillStyle = "white";
        stars.forEach(star => {
            star.brightness += 0.02 * star.direction;
            if (star.brightness >= 1) {
                star.brightness = 1;
                star.direction = -1;
            } else if (star.brightness <= 0.3) {
                star.brightness = 0.3;
                star.direction = 1;
            }

            ctx.globalAlpha = star.brightness;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();

            star.y -= star.speed;
            if (star.y < 0) {
                star.y = canvas.height;
                star.x = Math.random() * canvas.width;
            }
        });
        ctx.globalAlpha = 1;
    }

    if (bigBangState === 'exploding') {
        // Shockwave ring espectacular
        if (shockwaveOpacity > 0) {
            ctx.beginPath();
            ctx.arc(canvas.width / 2, canvas.height / 2, shockwaveRadius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(150, 200, 255, ${shockwaveOpacity})`;
            ctx.lineWidth = 10;
            ctx.stroke();
            shockwaveRadius += (canvas.width * 0.035);
            shockwaveOpacity -= 0.02;
        }

        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, bigBangRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${bigBangOpacity})`;
        ctx.fill();

        bigBangRadius += (canvas.width * 0.02);
        bigBangOpacity -= 0.015;

        let allDead = true;
        bigBangParticles.forEach(p => {
            if (p.life > 0) {
                allDead = false;
                p.x += p.vx;
                p.y += p.vy;
                p.life -= p.decay;

                p.vx *= 0.98;
                p.vy *= 0.98;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = p.color + `${Math.max(0, p.life)})`;
                ctx.fill();
            }
        });

        if (allDead && bigBangOpacity <= 0) {
            bigBangState = 'done';

            // Cuando la explosión desaparece POR COMPLETO, mostramos el sol
            mostrarSol();
        }
    }

    requestAnimationFrame(drawCanvas);
}

window.addEventListener("resize", () => {
    resizeCanvas();
    initStars();
});

resizeCanvas();
initStars();
drawCanvas();


// ==========================================
// 2. TIMELINE DEL BIG BANG (INTERACTIVO PARA AUDIO)
// ==========================================
document.getElementById("btn-iniciar").addEventListener("click", () => {
    // 1. Ocultar SOLO el botón, mantenemos la pantalla en un vacío negro y silencioso
    gsap.to("#btn-iniciar", { opacity: 0, duration: 0.5 });

    // 2. Inicia el sonido ("Suspenseful Boom" tiene un preámbulo de tensión)
    playBigBangSound();

    // 3. Sincronizamos el impacto visual EXACTAMENTE con el pico del audio
    // Según la forma de onda (waveform) de Pixabay, el golpe fuerte ocurre a los ~1.8 segundos
    setTimeout(() => {
        // En el momento del impacto, quitamos el fondo negro
        gsap.set("#big-bang-overlay", { backgroundColor: "rgba(0,0,0,0)" });

        // Ocurre la explosión visual del Canvas
        bigBangState = 'exploding';
        initBigBang();

        // Animación de Flash Blanco inmersivo (El Destello)
        gsap.to("#white-flash", {
            opacity: 1,
            duration: 0.1,
            onComplete: () => {
                gsap.to("#white-flash", { opacity: 0, duration: 3, ease: "power2.out" }); // Más largo para mayor impacto dramático
            }
        });
    }, 1800); // <-- Calibración exacta para "Suspenseful Boom"
});

// ==========================================
// 3. SISTEMA DE VIAJE (SLIDER / NAVEGACIÓN)
// ==========================================
const slides = document.querySelectorAll(".planeta-slide");
const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");
const navUI = document.getElementById("nav-ui");
const textoDestino = document.getElementById("destino-actual");

let currentSlide = 0;
let isAnimating = false;

// Función llamada justo cuando termina el big bang
function mostrarSol() {
    const solSlide = slides[0];
    const solModel = solSlide.querySelector(".sol-3d");

    // Ocultar el overlay inicial
    document.getElementById("big-bang-overlay").style.display = "none";

    // Iniciar la música de fondo (Esperón - Meteora)
    const bgMusic = new Audio("assets/Esperón - Meteora (SPOTISAVER).mp3");
    bgMusic.loop = false; // Solo se reproduce una vez
    bgMusic.volume = 0; // Inicia silenciada para hacer fade-in
    bgMusic.play().catch(e => console.log("Audio de fondo bloqueado", e));
    
    // Subir el volumen suavemente hasta un nivel muy bajo (0.08) para que sea música de fondo relajante
    gsap.to(bgMusic, { volume: 0.08, duration: 4, ease: "power2.inOut" });

    // Mostrar y configurar el botón de mute
    const btnMutear = document.getElementById("btn-mutear");
    btnMutear.style.display = "block";
    gsap.fromTo(btnMutear, { opacity: 0 }, { opacity: 1, duration: 1 });
    
    btnMutear.addEventListener("click", () => {
        bgMusic.muted = !bgMusic.muted;
        btnMutear.textContent = bgMusic.muted ? "🔇" : "🔊";
    });

    // Revelar la sección completa del Sol
    gsap.set(solSlide, { opacity: 1, visibility: "visible" });

    // Lazy Load: Cargar el majestuoso Sol
    if (solModel && solModel.getAttribute("data-src")) {
        solModel.setAttribute("src", solModel.getAttribute("data-src"));
    }

    gsap.fromTo(solModel,
        { scale: 3, opacity: 0 },
        { scale: 1, opacity: 1, duration: 4, ease: "power2.out" }
    );

    // Revelar el Título "Para ti Bonny"
    gsap.to(".titulo-portada", { opacity: 1, duration: 2, delay: 1 });

    // Revelar el botón de "Comenzar el Viaje" interactivo
    gsap.to("#btn-comenzar-viaje", { opacity: 1, duration: 2, delay: 1.5, pointerEvents: "auto" });
}

// Botón que arranca el viaje (Del Sol a Mercurio)
document.getElementById("btn-comenzar-viaje").addEventListener("click", () => {
    // Esconder el botón y el título para que inicie el viaje
    gsap.to(".titulo-portada, #btn-comenzar-viaje", { opacity: 0, duration: 1, pointerEvents: "none" });

    // Mostrar UI de navegación con un fade
    navUI.style.display = "flex";
    gsap.fromTo(navUI, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1, delay: 0.5 });

    // Iniciar el viaje moviendo a Slide 1 (Mercurio)
    setTimeout(() => { irASlide(1); }, 500);
});

function irASlide(indexTarget) {
    if (isAnimating || indexTarget === currentSlide || indexTarget < 0 || indexTarget >= slides.length) return;
    isAnimating = true;

    const actual = slides[currentSlide];
    const destino = slides[indexTarget];
    const esAvance = indexTarget > currentSlide;

    // Actualizar UI
    currentSlide = indexTarget;
    btnPrev.disabled = currentSlide === 0;
    btnNext.disabled = currentSlide === slides.length - 1;

    // Animamos el texto del destino
    gsap.to(textoDestino, {
        opacity: 0, duration: 0.3, onComplete: () => {
            textoDestino.textContent = destino.getAttribute("data-nombre");
            gsap.to(textoDestino, { opacity: 1, duration: 0.3 });
        }
    });

    // Transición de salida de la slide actual
    gsap.to(actual, {
        x: esAvance ? "-30vw" : "30vw", // Se va hacia atrás o adelante
        scale: 0.8,
        opacity: 0,
        duration: 1,
        ease: "power2.inOut",
        onComplete: () => {
            actual.classList.remove("slide-activa");
            gsap.set(actual, { visibility: "hidden" });

            // Liberar memoria del modelo viejo para evitar lag masivo
            const actualModelo = actual.querySelector("model-viewer");
            if (actualModelo) {
                actualModelo.removeAttribute("src");
            }
        }
    });

    // Preparar el destino
    destino.classList.add("slide-activa");
    gsap.set(destino, {
        x: esAvance ? "30vw" : "-30vw",
        scale: 0.8,
        opacity: 0,
        visibility: "visible"
    });

    // Cargar dinámicamente el nuevo modelo 3D
    const modelo3D = destino.querySelector("model-viewer");
    if (modelo3D && modelo3D.getAttribute("data-src")) {
        modelo3D.setAttribute("src", modelo3D.getAttribute("data-src"));
    }

    // Animaciones internas del destino (si tiene modelo y tarjeta)
    const modelo = destino.querySelector(".planeta-container");
    const tarjeta = destino.querySelector(".tarjeta-foto");

    if (modelo && tarjeta) {
        gsap.set(modelo, { opacity: 0, scale: 0.5 });
        gsap.set(tarjeta, { opacity: 0, clipPath: "polygon(0 0, 0 0, 0 100%, 0% 100%)", x: esAvance ? 50 : -50 });
    }

    // Transición de entrada de la nueva slide
    const tl = gsap.timeline({
        onComplete: () => { isAnimating = false; }
    });

    // La sección entera entra
    tl.to(destino, {
        x: 0,
        scale: 1,
        opacity: 1,
        duration: 1.2,
        ease: "power2.out"
    });

    // Coreografía interna (Planeta y luego tarjeta)
    if (modelo && tarjeta) {
        tl.to(modelo, {
            opacity: 1,
            scale: 1,
            duration: 1,
            ease: "back.out(1.5)"
        }, "-=0.5")
            .to(tarjeta, {
                x: 0,
                opacity: 1,
                clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
                duration: 1,
                ease: "power3.out"
            }, "-=0.6");
    } else {
        // Si es el Sol (no tiene tarjeta)
        const solModel = destino.querySelector(".sol-3d");
        if (solModel) {
            gsap.fromTo(solModel, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.5, ease: "back.out(1.2)" }, "-=1");
        }
    }
}

// Event Listeners para los botones
btnNext.addEventListener("click", () => irASlide(currentSlide + 1));
btnPrev.addEventListener("click", () => irASlide(currentSlide - 1));
