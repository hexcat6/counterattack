var screen = "start";// = start, game, death, win
const startMusic = new sound("Intro-Armoury", "global", false);
const controlRoomStart = new sound("ControlRoomStart", "global", false);
const controlRoom = new sound("ControlRoom", "global", true);
const grandHallStart = new sound("GrandHallStart", "global", false);
const grandHall = new sound("GrandHall", "global", true);
const hangarStart = new sound("HangarStart", "global", false);
const hangar = new sound("ControlRoom", "global", true);
const hallway = new sound("Hallway", "global", true);

function play() {
    const playButton = document.getElementById('play');
    playButton.style.display = 'none'; // Hide the play button
    startMusic.play();
    // Cycle through title images 1..6, waiting 1s between each, then start game
    
    
    
    var i = 1;
    var intervalLength = 3000;
    const actions = () => {
        if (i == 3) {
            intervalLength = 5500;
        } else {
            intervalLength = 3000;
        }
        if (i > 6) {
            screen = "game";
            loop();
            return;
        }
        image = createImage(`./img/title${i}.png`);
        image.onload = function() {
            ctx.drawImage(image, 0, 0, 150, 100);
        };
        i++;

        setTimeout(actions, intervalLength);
    }
    actions();
}

function reset() {
    const resetButton = document.getElementById('reset');
    resetButton.style.display = 'none'; // Hide the reset button
    screen = "game";
    level = 0;
    pp.health = pp.maxHealth;
    levelChange();
    loop();
}

function menu(ctx) {
    if (screen !== "game") {
        const background = new Image();
        if (screen === "start") {
            const playButton = document.getElementById('play');
            playButton.style.display = 'flex'; // Hide the play button
            background.src = `./img/title.png`;
        } else if (screen === "death") {
            const resetButton = document.getElementById('reset');
            resetButton.style.display = 'flex'; // Show the reset button
            background.src = `./img/death.png`;
        } else if (screen === "win") {
            const resetButton = document.getElementById('reset');
            resetButton.style.display = 'flex'; // Show the reset button
            ctx.fillStyle = "#101e21";
            ctx.fillRect(0, 0, 150, 100);
            background.src = `./img/countdown.png`;
        }
        background.onload = function() {
            ctx.drawImage(background, 0, 0, 150, 100);
        };
    }
}

