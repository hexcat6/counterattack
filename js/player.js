function createImage(url) {
    var img = new Image();
    img.src = url;
    return img;
}

const voxelCharacters = "tbxjJpABCD*()_123456789cdifsST`lrRgG!@#$%^&eEmwFWhaHIkKLMnNoOPqQsSTuUv[{]";

class player extends spritestack {
    // x, y, width, height, depth, angle, name, sideLength
    constructor(x, y, z, w, h, d, angle, name, sideLength) {
        super(name, sideLength);
        this.x = x;this.vx = 0;this.ax = 0;
        this.y = y;this.vy = 0;this.ay = 0;
        this.z = z;this.vz = 0;this.az = 0;
        this.w = w;
        this.h = h;
        this.d = d;
        this.angle = 0;
        this.aangle = 0;// angle acceleration
        this.attackParticle = null;
        this.dashParticle = null;
        this.attackCooldown = 0;
        this.dashCooldown = 0;
        this.dead = false;
        this.maxHealth = 300;
        this.health = this.maxHealth;
        this.frameX = 0;
        this.frameY = 0;
        this.nextFrameAt = performance.now();
        this.frameDurations = {};
        this.frames = [// y, x
            [createImage(`./img/${this.name}.png`), createImage(`./img/${this.name}_idle.png`)],//idle animation
            [createImage(`./img/${this.name}_hurt.png`)],// hurt animation
            [createImage(`./img/${this.name}_walk_1.png`), createImage(`./img/${this.name}_walk_2.png`), createImage(`./img/${this.name}_walk_3.png`), createImage(`./img/${this.name}_walk_4.png`), createImage(`./img/${this.name}_walk_5.png`), createImage(`./img/${this.name}_walk_6.png`)],// walk animation
            [createImage(`./img/${this.name}_jump_1.png`), createImage(`./img/${this.name}_jump_2.png`), createImage(`./img/${this.name}_jump_3.png`)],// jump animation
            [createImage(`./img/${this.name}_dash.png`)],// dash frame
            [createImage(`./img/${this.name}_attack.png`)],// attack frame
            [createImage(`./img/${this.name}_death.png`)]// death frame
        ];
        this.idle = 0;
        this.hurt = 1;
        this.walk = 2;
        this.jump = 3;
        this.dash = 4;
        this.attacker = 5;
        this.death = 6; 
        this.frameDurations[this.idle] = 1000;
        this.frameDurations[this.hurt] = 500;
        this.frameDurations[this.walk] = 100;
        this.frameDurations[this.jump] = 200;
        this.frameDurations[this.dash] = 100;
        this.frameDurations[this.attacker] = 2000;
        this.frameDurations[this.death] = 1000;
    }

    grounded(voxel) {
        if (!(this.az < -10)) {
            voxel.x += 0.1;voxel.w -= 0.2;
            voxel.y += 0.1;voxel.h -= 0.2;
        }

        voxel.cx = voxel.x + voxel.w * 0.5;
        voxel.cy = voxel.y + voxel.h * 0.5;
        voxel.cz = voxel.z + voxel.d * 0.5;
      
        this.cx = this.x + this.w * 0.5;
        this.cy = this.y + this.h * 0.5;
        this.cz = this.z + this.d * 0.5;
      
        var dx = this.cx - voxel.cx;// x difference between centers
        var dy = this.cy - voxel.cy;// y difference between centers
        var dz = this.cz - voxel.cz;// z difference between centers
      
        var aw = (this.w + voxel.w) * 0.5;// average width
        var ah = (this.h + voxel.h) * 0.5;// average height
        var ad = (this.d + voxel.d) * 0.5;// average depth
      
        /* If either distance is greater than the average dimension there is no collision. */
        if (Math.abs(dx) > aw || Math.abs(dy) > ah || Math.abs(dz) > ad) return false;
        if ((Math.abs(dz / voxel.d) > Math.abs(dx / voxel.w)) && (Math.abs(dz / voxel.d) > Math.abs(dy / voxel.h))) {
            if (dz > 0) {
                return true;
            }
        }
        return false;
    }

