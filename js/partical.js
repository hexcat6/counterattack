var allParticals = [];
var particalSystems = [];
class particleSystem {
    constructor(colour, count, x, y, z, w, h, d, vx, vy, vz, lifetime) {
        this.colour = colour; // Color of the particles
        this.particles = [] // Array to hold active particles
        this.count = count; // Total number of particles
        this.x = x-0.5;this.vx = vx;this.w = w;
        this.y = y-0.5;this.vy = vy;this.h = h;
        this.z = z-0.5;this.vz = vz;this.d = d;
        this.lifetime = lifetime;
        this.particalOwnerID = Math.random().toString(36).substring(2, 15); // Unique ID for the particle system owner
        for (let i = 0; i < this.count; i++) {
            this.particles.push(this.newRandomPartical());
        }
        particalSystems.push(this);
    }

    isAlive(partical) {
        return partical.lifetime > 0;
    }

    update() {
        for (let i = 0; i < this.particles.length; i++) {
            this.particles[i].x += this.vx * deltaTime;
            this.particles[i].y += this.vy * deltaTime;
            this.particles[i].z += this.vz * deltaTime;
    
            this.particles[i].lifetime -= deltaTime;
            if (!this.isAlive(this.particles[i])) {
                this.particles[i] = this.newRandomPartical();
            }
            allParticals.push(this.particles[i]);
        };
    }
    
    newRandomPartical() {
        return {
            x: this.x + (Math.random() * this.w),
            y: this.y + (Math.random() * this.h),
            z: this.z + (Math.random() * this.d),
            colour: this.colour,
            lifetime: Math.random() * this.lifetime,
            particalOwnerID: this.particalOwnerID,
        };
    }

    static draw(ctx, colour, x, y, z) {
        ctx.fillStyle = colour;
        ctx.fillRect(x, y-z, 1, 1);
    }

    static isPointInsideAABB(point, box) {
        return  point.x > box.x &&
                point.x < box.x + box.w &&
                point.y > box.y &&
                point.y < box.y + box.h &&
                point.z > box.z &&
                point.z < box.z + box.d;
    }


    static update() {
        for (let i = 0; i < particalSystems.length; i++) {
            particalSystems[i].update();
        }
    }

    static del(particalOwnerID) {
        particalSystems.splice(particalSystems.findIndex(e => particalOwnerID == e.particalOwnerID), 1);
    }
}

class sparcks extends particleSystem {
    constructor(x, y, z, vx, vy, vz) {
        super("#85deff", 10, x, y, z, 1, 1, 1.5, vx, vy, vz, 60);
        this.particles = [];
        this.x = x;
        this.y = y;
        this.z = z;
        for (let i = 0; i < this.count; i++) {
            this.particles.push({
                x: this.x,
                y: this.y,
                z: this.z,
                colour: Math.random() < 0.5 ? "#85deff" : "#f2f2f2", // Random color for variation
                lifetime: Math.random() * 60,
                particalOwnerID: this.particalOwnerID,
            });
        }
    }

    update() {
        for (let i = 0; i < this.particles.length; i++) {
            this.particles[i].x += -this.vx + (((Math.random()*2)-1)*0.1) * deltaTime;
            this.particles[i].y += -this.vy + (((Math.random()*2)-1)*0.1) * deltaTime;
            this.particles[i].z += -this.vz + (((Math.random()*2)-1)*0.1) * deltaTime;
    
            this.particles[i].lifetime -= deltaTime;
            if (!this.isAlive(this.particles[i])) {
                this.particles.splice(i, 1);
            } else {
                allParticals.push(this.particles[i]);
            }
        }
        this.lifetime -= deltaTime;
        if (this.lifetime < 0) {
            particleSystem.del(this.particalOwnerID);
        }
    }

    
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function tri_wave(t) {// triangle wave
    const p = 0.2;// period
    const h = 0.5;// height
    return h*Math.abs(((t+0.05)/p)-Math.floor(((t+0.05)/p)+1/2))-(h/4);
}

class lightning extends particleSystem {
    constructor(sx, sy, sz, ex, ey, ez) {// start(xyz), end(xyz)
        super("#85deff", 1000, sx, sy, sz, 0, 0, 0, 0, 0, 0, 10);
        this.particles = [];
        this.x = sx;
        this.y = sy;
        this.z = sz;
        for (let i = 0; i < this.count; i++) {
            var t = i/this.count;
            this.particles.push({
                x: lerp(sx, ex, t) + tri_wave(t),
                y: lerp(sy, ey, t) + tri_wave(t),
                z: lerp(sz, ez, t) + tri_wave(t),
                colour: Math.random() < 0.5 ? "#85deff" : "#f2f2f2", // Random color for variation
                lifetime: 10,
                particalOwnerID: this.particalOwnerID,
                damage: -100,
            });
        }
    }

    update() {
        for (let i = 0; i < this.particles.length; i++) {
            this.particles[i].lifetime -= deltaTime;
            if (!this.isAlive(this.particles[i])) {
                this.particles.splice(i, 1);
            } else {
                allParticals.push(this.particles[i]);
            }
        }
        this.lifetime -= deltaTime;
        if (this.lifetime < 0) {
            particleSystem.del(this.particalOwnerID);
        }
    }
}


class punch extends particleSystem {
    constructor(x, y, z) {
        super("#9e9b9e", 20, x, y, z, 0.1, 0.1, 0.1, 0, 0, 0, 60);
        for (let i = 0; i < this.count; i++) {
            this.particles[i].damage = -1;
        }
    }

    update() {
        for (let i = 0; i < this.particles.length; i++) {
            this.particles[i].lifetime -= deltaTime;
            if (!this.isAlive(this.particles[i])) {
                this.particles.splice(i, 1);
            } else {
                allParticals.push(this.particles[i]);
            }
        }
        this.lifetime -= deltaTime;
        if (this.lifetime < 0) {
            particleSystem.del(this.particalOwnerID);
        }
    }
}

