
const launchButton = document.getElementById("launchButton");
const experience = document.getElementById("experience");
const hero = document.querySelector(".hero");
const diagnostics = document.getElementById("diagnostics");
const countdown = document.getElementById("countdown");
const gift = document.getElementById("gift");
const reveal = document.getElementById("reveal");
const replayButton = document.getElementById("replayButton");
const soundToggle = document.getElementById("soundToggle");
const canvas = document.getElementById("snowCanvas");
const ctx = canvas.getContext("2d");

let timers = [];
let soundEnabled = true;
let audioContext;
let snowflakes = [];
let fireworks = [];
let running = false;

const sleep = ms => new Promise(resolve => {
    const timer = setTimeout(resolve, ms);
    timers.push(timer);
});

// AUDIO

function playTone(frequency, duration = 0.2, type = "sine", volume = 0.08) {
    if (!soundEnabled) return;

    try {
        audioContext ||= new (
            window.AudioContext || window.webkitAudioContext
        )();

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(volume, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + duration
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
        console.log("Audio unavailable");
    }
}

function playBells() {
    [659, 784, 988, 784, 1047, 988, 784].forEach((note, index) => {
        setTimeout(() => playTone(note, 0.45, "sine", 0.06), index * 180);
    });
}

function playExplosion() {
    [180, 260, 390, 520, 780].forEach((note, index) => {
        setTimeout(() => playTone(note, 0.35, "triangle", 0.07), index * 55);
    });
}

// DIAGNOSTICS

async function runDiagnostics() {
    const messages = [
        "INITIALISING S³ CHRISTMAS SYSTEM...",
        "CONNECTING TO NORTH POLE NETWORK...",
        "SANTA CLAUS: ONLINE",
        "ROBOT SANTA: ONLINE",
        "CHRISTMAS LIGHTS: ACTIVATED",
        "CHRISTMAS MAGIC: 100% CHARGED",
        "ALL SYSTEMS READY."
    ];

    diagnostics.innerHTML = "";

    for (const message of messages) {
        const line = document.createElement("p");
        line.textContent = "> " + message;
        diagnostics.appendChild(line);

        playTone(500, 0.08, "square", 0.025);
        await sleep(650);
    }
}

// COUNTDOWN

async function runCountdown() {
    countdown.textContent = "";

    for (const number of ["3", "2", "1", "GO!"]) {
        countdown.textContent = number;

        playTone(
            number === "GO!" ? 880 : 440,
            0.35,
            "sine",
            0.09
        );

        await sleep(number === "GO!" ? 800 : 1000);
    }

    countdown.textContent = "";
}

// FIREWORKS

const colours = [
    "#e84b58",
    "#20c77a",
    "#e8bd65",
    "#55eaff",
    "#ffffff",
    "#ff8c42"
];

function createFirework(x, y) {
    for (let i = 0; i < 45; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 1.5;

        fireworks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: Math.random() * 0.018 + 0.012,
            colour: colours[Math.floor(Math.random() * colours.length)],
            size: Math.random() * 3 + 1
        });
    }
}

function animateFireworks() {
    fireworks.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.035;
        particle.life -= particle.decay;

        ctx.globalAlpha = Math.max(0, particle.life);
        ctx.fillStyle = particle.colour;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();

        if (particle.life <= 0) {
            fireworks.splice(index, 1);
        }
    });

    ctx.globalAlpha = 1;
}

function launchFireworks() {
    const interval = setInterval(() => {
        createFirework(
            Math.random() * canvas.width,
            Math.random() * canvas.height * 0.65
        );
    }, 250);

    timers.push(interval);

    setTimeout(() => {
        clearInterval(interval);
    }, 7000);
}

// SNOW

function resizeCanvas() {
    const ratio = window.devicePixelRatio || 1;

    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function createSnow() {
    snowflakes = [];

    for (let i = 0; i < 100; i++) {
        snowflakes.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            radius: Math.random() * 2.2 + 0.5,
            speed: Math.random() * 1.1 + 0.3,
            drift: Math.random() * 0.6 - 0.3
        });
    }
}

function animateSnow() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    snowflakes.forEach(flake => {
        flake.y += flake.speed;
        flake.x += flake.drift;

        if (flake.y > window.innerHeight) {
            flake.y = -5;
            flake.x = Math.random() * window.innerWidth;
        }

        if (flake.x > window.innerWidth) flake.x = 0;
        if (flake.x < 0) flake.x = window.innerWidth;

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        ctx.fill();
    });

    animateFireworks();
    requestAnimationFrame(animateSnow);
}

// RESET

function resetExperience() {
    timers.forEach(timer => {
        clearTimeout(timer);
        clearInterval(timer);
    });

    timers = [];
    fireworks = [];
    running = false;

    experience.classList.add("hidden");
    hero.classList.remove("hidden");
    diagnostics.innerHTML = "";
    countdown.textContent = "";
    gift.classList.add("hidden");
    reveal.classList.add("hidden");
    launchButton.disabled = false;
    launchButton.style.opacity = "1";
}

// MAIN EXPERIENCE

async function startExperience() {
    if (running) return;

    running = true;
    launchButton.disabled = true;
    launchButton.style.opacity = "0.5";

    playBells();

    experience.classList.remove("hidden");

    experience.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    await sleep(500);

    await runDiagnostics();

    await sleep(500);

    await runCountdown();

    // THE CHRISTMAS PRESENT

    gift.classList.remove("hidden");
    playBells();

    await sleep(3000);

    // THE BIG REVEAL

    gift.classList.add("hidden");
    playExplosion();
    launchFireworks();

    await sleep(900);

    reveal.classList.remove("hidden");

    playBells();

    reveal.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    running = false;
    launchButton.disabled = false;
    launchButton.style.opacity = "1";
}

// BUTTONS

launchButton.addEventListener("click", startExperience);

replayButton.addEventListener("click", () => {
    resetExperience();

    setTimeout(() => {
        startExperience();
    }, 200);
});

soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;

    soundToggle.textContent = soundEnabled
        ? "🔊 SOUND ON"
        : "🔇 SOUND OFF";

    if (soundEnabled) playBells();
});

// INITIALISE

window.addEventListener("resize", () => {
    resizeCanvas();
    createSnow();
});

resizeCanvas();
createSnow();
animateSnow();
