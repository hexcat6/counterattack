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
        this.slashParticle = null;
        this.attackCooldown = 0;
        this.maxHealth = 300;
        this.health = this.maxHealth;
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
        this.attackCooldown = Math.max(0, this.attackCooldown - deltaTime);
        if (this.slashParticle) {
            this.slashParticle.update();
            if (this.slashParticle.particles.length === 0) {
                this.slashParticle = null; // Clear the particle when done
            }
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
            this.ax = Math.cos((this.angle-90) * Math.PI / 180.0);
            this.ay = Math.sin((this.angle-90) * Math.PI / 180.0);
        }
        if (input.includes("s")) {
            this.ay = Math.sin((this.angle+90) * Math.PI / 180.0);
            this.ax = Math.cos((this.angle+90) * Math.PI / 180.0);
        }
        if (input.includes("e")) {
            this.attack(-90)
        }

        let grounded = false;
        world.area(this, "tslpfbdgmxuc").forEach(voxel => {
            if (this.grounded(voxel)) {
                grounded = true;
            }
        });
        
        if (!grounded) {
            this.az -= 0.1 * deltaTime;// Apply gravity with deltaTime
        } else {
            this.az = 0;// Reset vertical velocity if grounded
        }
        if (input.includes(" ") && grounded) {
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

        var voxels = world.area(this, "tslpfbdgmxuc", 3);// voxels in surrounding area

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

        this.ax = 0;this.ay = 0;//this.az = 0;

        if(this.health <= 0) {
            levelChange();
        }
    }

    draw(ctx) {
        // 50 is the center of the canvas
        // -12 is one block down
        // 180 is the angle to face the player away from the camera
        super.draw(ctx, 50, 37.5, -12, (this.aangle*25));
        ctx.save();
        ctx.translate(50, 37.5-12); // Center the player on the canvas
        ctx.fillStyle = "#2e222f";
        ctx.fillRect(-10, 5, 20, 2);// Health bar background
        if (this.health/this.maxHealth < 0.25) {
            ctx.fillStyle = "#993d41";
        } else if (this.health/this.maxHealth < 0.5) {
            ctx.fillStyle = "#cd683d";
        } else if (this.health/this.maxHealth < 0.75) {
            ctx.fillStyle = "#fbb954";
        } else {
            ctx.fillStyle = "#a9b2a2";
        }
        ctx.fillRect(-10, 5, 20 * (this.health / this.maxHealth), 2);// health bar foregound
        ctx.restore();
    }

    attack(angle) {
        if (this.attackCooldown <= 0) {
            this.attackCooldown = 30; // Reset cooldown
            this.slashParticle = new slash(this.x, this.y, this.z+1, angle+this.angle, -1);
            // new sound("hit", "local", false, this.x, this.y, this.z).play();
        }
    }

    takeDamage(damage) {
        this.health += damage;
        this.health = Math.max(0, this.health);
    }

    isDead() {
        return this.health <= 0;
    }
}
