var screen = "start";// = start, game, death, win
const startMusic = new sound("Intro-Armoury", "global", true);
// const click = new sound("click", "global").setVolume(1);

function play() {
    const playButton = document.getElementById('play');
    playButton.style.display = 'none'; // Hide the play button
    startMusic.play();
    // Cycle through title images 1..6, waiting 1s between each, then start game
    var i = 1;
    // show first immediately
    var image = createImage(`./img/title${i}.png`);
    image.onload = function() {
        ctx.drawImage(image, 0, 0, 150, 100);
    };
    i++;

    var interval = setInterval(() => {
        if (i > 6) {
            clearInterval(interval);
            screen = "game";
            loop();
            return;
        }
        image = createImage(`./img/title${i}.png`);
        image.onload = function() {
            ctx.drawImage(image, 0, 0, 150, 100);
        };
        i++;
    }, 2000);
}

function reset() {
    const resetButton = document.getElementById('reset');
    resetButton.style.display = 'none'; // Hide the reset button
    screen = "game";
    level = 0;
    // startMusic.stop();
    // click.play();
    levelChange();
    loop();
}

function menu(ctx) {
    if (screen !== "game") {
        if (screen === "start") {
            const playButton = document.getElementById('play');
            playButton.style.display = 'flex'; // Hide the play button
        } else {
            const resetButton = document.getElementById('reset');
            resetButton.style.display = 'flex'; // Show the reset button
        }
        // startMusic.setVolume(0.1).play(); // Play the start music
        // music.forEach(sound => {
        //     sound.stop();
        // });
        const background = new Image();
        background.src = `./img/title.png`;
        background.onload = function() {
            ctx.drawImage(background, 0, 0, 150, 100);
        };
    }
}

