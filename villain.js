// Villain system
class Villain {
    constructor(x, y, villainType = 1) {
        this.x = x;
        this.y = y;
        // Larger than player for presence
        this.width = 160;
        this.height = 160;
        this.villainType = villainType; // kept for compatibility, but all use purpleguysprite now
        this.sprite = null;
        // Spritesheet animation info
        this.frameWidth = 96;   // will be updated on load
        this.frameHeight = 96;  // will be updated on load
        this.sheetCols = 1;
        this.sheetRows = 1;
        this.frameCount = 1;
        this.loadSprite();
        this.encountered = false;
    }
    
    loadSprite() {
        const img = new Image();
        // Single global enemy: purple guy
        const imagePath = 'Assets/purpleguysprite.png';
        img.onload = () => {
            console.log('Purple guy spritesheet loaded');
            this.sprite = img;
            // Hard-code known grid: 6x6 frames, each 256x256, inside 512x512 cells (3072x3072 sheet)
            this.sheetCols = 6;
            this.sheetRows = 6;
            this.frameCount = this.sheetCols * this.sheetRows; // 36 frames
            this.frameWidth = 256;
            this.frameHeight = 256;
            console.log('Purple guy sheet grid:', this.sheetCols, 'x', this.sheetRows, 'frames:', this.frameCount);
        };
        img.onerror = () => {
            console.error(`Failed to load villain sprite: ${imagePath}`);
        };
        img.src = imagePath;
    }
    
    draw(ctx, cameraX, cameraY) {
        const screenX = this.x - cameraX;
        const screenY = this.y - cameraY;
        
        // Add bobbing animation (slightly offset from player for variety)
        const bobOffset = Math.sin((Date.now() + this.x * 10) / 600) * 4; // Bob up and down 4 pixels
        
        if (this.sprite && this.sprite.complete && this.sprite.naturalWidth > 0) {
            // Simple idle animation across all frames in the sheet
            const totalFrames = Math.max(1, this.frameCount);
            const frameIndex = Math.floor(Date.now() / 120) % totalFrames;
            const col = frameIndex % this.sheetCols;
            const row = Math.floor(frameIndex / this.sheetCols);
            
            // Each frame is 256x256 centered in a 512x512 cell
            const cellSize = 512;
            const offset = (cellSize - this.frameWidth) / 2; // 128px
            const sx = col * cellSize + offset;
            const sy = row * cellSize + offset;
            const sw = this.frameWidth;
            const sh = this.frameHeight;

            ctx.drawImage(
                this.sprite,
                sx,
                sy,
                sw,
                sh,
                screenX,
                screenY + bobOffset,
                this.width,
                this.height
            );
        } else {
            // Fallback representation
            ctx.fillStyle = '#FF0000';
            ctx.fillRect(screenX, screenY + bobOffset, this.width, this.height);
            ctx.fillStyle = '#000';
            ctx.font = '20px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('VILLAIN', screenX + this.width / 2, screenY + bobOffset + this.height / 2);
        }
    }
    
    checkCollision(playerX, playerY, playerWidth, playerHeight) {
        // Check if player is within encounter range (larger than collision box)
        const encounterRange = 100;
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        const playerCenterX = playerX + playerWidth / 2;
        const playerCenterY = playerY + playerHeight / 2;
        
        const distance = Math.sqrt(
            Math.pow(centerX - playerCenterX, 2) + 
            Math.pow(centerY - playerCenterY, 2)
        );
        
        return distance < encounterRange;
    }
}

function createVillains(levelWidth, levelHeight, count = 1) {
    const villains = [];
    
    // Single purple guy somewhere near the center area
    const x = levelWidth / 2;
    const y = levelHeight / 2;
    villains.push(new Villain(x, y, 1));
    
    return villains;
}

