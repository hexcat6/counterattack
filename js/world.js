class world {
    constructor(world) {
        this.world = world;
        this.depth = world.length; // Add depth for z-axis
        this.height = world[0].length;
        this.width = world[0][0].length;
        this.angle = 0;
        this.tile = new spritestack("tile", 16);// t
        this.bricks = new spritestack("bricks", 16);// b
        this.bars = new spritestack("bars", 16);// j
        this.rotatedbars = new spritestack("rotatedbars", 16);// J
        this.pipe = new spritestack("pipe", 16);// p
        this.door1 = new spritestack("door1", 16);// A
        this.door2 = new spritestack("door2", 16);// B
        this.door3 = new spritestack("door3", 16);// C
        this.door4 = new spritestack("door4", 16);// D
        this.Rdoor1 = new spritestack("Rdoor1", 16);// *
        this.Rdoor2 = new spritestack("Rdoor2", 16);// (
        this.Rdoor3 = new spritestack("Rdoor3", 16);// )
        this.Rdoor4 = new spritestack("Rdoor4", 16);// _
        this.table1 = new spritestack("table1", 16)// 1
        this.table2 = new spritestack("table2", 16)// 2
        this.table3 = new spritestack("table3", 16)// 3
        this.table4 = new spritestack("table4", 16)// 4
        this.table5 = new spritestack("table5", 16)// 5
        this.table6 = new spritestack("table6", 16)// 6
        this.table7 = new spritestack("table7", 16)// 7
        this.table8 = new spritestack("table8", 16)// 8
        this.table9 = new spritestack("table9", 16)// 9       
        this.controlpanel11 = new spritestack("controlpanel11", 16)// a   
        this.controlpanel12 = new spritestack("controlpanel12", 16)// c   
        this.controlpanel13 = new spritestack("controlpanel13", 16)// d   
        this.controlpanel14 = new spritestack("controlpanel14", 16)// f   
        this.controlpanel21 = new spritestack("controlpanel21", 16)// H   
        this.controlpanel22 = new spritestack("controlpanel22", 16)// i   
        this.controlpanel23 = new spritestack("controlpanel23", 16)// I   
        this.controlpanel24 = new spritestack("controlpanel24", 16)// k   
        this.controlpanel31 = new spritestack("controlpanel31", 16)// K   
        this.controlpanel32 = new spritestack("controlpanel32", 16)// L   
        this.controlpanel33 = new spritestack("controlpanel33", 16)// M   
        this.controlpanel34 = new spritestack("controlpanel34", 16)// n   
        this.screen111 = new spritestack("screen111", 16)// N
        this.screen112 = new spritestack("screen112", 16)// o
        this.screen121 = new spritestack("screen121", 16)// O
        this.screen122 = new spritestack("screen122", 16)// P
        this.screen131 = new spritestack("screen131", 16)// q
        this.screen132 = new spritestack("screen132", 16)// Q
        this.screen211 = new spritestack("screen211", 16)// s
        this.screen212 = new spritestack("screen212", 16)// S
        this.screen221 = new spritestack("screen221", 16)// T
        this.screen222 = new spritestack("screen222", 16)// u
        this.screen231 = new spritestack("screen231", 16)// U
        this.screen232 = new spritestack("screen232", 16)// v
        this.mesh = new spritestack("mesh", 16)// m
        this.LineWall = new spritestack("LineWall", 16)// w
        this.hangarfloor = new spritestack("hangarfloor", 16)// F
        this.hangarwall = new spritestack("hangarwall", 16)// W
        this.hangardoor = new spritestack("hangardoor", 16)// h
        this.archedwallLI = new spritestack("archedwallLI", 16)// [
        this.archedwallO = new spritestack("archedwallO", 16)// {
        this.archedwallRI = new spritestack("archedwallRI", 16)// ]
        
        // Spaceship
        this.Exhaust = new spritestack("Exhaust", 16)// `
        this.ExhaustLeft = new spritestack("ExhaustLeft", 16)// l
        this.ExhaustRight = new spritestack("ExhaustRight", 16)// r
        this.ExhaustTop = new spritestack("ExhaustTop", 16)// R
        this.GlassBlock = new spritestack("GlassBlock", 16)// g
        this.GlassCorner = new spritestack("GlassCorner", 16)// G
        this.HullBlockBottom = new spritestack("HullBlockBottom", 16)// !
        this.HullBlockLeft = new spritestack("HullBlockLeft", 16)// @
        this.HullBlockRight = new spritestack("HullBlockRight", 16)// #
        this.HullLightLeft = new spritestack("HullLightLeft", 16)// $
        this.HullLightRight = new spritestack("HullLightRight", 16)// %
        this.HullStairsBottom = new spritestack("HullStairsBottom", 16)// ^
        this.HullStairsTop = new spritestack("HullStairsTop", 16)// &
        this.SingleThrust = new spritestack("SingleThrust", 16)// e
        this.TripleThrust = new spritestack("TripleThrust", 16)// E
    }

    getBlock(x, y, z) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height || z < 0 || z >= this.depth) {
            return null;
        }
        return this.world[z][y][x];
    }
    
    transform(angle, blockSize) {
        angle = angle * Math.PI / 180.0;
        const i_x = Math.cos(angle) * blockSize;
        const i_y = Math.sin(angle) * blockSize;
        const j_x = Math.cos(angle + Math.PI / 2) * blockSize;
        const j_y = Math.sin(angle + Math.PI / 2) * blockSize;

        return { i: {x: i_x, y: i_y}, j: {x: j_x, y: j_y}};
    }

    toScreenCoordinate(i, j, x, y) {
        return {
            x: x * i.x + y * j.x,
            y: x * i.y + y * j.y,
        }
    }

    draw(ctx, player, entities, particles) {
        this.angle = -player.angle; // Use player's angle for rendering
        const blockSize = 16;// voxel size in pixels
        const {i, j} = this.transform(this.angle, blockSize);
        var voxels = [];

        this.area(player, voxelCharacters, 8).forEach(voxel => {
            let pos = this.toScreenCoordinate(i, j, voxel.x, voxel.y);
            voxels.push({ x: pos.x, y: pos.y, z: voxel.z * blockSize, type: voxel.type });
        });

        let pos = this.toScreenCoordinate(i, j, player.x, player.y);
        voxels.push({ x: pos.x, y: pos.y, z: (player.z+0.5)*blockSize, type: "player"});

        entities.forEach(entity => {
            let pos = this.toScreenCoordinate(i, j, entity.x, entity.y);
            voxels.push({
                x: pos.x,
                y: pos.y,
                z: entity.z * blockSize,
                type: "entity",
                entity: entity
            });
        });

        particles.forEach(particle => {
            let pos = this.toScreenCoordinate(i, j, particle.x, particle.y);

            voxels.push({
                x: pos.x,
                y: pos.y,
                z: particle.z * blockSize,
                type: "particle",
                colour: particle.colour
            });
        });

        voxels.sort((a, b) => {
            return (a.z + a.y) - (b.z + b.y);
        });

        ctx.save();
        pos = this.toScreenCoordinate(i, j, player.x, player.y);
        ctx.translate(75-pos.x, 50+blockSize-pos.y+player.z*blockSize);// 50 is the center of the canvas
        
        const playerIndex = voxels.findIndex(voxel => voxel.type == "player");
        
        for (let i = 0; i < voxels.length; i++) {
            const voxel = voxels[i];
            var opacity = 1;
            if (i>playerIndex && playerIndex > voxels.length/3) {
                const player = voxels[playerIndex];
                if (voxel.z >= player.z) {
                    const distance = Math.sqrt((player.x - voxel.x)**2 + ((player.y+player.z) - (voxel.y+voxel.z))**2);
                    if (distance < 100) {
                        opacity = 0.1;
                    }
                }
            }
            // console.log(opacity)
            switch (voxel.type) {
                case "t":
                    this.tile.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "a":
                    this.controlpanel11.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "c":
                    this.controlpanel12.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "d":
                    this.controlpanel13.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "f":
                    this.controlpanel14.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "H":
                    this.controlpanel21.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "i":
                    this.controlpanel22.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "I":
                    this.controlpanel23.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "k":
                    this.controlpanel24.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "K":
                    this.controlpanel31.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "L":
                    this.controlpanel32.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "M":
                    this.controlpanel33.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "n":
                    this.controlpanel34.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "b":
                    this.bricks.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "j":
                    this.bars.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "J":
                    this.rotatedbars.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "p":
                    this.pipe.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "A":
                    this.door1.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "B":
                    this.door2.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "C":
                    this.door3.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "D":
                    this.door4.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "*":
                    this.Rdoor1.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "(":
                    this.Rdoor2.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case ")":
                    this.Rdoor3.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "_":
                    this.Rdoor4.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "1":
                    this.table1.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "2":
                    this.table2.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "3":
                    this.table3.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "4":
                    this.table4.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "5":
                    this.table5.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "6":
                    this.table6.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "7":
                    this.table7.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "8":
                    this.table8.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "9":
                    this.table9.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "N":
                    this.screen111.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "o":
                    this.screen112.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "O":
                    this.screen121.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "P":
                    this.screen122.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "q":
                    this.screen131.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "Q":
                    this.screen132.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "s":
                    this.screen211.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "S":
                    this.screen212.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "T":
                    this.screen221.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "u":
                    this.screen222.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "U":
                    this.screen231.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "v":
                    this.screen232.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "m":
                    this.mesh.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "w":
                    this.LineWall.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "F":
                    this.hangarfloor.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "W":
                    this.hangarwall.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "h":
                    this.hangardoor.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "[":
                    this.archedwallLI.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "{":
                    this.archedwallO.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "]":
                    this.archedwallRI.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;

                // Spaceship
                case "`":
                    this.Exhaust.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "l":
                    this.ExhaustLeft.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "r":
                    this.ExhaustRight.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "R":
                    this.ExhaustTop.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "g":
                    this.GlassBlock.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "G":
                    this.GlassCorner.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "!":
                    this.HullBlockBottom.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "@":
                    this.HullBlockLeft.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "#":
                    this.HullBlockRight.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "$":
                    this.HullLightLeft.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "%":
                    this.HullLightRight.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "^":
                    this.HullStairsBottom.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "&":
                    this.HullStairsTop.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "e":
                    this.SingleThrust.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "E":
                    this.TripleThrust.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity); break;
                case "player":
                    ctx.restore();
                    player.draw(ctx);
                    ctx.save();
                    ctx.translate(75-pos.x, 50+blockSize-pos.y+player.z*blockSize);break;
                case "particle":
                    particleSystem.draw(ctx, voxel.colour, voxel.x, voxel.y, voxel.z);break;
                case "entity":
                    voxel.entity.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle);break;
            }
        }
        ctx.restore();
    }

    // Axis-Aligned Bounding Box (AABB) collision detection
    aabb(a, b) {
        return  a.x + a.w > b.x &&
                a.x < b.x + b.w &&
                a.y + a.h > b.y &&
                a.y < b.y + b.h &&
                a.z + a.d > b.z &&
                a.z < b.z + b.d;
    }

    area(player, types, space = 1) {
        let xStart = Math.floor(player.x - space);
        let xEnd = Math.ceil((player.x + player.w) + space);
        let yStart = Math.floor(player.y - space);
        let yEnd = Math.ceil((player.y + player.h) + space);
        let zStart = Math.floor(player.z - space);
        let zEnd = Math.ceil((player.z + player.d) + space);

        var area = [];

        for (let y = yStart; y < yEnd; y++) {
          for (let x = xStart; x < xEnd; x++) {
            for (let z = zStart; z < zEnd; z++) {
                let isOutside = x < 0 || x >= this.width ||
                                y < 0 || y >= this.height ||
                                z < 0 || z >= this.depth;
                let here = isOutside ? "." : this.world[z][y][x];
                if (types.indexOf(here) !== -1) {
                    area.push({ x: x, y: y, z: z, w: 1, h: 1, d: 1, type: here });
                }
            }
          }
        }
        return area;
    }
}