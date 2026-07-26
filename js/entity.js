var entities = [];

class entity extends spritestack {
    constructor(name, sideLength, x, y, z, w, h, d, angle) {
        super(name, sideLength);
        this.x = x;this.w = w;
        this.y = y;this.h = h;
        this.z = z;this.d = d;
        this.angle = angle;
        entities.push(this);
    }

    draw(ctx, x, y, z, angle) {
        super.draw(ctx, x, y, z, angle);
    }

    takeDamage(damage) {
        this.health += damage;
        this.health = Math.max(0, this.health);
        if (this.health == 0) {
            this.health = 0;
            // Remove entity from the game
            const index = entities.indexOf(this);
            if (index > -1) {
                entities.splice(index, 1);
            }
        }
    }

    static update(player, world) {
        entities.forEach(entity => {
            entity.update(player, world);
        });
    }
}



class clone extends entity {
    // Makes enemy?
    constructor(x, y, z) {
        super("clone", 16, x, y, z, 1, 1, 1.5, 0);
        this.ax = 0; this.ay = 0; this.az = 0;
        this.vx = 0; this.vy = 0; this.vz = 0;
        this.attackCooldown = 0; // Cooldown for attack
        this.slashParticle = null;
        this.maxHealth = 100;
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

    attack(distance, targetAngle) {
        // If player is in range attack it
        const range = 1;
        const attackSpeed = 60;
        const damage = 10;
        if (this.attackCooldown <= 0) {
            if (distance < range && Math.abs(targetAngle) < 45) {
                this.attackCooldown = attackSpeed;
                // this.slashParticle = new slash(this.x, this.y, this.z+1, this.angle-90, -1);
                // new sound("hit", "local", false, this.x, this.y, this.z).play();
            }
        }
    }

    update(player, world) {
        this.attackCooldown = Math.max(0, this.attackCooldown - deltaTime);
        const turningRate = 2;
        
        if (this.slashParticle) {
            this.slashParticle.update();
            if (this.slashParticle.particles.length === 0) {
                this.slashParticle = null;
            }
        }

        // Calculate angle to player (90 degree offset to match sprite orientation)
        const targetAngle = (Math.atan2(player.y - this.y, player.x - this.x) * 180 / Math.PI) + 90;
        const distance = Math.sqrt((this.x - player.x)**2 + (this.y - player.y)**2);
        // Normalize angles to -180 to 180 range
        let currentAngle = this.angle % 360;
        if (currentAngle > 180) currentAngle -= 360;
        if (currentAngle < -180) currentAngle += 360;
        
        let angleDiff = targetAngle - currentAngle;
        if (angleDiff > 180) angleDiff -= 360;
        if (angleDiff < -180) angleDiff += 360;
        
        // Smooth rotation
        if (Math.abs(angleDiff) > 1) {
            this.angle += Math.sign(angleDiff) * turningRate * deltaTime;
        }

        this.attack(distance, angleDiff);

        // Movement code remains the same
        if (distance > 1 && distance < 5) {
            this.ax = Math.cos((this.angle-90) * Math.PI / 180.0);
            this.ay = Math.sin((this.angle-90) * Math.PI / 180.0);
        } else {
            this.ax = 0;
            this.ay = 0;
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
        
        
        // Increases velocity
        this.vx += this.ax;
        this.vy += this.ay;
        this.vz += this.az;

        this.vx /= 12*2;// friction
        this.vy /= 12*2;
        this.vz /= 12*2;

        var voxels = world.area(this, voxelCharacters, 1);// voxels in surrounding area

        // moves guy (s=vt)
        this.x += this.vx * deltaTime;
        // collision detection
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

    draw(ctx, x, y, z, angle) {
        super.draw(ctx, x, y, z, angle + this.angle);
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y-z-20)); // Center the player on the canvas
        ctx.fillStyle = "#2e222f";
        ctx.fillRect(-10, 0, 20, 2);// Health bar background
        if (this.health/this.maxHealth < 0.25) {
            ctx.fillStyle = "#993d41";
        } else if (this.health/this.maxHealth < 0.5) {
            ctx.fillStyle = "#cd683d";
        } else if (this.health/this.maxHealth < 0.75) {
            ctx.fillStyle = "#fbb954";
        } else {
            ctx.fillStyle = "#a9b2a2";
        }
        ctx.fillRect(-10, 0, 20 * (this.health / this.maxHealth), 2);// health bar foregound
        ctx.restore();
    }
}

class scientist extends entity {
    // Makes enemy?
    constructor(x, y, z) {
        super("scientist", 16, x, y, z, 1, 1, 1.5, 0);
        this.ax = 0; this.ay = 0; this.az = 0;
        this.vx = 0; this.vy = 0; this.vz = 0;
        this.attackCooldown = 0; // Cooldown for attack
        this.slashParticle = null;
        this.maxHealth = 100;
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

    attack(distance, targetAngle) {
        // If player is in range attack it
        const range = 1;
        const attackSpeed = 60;
        const damage = 10;
        if (this.attackCooldown <= 0) {
            if (distance < range && Math.abs(targetAngle) < 45) {
                this.attackCooldown = attackSpeed;
                // this.slashParticle = new slash(this.x, this.y, this.z+1, this.angle-90, -1);
                // new sound("hit", "local", false, this.x, this.y, this.z).play();
            }
        }
    }

    update(player, world) {
        this.attackCooldown = Math.max(0, this.attackCooldown - deltaTime);
        const turningRate = 2;
        
        if (this.slashParticle) {
            this.slashParticle.update();
            if (this.slashParticle.particles.length === 0) {
                this.slashParticle = null;
            }
        }

        // Calculate angle to player (90 degree offset to match sprite orientation)
        const targetAngle = (Math.atan2(player.y - this.y, player.x - this.x) * 180 / Math.PI) + 90;
        const distance = Math.sqrt((this.x - player.x)**2 + (this.y - player.y)**2);
        // Normalize angles to -180 to 180 range
        let currentAngle = this.angle % 360;
        if (currentAngle > 180) currentAngle -= 360;
        if (currentAngle < -180) currentAngle += 360;
        
        let angleDiff = targetAngle - currentAngle;
        if (angleDiff > 180) angleDiff -= 360;
        if (angleDiff < -180) angleDiff += 360;
        
        // Smooth rotation
        if (Math.abs(angleDiff) > 1) {
            this.angle += Math.sign(angleDiff) * turningRate * deltaTime;
        }

        this.attack(distance, angleDiff);

        // Movement code remains the same
        if (distance > 1 && distance < 5) {
            this.ax = Math.cos((this.angle-90) * Math.PI / 180.0);
            this.ay = Math.sin((this.angle-90) * Math.PI / 180.0);
        } else {
            this.ax = 0;
            this.ay = 0;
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
        
        
        // Increases velocity
        this.vx += this.ax;
        this.vy += this.ay;
        this.vz += this.az;

        this.vx /= 12*2;// friction
        this.vy /= 12*2;
        this.vz /= 12*2;

        var voxels = world.area(this, voxelCharacters, 1);// voxels in surrounding area

        // moves guy (s=vt)
        this.x += this.vx * deltaTime;
        // collision detection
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

    draw(ctx, x, y, z, angle) {
        super.draw(ctx, x, y, z, angle + this.angle);
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y-z-20)); // Center the player on the canvas
        ctx.fillStyle = "#2e222f";
        ctx.fillRect(-10, 0, 20, 2);// Health bar background
        if (this.health/this.maxHealth < 0.25) {
            ctx.fillStyle = "#993d41";
        } else if (this.health/this.maxHealth < 0.5) {
            ctx.fillStyle = "#cd683d";
        } else if (this.health/this.maxHealth < 0.75) {
            ctx.fillStyle = "#fbb954";
        } else {
            ctx.fillStyle = "#a9b2a2";
        }
        ctx.fillRect(-10, 0, 20 * (this.health / this.maxHealth), 2);// health bar foregound
        ctx.restore();
    }
}

class general extends entity {
    // Makes enemy?
    constructor(x, y, z) {
        super("general", 16, x, y, z, 1, 1, 1.5, 0);
        this.ax = 0; this.ay = 0; this.az = 0;
        this.vx = 0; this.vy = 0; this.vz = 0;
        this.attackCooldown = 0; // Cooldown for attack
        this.slashParticle = null;
        this.maxHealth = 100;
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

    attack(distance, targetAngle) {
        // If player is in range attack it
        const range = 1;
        const attackSpeed = 60;
        const damage = 10;
        if (this.attackCooldown <= 0) {
            if (distance < range && Math.abs(targetAngle) < 45) {
                this.attackCooldown = attackSpeed;
                // this.slashParticle = new slash(this.x, this.y, this.z+1, this.angle-90, -1);
                // new sound("hit", "local", false, this.x, this.y, this.z).play();
            }
        }
    }

    update(player, world) {
        this.attackCooldown = Math.max(0, this.attackCooldown - deltaTime);
        const turningRate = 2;
        
        if (this.slashParticle) {
            this.slashParticle.update();
            if (this.slashParticle.particles.length === 0) {
                this.slashParticle = null;
            }
        }

        // Calculate angle to player (90 degree offset to match sprite orientation)
        const targetAngle = (Math.atan2(player.y - this.y, player.x - this.x) * 180 / Math.PI) + 90;
        const distance = Math.sqrt((this.x - player.x)**2 + (this.y - player.y)**2);
        // Normalize angles to -180 to 180 range
        let currentAngle = this.angle % 360;
        if (currentAngle > 180) currentAngle -= 360;
        if (currentAngle < -180) currentAngle += 360;
        
        let angleDiff = targetAngle - currentAngle;
        if (angleDiff > 180) angleDiff -= 360;
        if (angleDiff < -180) angleDiff += 360;
        
        // Smooth rotation
        if (Math.abs(angleDiff) > 1) {
            this.angle += Math.sign(angleDiff) * turningRate * deltaTime;
        }

        this.attack(distance, angleDiff);

        // Movement code remains the same
        if (distance > 1 && distance < 5) {
            this.ax = Math.cos((this.angle-90) * Math.PI / 180.0);
            this.ay = Math.sin((this.angle-90) * Math.PI / 180.0);
        } else {
            this.ax = 0;
            this.ay = 0;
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
        
        
        // Increases velocity
        this.vx += this.ax;
        this.vy += this.ay;
        this.vz += this.az;

        this.vx /= 12*2;// friction
        this.vy /= 12*2;
        this.vz /= 12*2;

        var voxels = world.area(this, voxelCharacters, 1);// voxels in surrounding area

        // moves guy (s=vt)
        this.x += this.vx * deltaTime;
        // collision detection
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

    draw(ctx, x, y, z, angle) {
        super.draw(ctx, x, y, z, angle + this.angle);
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y-z-20)); // Center the player on the canvas
        ctx.fillStyle = "#2e222f";
        ctx.fillRect(-10, 0, 20, 2);// Health bar background
        if (this.health/this.maxHealth < 0.25) {
            ctx.fillStyle = "#993d41";
        } else if (this.health/this.maxHealth < 0.5) {
            ctx.fillStyle = "#cd683d";
        } else if (this.health/this.maxHealth < 0.75) {
            ctx.fillStyle = "#fbb954";
        } else {
            ctx.fillStyle = "#a9b2a2";
        }
        ctx.fillRect(-10, 0, 20 * (this.health / this.maxHealth), 2);// health bar foregound
        ctx.restore();
    }
}

class mutant extends entity {
    // Makes enemy?
    constructor(x, y, z) {
        super("mutant", 16, x, y, z, 1, 1, 1.5, 0);
        this.ax = 0; this.ay = 0; this.az = 0;
        this.vx = 0; this.vy = 0; this.vz = 0;
        this.attackCooldown = 0; // Cooldown for attack
        this.slashParticle = null;
        this.maxHealth = 100;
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

    attack(distance, targetAngle) {
        // If player is in range attack it
        const range = 1;
        const attackSpeed = 60;
        const damage = 10;
        if (this.attackCooldown <= 0) {
            if (distance < range && Math.abs(targetAngle) < 45) {
                this.attackCooldown = attackSpeed;
                // this.slashParticle = new slash(this.x, this.y, this.z+1, this.angle-90, -1);
                // new sound("hit", "local", false, this.x, this.y, this.z).play();
            }
        }
    }

    update(player, world) {
        this.attackCooldown = Math.max(0, this.attackCooldown - deltaTime);
        const turningRate = 2;
        
        if (this.slashParticle) {
            this.slashParticle.update();
            if (this.slashParticle.particles.length === 0) {
                this.slashParticle = null;
            }
        }

        // Calculate angle to player (90 degree offset to match sprite orientation)
        const targetAngle = (Math.atan2(player.y - this.y, player.x - this.x) * 180 / Math.PI) + 90;
        const distance = Math.sqrt((this.x - player.x)**2 + (this.y - player.y)**2);
        // Normalize angles to -180 to 180 range
        let currentAngle = this.angle % 360;
        if (currentAngle > 180) currentAngle -= 360;
        if (currentAngle < -180) currentAngle += 360;
        
        let angleDiff = targetAngle - currentAngle;
        if (angleDiff > 180) angleDiff -= 360;
        if (angleDiff < -180) angleDiff += 360;
        
        // Smooth rotation
        if (Math.abs(angleDiff) > 1) {
            this.angle += Math.sign(angleDiff) * turningRate * deltaTime;
        }

        this.attack(distance, angleDiff);

        // Movement code remains the same
        if (distance > 1 && distance < 5) {
            this.ax = Math.cos((this.angle-90) * Math.PI / 180.0);
            this.ay = Math.sin((this.angle-90) * Math.PI / 180.0);
        } else {
            this.ax = 0;
            this.ay = 0;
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
        
        
        // Increases velocity
        this.vx += this.ax;
        this.vy += this.ay;
        this.vz += this.az;

        this.vx /= 12*2;// friction
        this.vy /= 12*2;
        this.vz /= 12*2;

        var voxels = world.area(this, voxelCharacters, 1);// voxels in surrounding area

        // moves guy (s=vt)
        this.x += this.vx * deltaTime;
        // collision detection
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

    draw(ctx, x, y, z, angle) {
        super.draw(ctx, x, y, z, angle + this.angle);
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y-z-20)); // Center the player on the canvas
        ctx.fillStyle = "#2e222f";
        ctx.fillRect(-10, 0, 20, 2);// Health bar background
        if (this.health/this.maxHealth < 0.25) {
            ctx.fillStyle = "#993d41";
        } else if (this.health/this.maxHealth < 0.5) {
            ctx.fillStyle = "#cd683d";
        } else if (this.health/this.maxHealth < 0.75) {
            ctx.fillStyle = "#fbb954";
        } else {
            ctx.fillStyle = "#a9b2a2";
        }
        ctx.fillRect(-10, 0, 20 * (this.health / this.maxHealth), 2);// health bar foregound
        ctx.restore();
    }
}



//Archer code, might need if want ranged?
/*class archer extends entity {
    constructor(x, y, z) {
        super("archer", 15, x, y, z, 1, 1, 1.5, 0);
        this.attackCooldown = 0; // Cooldown for attack
        this.arrow = null;
        this.maxHealth = 50;
        this.health = this.maxHealth;
    }

    draw(ctx, x, y, z, angle) {
        super.draw(ctx, x, y, z, angle + this.angle + 180);
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y-z-20)); // Center the player on the canvas
        ctx.fillStyle = "#2e222f";
        ctx.fillRect(-10, 0, 20, 2);// Health bar background
        if (this.health/this.maxHealth < 0.25) {
            ctx.fillStyle = "#993d41";
        } else if (this.health/this.maxHealth < 0.5) {
            ctx.fillStyle = "#cd683d";
        } else if (this.health/this.maxHealth < 0.75) {
            ctx.fillStyle = "#fbb954";
        } else {
            ctx.fillStyle = "#a9b2a2";
        }
        ctx.fillRect(-10, 0, 20 * (this.health / this.maxHealth), 2);// health bar foregound
        ctx.restore();
    }

    isPointInsideAABB(point, box) {
        return  point.x > box.x &&
                point.x < box.x + box.w &&
                point.y > box.y &&
                point.y < box.y + box.h &&
                point.z > box.z &&
                point.z < box.z + box.d;
    }

    update(player, world) {
        this.attackCooldown = Math.max(0, this.attackCooldown - deltaTime);
        const turningRate = 1;

        const targetAngle = (Math.atan2(player.y - this.y, player.x - this.x) * 180 / Math.PI) + 90;
        const distance = Math.sqrt((this.x - player.x)**2 + (this.y - player.y)**2);
        // Normalize angles to -180 to 180 range
        let currentAngle = this.angle % 360;
        if (currentAngle > 180) currentAngle -= 360;
        if (currentAngle < -180) currentAngle += 360;
        
        let angleDiff = targetAngle - currentAngle;
        if (angleDiff > 180) angleDiff -= 360;
        if (angleDiff < -180) angleDiff += 360;
        
        // Smooth rotation
        if (Math.abs(angleDiff) > 1) {
            this.angle += Math.sign(angleDiff) * turningRate * deltaTime;
        }

        this.attack(player);

        if (this.arrow) {
            this.arrow.update();
            if (this.arrow.particles.length === 0) {
                this.arrow = null; // Remove arrow if it's dead
            }
        }
    }


    attack(player) {
        // If player is in range attack it
        const range = 10;
        const attackSpeed = 60*3;
        const damage = -1;
        if (this.attackCooldown <= 0) {
            const distance = Math.sqrt((this.x - player.x)**2 + (this.y - player.y)**2);
            if (distance < range) {
                this.attackCooldown = attackSpeed;
                this.arrow = new arrow(this.x, this.y, this.z+1, this.angle-90, damage);
                var shoot = new sound("shoot", "local", false, this.x, this.y, this.z).setVolume(1, player);
                shoot.play();
            }
        }
    }

    // Similar methods to knight can be implemented here
}
*/


class count extends clone {
    constructor(x, y, z) {
        super(x, y, z);
        this.name = "count";
        this.maxHealth = 250;
        this.health = this.maxHealth;
        for (let i = 0; i < this.imageCount; i++) {
            var img = new Image();
            img.src = `./img/${this.name}/${i}.png`;
            this.images[i] = img;
        }
        if (this.health = 0) {
            gameWon = true;
        }
    }
}