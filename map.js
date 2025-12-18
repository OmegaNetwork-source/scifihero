// Map system
class Map {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.tileSize = 16;
        this.tiles = [];
        this.npcs = [];
        
        this.initTiles();
        this.generateMap();
    }
    
    initTiles() {
        // 0 = lava rock/ground (walkable, can encounter Pokemon)
        // 1 = safe path/platform (walkable, no encounters)
        // 2 = lava (not walkable)
        // 3 = alien crystal/rock (not walkable)
        // 4 = alien structure (not walkable)
        
        for (let y = 0; y < this.height; y++) {
            this.tiles[y] = [];
            for (let x = 0; x < this.width; x++) {
                this.tiles[y][x] = 0; // Default to grass
            }
        }
    }
    
    generateMap() {
        // DESIGN: Side-scroller style level meant to be run left→right and right→left.
        // We build a long horizontal corridor near the bottom with themed sections.

        const pathY = this.height - 5; // keep main lane close to the bottom
        const pathThickness = 3; // how many tiles tall the safe corridor is

        // 1) Fill everything with lava (danger)
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                this.tiles[y][x] = 2; // Lava
            }
        }

        // 2) Carve the main horizontal path corridor
        for (let y = pathY - Math.floor(pathThickness / 2); y <= pathY + Math.floor(pathThickness / 2); y++) {
            if (y < 0 || y >= this.height) continue;
            for (let x = 0; x < this.width; x++) {
                this.tiles[y][x] = 1; // Safe path/platform
            }
        }

        // 3) Section theming across X to make going right and back left interesting.
        const section1End = Math.floor(this.width * 0.25); // spawn / intro zone
        const section2End = Math.floor(this.width * 0.5);  // crystal fields
        const section3End = Math.floor(this.width * 0.75); // ruined structures
        // last 25% is the boss / finale stretch

        // Section 1: Clean safe runway with occasional ground (type 0) accents.
        for (let x = 2; x < section1End; x++) {
            const y = pathY;
            if (this.tiles[y][x] === 1 && (x % 4 === 0)) {
                this.tiles[y][x] = 0; // ground accent on the path
            }
        }

        // Section 2: Crystals above and below the path so it feels tighter.
        for (let x = section1End; x < section2End; x++) {
            const aboveY = pathY - 2;
            const belowY = pathY + 2;
            if (aboveY >= 0 && this.tiles[aboveY][x] === 2 && x % 3 === 0) {
                this.tiles[aboveY][x] = 3; // crystal/rock
            }
            if (belowY < this.height && this.tiles[belowY][x] === 2 && x % 4 === 0) {
                this.tiles[belowY][x] = 3;
            }
        }

        // Section 3: Broken alien structures hanging over the path.
        for (let x = section2End; x < section3End; x += 6) {
            const topY = pathY - 4;
            for (let dx = 0; dx < 4; dx++) {
                for (let dy = 0; dy < 3; dy++) {
                    const tx = x + dx;
                    const ty = topY + dy;
                    if (tx >= 0 && tx < this.width && ty >= 0 && ty < this.height) {
                        this.tiles[ty][tx] = 4; // structures above
                    }
                }
            }
        }

        // Section 4: Finale stretch – lava comes up close to the path edges.
        for (let x = section3End; x < this.width; x++) {
            const topLavaY = pathY - Math.floor(pathThickness / 2) - 1;
            const bottomLavaY = pathY + Math.floor(pathThickness / 2) + 1;
            if (topLavaY >= 0) {
                this.tiles[topLavaY][x] = 2;
            }
            if (bottomLavaY < this.height) {
                this.tiles[bottomLavaY][x] = 2;
            }
        }

        // Final pass: ensure the entire corridor is perfectly even and cool-looking.
        for (let x = 0; x < this.width; x++) {
            for (let y = pathY - Math.floor(pathThickness / 2); y <= pathY + Math.floor(pathThickness / 2); y++) {
                if (y >= 0 && y < this.height) {
                    this.tiles[y][x] = 1; // flat, even platform across whole level
                }
            }
            // Keep pits directly below the platform as dark lava (tile 2)
            const supportY = pathY + Math.floor(pathThickness / 2) + 1;
            if (supportY >= 0 && supportY < this.height) {
                this.tiles[supportY][x] = 2;
            }
        }
    }
    
    isWalkable(x, y) {
        const tileX = Math.floor(x / this.tileSize);
        const tileY = Math.floor(y / this.tileSize);
        
        if (tileX < 0 || tileX >= this.width || tileY < 0 || tileY >= this.height) {
            return false;
        }
        
        const tile = this.tiles[tileY][tileX];
        return tile === 0 || tile === 1; // Lava rock or safe path
    }
    
    getTileType(x, y) {
        const tileX = Math.floor(x / this.tileSize);
        const tileY = Math.floor(y / this.tileSize);
        
        if (tileX < 0 || tileX >= this.width || tileY < 0 || tileY >= this.height) {
            return 0;
        }
        
        return this.tiles[tileY][tileX];
    }
    
    canEncounterPokemon(x, y) {
        return this.getTileType(x, y) === 0; // Only on lava rock
    }
    
    draw(ctx, cameraX, cameraY, canvasWidth, canvasHeight) {
        // Handle wrapping camera for infinite scrolling
        const mapPixelWidth = this.width * this.tileSize;
        const mapPixelHeight = this.height * this.tileSize;
        
        // Normalize camera position for wrapping
        let normalizedCameraX = cameraX % mapPixelWidth;
        if (normalizedCameraX < 0) normalizedCameraX += mapPixelWidth;
        let normalizedCameraY = cameraY % mapPixelHeight;
        if (normalizedCameraY < 0) normalizedCameraY += mapPixelHeight;
        
        // Calculate which tiles to draw (handle wrapping)
        const startTileX = Math.floor(normalizedCameraX / this.tileSize);
        const startTileY = Math.floor(normalizedCameraY / this.tileSize);
        const tilesToDrawX = Math.ceil(canvasWidth / this.tileSize) + 2;
        const tilesToDrawY = Math.ceil(canvasHeight / this.tileSize) + 2;
        
        // Color palette (black space + neon blue path)
        const colors = {
            midGround: '#0B1628',         // dark blue base
            groundHighlights: '#00CCFF'   // neon blue highlight
        };
        
        // Draw tiles with wrapping
        for (let dy = 0; dy < tilesToDrawY; dy++) {
            for (let dx = 0; dx < tilesToDrawX; dx++) {
                let tileX = (startTileX + dx) % this.width;
                let tileY = (startTileY + dy) % this.height;
                if (tileX < 0) tileX += this.width;
                if (tileY < 0) tileY += this.height;
                
                const worldX = (startTileX + dx) * this.tileSize;
                const worldY = (startTileY + dy) * this.tileSize;
                let screenX = worldX - normalizedCameraX;
                let screenY = worldY - normalizedCameraY;
                
                // Only draw tiles that are visible on screen (skip off-screen tiles)
                if (screenX < -this.tileSize || screenX > canvasWidth || 
                    screenY < -this.tileSize || screenY > canvasHeight) {
                    continue; // Skip this tile if it's off-screen
                }
                
                const tile = this.tiles[tileY][tileX];

                // Only draw the main platform; everything else is space (black + stars)
                if (tile === 1) {
                    // Neon blue platform
                    ctx.fillStyle = colors.midGround;
                    ctx.fillRect(screenX, screenY, this.tileSize, this.tileSize);

                    // Inner glow strip
                    ctx.fillStyle = colors.groundHighlights;
                    ctx.fillRect(screenX + 1, screenY + 1, this.tileSize - 2, this.tileSize - 6);

                    // Simple top edge highlight
                    ctx.fillStyle = '#66FFFF';
                    ctx.fillRect(screenX, screenY, this.tileSize, 2);
                }
            }
        }
    }
}

