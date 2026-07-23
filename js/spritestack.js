class spritestack {
    constructor(name, sideLength) {
        this.name = name;
        this.sideLength = sideLength;
        this.image = new Image().src = `./img/${this.name}/${i}.png`;
    }

    draw(ctx, x, y, z, angle, opacity=1) {
        if (!this.image) return;
        if (this.image.width > this.image.height) {
            // drawing horizontally
            for (let i = 0; i < this.image.width/this.sideLength; i++) {
                ctx.save();
                ctx.translate(x, y-i-z);
                ctx.rotate(angle*Math.PI/180.0);
                ctx.globalAlpha = opacity;
                ctx.mozImageSmoothingEnabled = false;
                ctx.imageSmoothingEnabled = false;
                ctx.drawImage(this.image, i*this.sideLength, 0, this.sideLength, this.sideLength, -(this.sideLength/2), -(this.sideLength/2), this.sideLength, this.sideLength);
                ctx.restore();
            }
        } else {
            // drawing vertically
            for (let i = 0; i < this.image.height/this.sideLength; i++) {
                ctx.save();
                ctx.translate(x, y-i-z);
                ctx.rotate(angle*Math.PI/180.0);
                ctx.mozImageSmoothingEnabled = false;
                ctx.imageSmoothingEnabled = false;
                ctx.drawImage(this.image, 0, i*this.sideLength, this.sideLength, this.sideLength, -(this.sideLength/2), -(this.sideLength/2), this.sideLength, this.sideLength);
                ctx.restore();
            }
        }
    }

    updateImage(image) {
        this.image = image;
    }
}