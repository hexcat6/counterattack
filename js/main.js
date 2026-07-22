const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
var font = new FontFace("goosefoot","url(./font/goosefoot.ttf)");
font.load().then((font) => {
    document.fonts.add(font);
    ctx.font="16px goosefoot";
});

const pp = new player(10, 3, 1, 0.9, 0.9, 1.5, 0, 15, "pyroknight");

const map = new world(
    [
        [
            ["g", "g", "g",],
            ["g", "g", "g",],
            ["g", "g", "g",]
        ]
    ]
);

var rain = new particleSystem("#3d6599", 2000, 0, 0, 5, level1.width, level1.height, 1, 0, 0, -0.05, 100);


function update() {
    
}

function draw() {

}

function gameover() {

    return false;
}

function loop() {
    if (loopTimer <= 0) {
        levelChange();
    }

    if (entities.length == 1) {
        level++;
        levelChange();
    }
    if (gameover()) return;
    tick(performance.now());// calculate delta time
    update();
    draw();
    window.requestAnimationFrame(loop);
}