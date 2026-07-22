class spritestack {
    constructor(imageCount, name) {
        this.imageCount = imageCount;
        this.name = name;
        this.images = [];
        for (let i = 0; i < this.imageCount; i++) {
            var img = new Image();
            img.src = `./img/${this.name}/${i}.png`;
            this.images[i] = img;
        }
    }

    draw(ctx, x, y, z, angle, opacity=1) {
        for (let i = 0; i < this.imageCount; i++) {
            ctx.save();
            ctx.translate(x, y-i-z);
            ctx.rotate(angle*Math.PI/180.0);
            ctx.globalAlpha = opacity;
            ctx.mozImageSmoothingEnabled = false;
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(this.images[i], -(this.images[i].width/2), -(this.images[i].height/2));
            ctx.restore();
        }
    }
}