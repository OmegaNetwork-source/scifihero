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
        // Planet surface-style layout.
        // Tile meanings (all walkable in this version):
        // 1 = default tech ground
        // 2 = rocky crater rim
        // 0 = deep void (only starfield shows through)

        // 1) Start with default tech ground everywhere
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                this.tiles[y][x] = 1;
            }
        }

        // 2) Scatter several random circular craters across the planet
        const craterCount = 10;
        for (let i = 0; i < craterCount; i++) {
            const c = {
                x: random(10, this.width - 10),
                y: random(10, this.height - 10),
                radius: random(5, 9)
            };

            for (let y = Math.floor(c.y - c.radius - 3); y <= Math.floor(c.y + c.radius + 3); y++) {
                for (let x = Math.floor(c.x - c.radius - 3); x <= Math.floor(c.x + c.radius + 3); x++) {
                    if (x < 0 || x >= this.width || y < 0 || y >= this.height) continue;
                    const dx = x - c.x;
                    const dy = y - c.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < c.radius - 2) {
                        this.tiles[y][x] = 0; // deep void inside crater
                    } else if (dist < c.radius + 1) {
                        this.tiles[y][x] = 2; // rocky rim
                    }
                }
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
        
        // Color palette (stylized sci‑fi ground to better match main character)
        const colors = {
            groundBase: '#0b1020',        // deep space‑blue
            groundMid: '#151b33',         // mid tone for soft bands
            groundHighlight: '#202b4a',   // panel highlight
            lavaOuter: '#ff7a3c',         // bright orange lava
            lavaInner: '#ffd86a'          // yellow hot core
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

                switch (tile) {
                    case 1: {
                        // Clean sci‑fi ground panels – simple, bold to match sprite style
                        // Slight vertical banding for interest
                        const band = tileX % 4;
                        ctx.fillStyle = band < 2 ? colors.groundBase : colors.groundMid;
                        ctx.fillRect(screenX, screenY, this.tileSize, this.tileSize);

                        // Panel edge highlight, sparse so it doesn't look noisy
                        const hash = ((tileX * 73856093) ^ (tileY * 19349663)) >>> 0;
                        if (hash % 13 === 0) {
                            ctx.fillStyle = colors.groundHighlight;
                            ctx.fillRect(
                                screenX + 2,
                                screenY + 2,
                                this.tileSize - 4,
                                this.tileSize - 4
                            );
                        }
                        break;
                    }
                    case 2: {
                        // Glowing lava ring segments around craters – bright, cartoony
                        ctx.fillStyle = colors.lavaOuter;
                        ctx.fillRect(screenX, screenY, this.tileSize, this.tileSize);

                        ctx.fillStyle = colors.lavaInner;
                        ctx.fillRect(
                            screenX + 2,
                            screenY + 2,
                            this.tileSize - 4,
                            this.tileSize - 4
                        );
                        break;
                    }
                    default:
                        // 0 = void – let starfield show through
                        break;
                }
            }
        }
    }
}

