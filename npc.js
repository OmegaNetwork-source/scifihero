// NPC system
class NPC {
    constructor(x, y, dialog) {
        this.x = x;
        this.y = y;
        this.width = 16;
        this.height = 16;
        this.dialog = dialog || randomChoice(NPC_DIALOGS);
        this.lastInteractionStep = 0;
    }
    
    draw(ctx, cameraX, cameraY) {
        const screenX = this.x - cameraX;
        const screenY = this.y - cameraY;
        
        // Simple NPC representation
        ctx.fillStyle = '#4169E1';
        ctx.fillRect(screenX, screenY, this.width, this.height);
        
        // Face indicator
        ctx.fillStyle = '#000';
        ctx.fillRect(screenX + 4, screenY + 4, 2, 2);
        ctx.fillRect(screenX + 10, screenY + 4, 2, 2);
        ctx.fillRect(screenX + 6, screenY + 10, 4, 2);
    }
    
    checkCollision(playerX, playerY, playerWidth, playerHeight) {
        return playerX < this.x + this.width &&
               playerX + playerWidth > this.x &&
               playerY < this.y + this.height &&
               playerY + playerHeight > this.y;
    }
}

function createNPCs(map, count = 8) {
    const npcs = [];
    
    for (let i = 0; i < count; i++) {
        let x, y;
        let attempts = 0;
        
        do {
            x = random(2, map.width * map.tileSize - 18);
            y = random(2, map.height * map.tileSize - 18);
            attempts++;
        } while (!map.isWalkable(x, y) && attempts < 50);
        
        if (attempts < 50) {
            npcs.push(new NPC(x, y));
        }
    }
    
    return npcs;
}