    update(input, world) {
        const now = performance.now();
        let nextState = this.frameY;

        if (this.dead) {
            nextState = this.death;
        } else if (input.includes("e") && this.attackCooldown <= 0) {
            this.attack(-90);
            nextState = this.attacker;
        } else if ((input.includes("q") && this.dashCooldown <= 0)) {
            if (this.ax === 0 && this.ay === 0) {
                this.ax += Math.cos((this.angle - 90) * Math.PI / 180.0);
                this.ay += Math.sin((this.angle - 90) * Math.PI / 180.0);
            }
            this.ax *= 20;
            this.ay *= 20;
            this.dashCooldown = 60;
            nextState = this.dash;
            new sound("spark").play();
        } else if (this.frameY === this.dash && now < this.nextFrameAt) {
            this.dashParticle = new sparcks(this.x, this.y, this.z, this.vx, this.vy, this.vz);
            nextState = this.dash;
        } else if (this.frameY === this.attacker && now < this.nextFrameAt) {
            nextState = this.attacker;
        } else if (this.frameY === this.hurt && now < this.nextFrameAt) {
            nextState = this.hurt;
        } else if (input.includes(" ") || this.az) {
            nextState = this.jump;
        } else if (input.includes("w") || input.includes("s")) {
            nextState = this.walk;
        } else {
            nextState = this.idle;
        }

        if (nextState !== this.frameY) {
            this.frameY = nextState;
            this.frameX = 0;
            this.nextFrameAt = now + this.frameDurations[nextState];
        }

        this.attackCooldown = Math.max(0, this.attackCooldown - deltaTime);
        this.dashCooldown = Math.max(0, this.dashCooldown - deltaTime);

        if (this.dead) {
            this.ax = 0;
            this.ay = 0;
            this.az = 0;
            this.vx = 0;
            this.vy = 0;
            this.vz = 0;
        }
        const turningRate = 2; // Degrees per update
        this.aangle = 0;
        if (input.includes("a")) {
            this.aangle -= turningRate;
        }
        if (input.includes("d")) {
            this.aangle += turningRate;
        }
        this.angle += this.aangle*deltaTime; // Update angle based on input

        if (input.includes("w")) {
            this.ax += Math.cos((this.angle-90) * Math.PI / 180.0);
            this.ay += Math.sin((this.angle-90) * Math.PI / 180.0);
        }
        if (input.includes("s")) {
            this.ay += Math.sin((this.angle+90) * Math.PI / 180.0);
            this.ax += Math.cos((this.angle+90) * Math.PI / 180.0);
        }
        if (input.includes("e")) {
            this.attack(-90);
        }

        let grounded = false;
        world.area(this, voxelCharacters).forEach(voxel => {
            if (this.grounded(voxel)) {
                grounded = true;
            }
        });
        
        if (!grounded) {
            this.az -= 0.1 * deltaTime;// Apply gravity with deltaTime
        } else {
            this.az = 0;// Reset vertical velocity if grounded
        }
        if (!this.dead && input.includes(" ") && grounded) {
            // let jump = new sound("jump", "global");
            // jump.setVolume(0.1);
            // jump.play();
            this.az += 1.5; // Jump only if grounded
        }
        
        this.vx += this.ax;
        this.vy += this.ay;
        this.vz += this.az;

        // magic numbers for friction
        this.vx /= 12; // Ground Friction
        this.vy /= 12; // Ground Friction
        this.vz /= 12; // Air Friction

        var voxels = world.area(this, voxelCharacters, 3);// voxels in surrounding area

        let doors = world.area(this, "AB*(", 1);

        if (level < 3) {
            doors.forEach(door => {
                if (entities.length == 0) {
                    level++;
                    levelChange();
                    console.log("Level " + (level + 1));
                }
            });
        }
        else if (entities.length == 0) {
            console.log("Player class called boss fight");
            BossFight();
        }

        if (!this.dead) {
            this.x += this.vx * deltaTime;
            voxels.forEach(voxel => {
                if (world.aabb(this, voxel)) {
                    if (this.vx > 0) {
                        this.x = voxel.x - this.w;
                    } else {
                        this.x = voxel.x + voxel.w;
                    }
                }
            });

            this.y += this.vy * deltaTime;
            voxels.forEach(voxel => {
                if (world.aabb(this, voxel)) {
                    if (this.vy > 0) {
                        this.y = voxel.y - this.h;
                    } else {
                        this.y = voxel.y + voxel.h;
                    }
                }
            });

            this.z += this.vz * deltaTime;
            voxels.forEach(voxel => {
                if (world.aabb(this, voxel)) {
                    if (this.vz > 0) {
                        this.z = voxel.z - this.d;
                    } else {
                        this.z = voxel.z + voxel.d;
                    }
                }
            });
        }
        this.ax = 0;this.ay = 0;//this.az = 0;

        if (this.health <= 0 && !this.dead) {
            this.dead = true;
            this.frameY = this.death;
            this.frameX = 0;
            this.nextFrameAt = now + this.frameDurations[this.death];
        }
        if (this.dead && now >= this.nextFrameAt) {
            if (typeof levelChange === "function") {
                levelChange();
            }
        }

        if (now >= this.nextFrameAt) {
            this.frameX = (this.frameX + 1) % this.frames[this.frameY].length;
            this.nextFrameAt = now + this.frameDurations[this.frameY];
        }
    }

