const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
var font = new FontFace("goosefoot","url(./font/goosefoot.ttf)");
font.load().then((font) => {
    document.fonts.add(font);
    ctx.font="16px goosefoot";
});

const pp = new player(1, 1, 1, 0.9, 0.9, 1.5, 180, "cyborg3", 16);

const map = new world(
    [
        [
            ["t", "t", "t",],
            ["t", "t", "t",],
            ["t", "t", "t",]
        ]
    ]
);

var rain = new particleSystem("#3d6599", 2000, 0, 0, 5, map.width, map.height, 1, 0, 0, -0.05, 100);



var input = [];
const key = ["w", "a", "s", "d", " ", "e", "f"];

window.addEventListener('keydown', (event) => {
    if (event.repeat)
        return;
    if (key.indexOf(event.key) !== -1) {
        if (input.indexOf(event.key) === -1) {
            input.unshift(event.key)
        }
    }
}
);

window.addEventListener('keyup', (event) => {
    if (event.repeat)
        return;
    if (key.indexOf(event.key) !== -1 && input.indexOf(event.key) !== -1) {
        var index = input.indexOf(event.key)
        input.splice(index, 1)
    }
}
);

canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / (rect.right - rect.left) * canvas.width;
    const y = (event.clientY - rect.top) / (rect.bottom - rect.top) * canvas.height;
    const angle = Math.atan2((y - canvas.height / 2), (x - canvas.width / 2)) * 180 / Math.PI;
});

function update() {
    allParticals = [];
    pp.update(input, map);
    particleSystem.update();
    
    if (input.indexOf(" ") !== -1) {
        input.splice(input.indexOf(" "), 1);
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    map.draw(ctx, pp, [], allParticals);
    if (input.indexOf("f") !== -1) {
        ctx.fillText(`fps: ${getFPS()}`, 1, 10);
    }
}

function gameover() {

    return false;
}

function loop() {
    if (gameover()) return;
    tick(performance.now());// calculate delta time
    update();
    draw();
    window.requestAnimationFrame(loop);
}
loop();