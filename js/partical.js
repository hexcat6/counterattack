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

    // static isPointInsideAABB(point, box) {
    //     return (
    //         point.x >= box.x &&
    //         point.x <= box.x + box.w &&
    //         point.y >= box.y &&
    //         point.y <= box.y + box.h &&
    //         point.z >= box.z &&
    //         point.z <= box.z + box.d
    //     );
    // }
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
}

class slash extends particleSystem {
    constructor(x, y, z, angle, damage) {
        super("#a9b2a2", 50, x, y, z, 1, 1, 0.1, Math.cos(angle * Math.PI / 180.0), Math.sin(angle * Math.PI / 180.0), 0, 10);
        this.particles = [];
        this.x = x;
        this.y = y;
        this.z = z;
        this.damage = damage;
        for (let i = 0; i < this.count; i++) {
            this.particles.push({
                x: this.x + Math.cos((angle + (i%2==0?-i:i)) * Math.PI / 180.0),
                y: this.y + Math.sin((angle + (i%2==0?-i:i)) * Math.PI / 180.0),
                z: this.z,
                colour: this.colour,
                lifetime: Math.random() * 10,
                damage: this.damage,
                particalOwnerID: this.particalOwnerID,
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
    }
}

class arrow extends particleSystem {
    constructor(x, y, z, angle, damage) {
        super("#993d41", 100, x, y, z, 1, 1, 0.1, Math.cos(angle * Math.PI / 180.0), Math.sin(angle * Math.PI / 180.0), 0, 60);
        this.particles = [];
        this.x = x;
        this.y = y;
        this.z = z;
        this.damage = damage;
        this.angle = angle;
        for (let i = 0; i < this.count; i++) {
            this.particles.push({
                x: this.x,
                y: this.y,
                z: this.z,
                colour: Math.random() < 0.5 ? "#993d41" : "#a9b2a2", // Random color for variation
                lifetime: Math.random() * 10,
                damage: this.damage,
                particalOwnerID: this.particalOwnerID,
            });
        }
    }

    update() {
        this.vx = Math.cos(this.angle * Math.PI / 180.0);
        this.vy = Math.sin(this.angle * Math.PI / 180.0);
        this.vz = 0.1; // Assuming no vertical movement for the arrow
        for (let i = 0; i < this.particles.length; i++) {
            this.particles[i].x += this.vx * deltaTime;
            this.particles[i].y += this.vy * deltaTime;
            this.particles[i].z += this.vz * deltaTime;
    
            this.particles[i].lifetime -= deltaTime;
            if (!this.isAlive(this.particles[i])) {
                this.particles.splice(i, 1);
            } else {
                allParticals.push(this.particles[i]);
            }
        }
    }
}