    draw(ctx) {
        // 50 is the center of the canvas
        // -12 is one block down
        // 180 is the angle to face the player away from the camera
        this.frameX = Math.max(0, Math.min(this.frames[this.frameY].length - 1, this.frameX));
        super.updateImage(this.frames[this.frameY][this.frameX]);
        super.draw(ctx, 75, 50, -16, (this.aangle*25));
        ctx.save();
        ctx.translate(75, 50-28); // Center the player on the canvas
        ctx.fillStyle = "#2b2b2b";
        ctx.fillRect(-10, 5, 20, 2);// Health bar background
        if (this.health/this.maxHealth < 0.25) {
            ctx.fillStyle = "#1a331d";
        } else if (this.health/this.maxHealth < 0.5) {
            ctx.fillStyle = "#387542";
        } else if (this.health/this.maxHealth < 0.75) {
            ctx.fillStyle = "#58b86a";
        } else {
            ctx.fillStyle = "#7aff95";
        }
        ctx.fillRect(-10, 5, 20 * (this.health / this.maxHealth), 2);// health bar foregound
        ctx.restore();
    }

    attack(angle) {
        if (this.dead) {
            return;
        }
        if (this.attackCooldown <= 0) {
            this.attackCooldown = 120; // Reset cooldown
            var sx = this.x + (Math.sin((-this.angle+160) * Math.PI / 180.0));// arm location
            var sy = this.y + (Math.cos((-this.angle+160) * Math.PI / 180.0));// arm location
            var ex = this.x + (Math.sin((-this.angle+180) * Math.PI / 180.0) * 5);
            var ey = this.y + (Math.cos((-this.angle+180) * Math.PI / 180.0) * 5);
            var ez = this.z + 1;
            new sound("thunder", "local", false, this.x, this.y, this.z).play();
            // var s = new sound(`Charge${Math.ceil(Math.random() * 5)}`, "local", false, this.x, this.y, this.z).play();
            this.attackParticle = new lightning(sx, sy, ez, ex, ey, ez);

        }
    }

    takeDamage(damage) {
        this.health += damage;
        this.health = Math.max(0, this.health);
        
        if (this.health <= 0) {
            this.dead = true;
            this.frameY = this.death;
            this.frameX = 0;
            this.nextFrameAt = performance.now() + this.frameDurations[this.death];
            return;
        }

        this.frameY = this.hurt;
        this.frameX = 0;
        this.nextFrameAt = performance.now() + this.frameDurations[this.hurt];
    }

    isDead() {
        return this.health <= 0;
    }
}
