// Constants and Variables
const buttonColors = ["green", "red", "yellow", "blue"];
let gamePattern = [];
let userClickedPattern = [];
let started = false;
let level = 0;
let highScore = localStorage.getItem("simonHighScore") || 0;

// Audio Files
const sounds = {
    green: new Audio("https://s3.amazonaws.com/freecodecamp/simonSound1.mp3"),
    red: new Audio("https://s3.amazonaws.com/freecodecamp/simonSound2.mp3"),
    yellow: new Audio("https://s3.amazonaws.com/freecodecamp/simonSound3.mp3"),
    blue: new Audio("https://s3.amazonaws.com/freecodecamp/simonSound4.mp3"),
    wrong: new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg") // More reliable sound URL
};

// DOM Elements
const levelTitle = document.getElementById("level-title");
const currentLevelDisplay = document.getElementById("current-level");
const highScoreDisplay = document.getElementById("high-score");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");
const gameOverModal = document.getElementById("game-over-modal");
const finalScoreDisplay = document.getElementById("final-score");
const darkModeToggle = document.getElementById("dark-mode-toggle");

// Initialize Displays
highScoreDisplay.textContent = highScore;

// --- Game Logic ---

// Start Game
function startGame() {
    if (!started) {
        started = true;
        level = 0;
        gamePattern = [];
        gameOverModal.classList.add("hidden");
        nextSequence();
    }
}

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

// Detect Keypress to Start
document.addEventListener("keydown", function() {
    if (!started) {
        startGame();
    }
});

// User Click Handler
document.querySelectorAll(".btn").forEach(btn => {
    btn.addEventListener("click", function() {
        if (!started) return;

        const userChosenColor = this.id;
        userClickedPattern.push(userChosenColor);

        playSound(userChosenColor);
        animatePress(userChosenColor);

        checkAnswer(userClickedPattern.length - 1);
    });
});

function nextSequence() {
    userClickedPattern = [];
    level++;
    currentLevelDisplay.textContent = level;
    levelTitle.textContent = `Level ${level}`;

    const randomNumber = Math.floor(Math.random() * 4);
    const randomChosenColor = buttonColors[randomNumber];
    gamePattern.push(randomChosenColor);

    // Playback sequence
    playSequence();
}

async function playSequence() {
    // Disable clicks during playback
    document.querySelector(".simon-board").style.pointerEvents = "none";
    
    for (let i = 0; i < gamePattern.length; i++) {
        const color = gamePattern[i];
        await sleep(400); // Initial gap
        flashButton(color);
        playSound(color);
        await sleep(400); // Wait for flash to be meaningful
    }

    // Re-enable clicks after a final short delay
    await sleep(200);
    document.querySelector(".simon-board").style.pointerEvents = "auto";
}

function checkAnswer(currentLevel) {
    if (gamePattern[currentLevel] === userClickedPattern[currentLevel]) {
        if (userClickedPattern.length === gamePattern.length) {
            setTimeout(function() {
                nextSequence();
            }, 1000);
        }
    } else {
        gameOver();
    }
}

function gameOver() {
    playSound("wrong");
    document.body.classList.add("game-over");
    levelTitle.textContent = "Game Over!";
    
    // Update High Score
    if (level > highScore) {
        highScore = level;
        localStorage.setItem("simonHighScore", highScore);
        highScoreDisplay.textContent = highScore;
    }

    finalScoreDisplay.textContent = level;
    gameOverModal.classList.remove("hidden");

    setTimeout(function() {
        document.body.classList.remove("game-over");
    }, 200);

    startOver();
}

function startOver() {
    level = 0;
    gamePattern = [];
    started = false;
}

// --- Helper Functions ---

function playSound(name) {
    if (sounds[name]) {
        sounds[name].currentTime = 0;
        sounds[name].play().catch(e => console.log("Audio play failed:", e));
    }
}

function animatePress(currentColor) {
    const btn = document.getElementById(currentColor);
    btn.classList.add("pressed");
    setTimeout(function() {
        btn.classList.remove("pressed");
    }, 100);
}

function flashButton(color) {
    const btn = document.getElementById(color);
    btn.classList.add("pressed");
    setTimeout(() => {
        btn.classList.remove("pressed");
    }, 300);
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Dark Mode Toggle
darkModeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const icon = darkModeToggle.querySelector(".icon");
    icon.textContent = document.body.classList.contains("dark-mode") ? "🌙" : "☀️";
});
