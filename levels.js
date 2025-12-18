// Level system
class LevelSystem {
    constructor() {
        this.levels = [
            {
                id: 1,
                image: 'Assets/level1.png',
                startX: 0,
                width: 1280, // Width of level1 image in pixels
                canGoLeft: false, // Can't go left on first level
                canGoRight: true
            },
            {
                id: 2,
                image: 'Assets/level2.png',
                startX: 1280, // Starts where level1 ends
                width: 1280, // Width of level2 image in pixels
                canGoLeft: true,
                canGoRight: true
            }
            // Add more levels here as needed
        ];
        
        this.currentLevelIndex = 0;
        this.levelImages = {};
        this.loadLevelImages();
    }
    
    loadLevelImages() {
        this.levels.forEach(level => {
            const img = new Image();
            img.onload = () => {
                console.log(`Level ${level.id} image loaded - width: ${img.naturalWidth}, height: ${img.naturalHeight}`);
                // Update level width based on actual image dimensions
                if (img.naturalWidth > 0) {
                    level.width = img.naturalWidth;
                    // Update startX of subsequent levels
                    this.updateLevelPositions();
                }
            };
            img.onerror = () => {
                console.error(`Failed to load level ${level.id} image: ${level.image}`);
            };
            img.src = level.image;
            this.levelImages[level.id] = img;
        });
    }
    
    updateLevelPositions() {
        // Update startX positions based on actual widths
        for (let i = 1; i < this.levels.length; i++) {
            const prevLevel = this.levels[i - 1];
            const actualWidth = (this.levelImages[prevLevel.id] && this.levelImages[prevLevel.id].complete) 
                ? this.levelImages[prevLevel.id].naturalWidth 
                : prevLevel.width;
            this.levels[i].startX = prevLevel.startX + actualWidth;
        }
    }
    
    getCurrentLevel() {
        return this.levels[this.currentLevelIndex];
    }
    
    getLevelByX(x) {
        // Find which level contains this x position
        for (let i = 0; i < this.levels.length; i++) {
            const level = this.levels[i];
            // Use actual image width if available, otherwise use stored width
            const actualWidth = (this.levelImages[level.id] && this.levelImages[level.id].complete) 
                ? this.levelImages[level.id].naturalWidth 
                : level.width;
            
            if (x >= level.startX && x < level.startX + actualWidth) {
                return { level, index: i };
            }
        }
        // Default to first or last level
        if (x < 0) return { level: this.levels[0], index: 0 };
        return { level: this.levels[this.levels.length - 1], index: this.levels.length - 1 };
    }
    
    canMoveLeft(x) {
        // Can always move left if not at the start of level 1
        if (x <= 0) return false;
        const { level } = this.getLevelByX(x);
        return level.canGoLeft;
    }
    
    canMoveRight(x) {
        const { level, index } = this.getLevelByX(x);
        
        // If we're at the last level and it allows right, allow movement
        if (index === this.levels.length - 1) {
            return level.canGoRight;
        }
        
        // Get actual width of current level
        const actualWidth = (this.levelImages[level.id] && this.levelImages[level.id].complete) 
            ? this.levelImages[level.id].naturalWidth 
            : level.width;
        
        // Check if we're near the edge of current level
        const distanceToEdge = (level.startX + actualWidth) - x;
        
        // If we're within 50 pixels of the edge, allow transition to next level
        if (distanceToEdge < 50 && index < this.levels.length - 1) {
            return true; // Can transition to next level
        }
        
        return level.canGoRight && distanceToEdge > 0;
    }
    
    draw(ctx, cameraX, cameraY, canvasWidth, canvasHeight) {
        // Draw all visible levels
        for (let i = 0; i < this.levels.length; i++) {
            const level = this.levels[i];
            const img = this.levelImages[level.id];
            
            if (!img || !img.complete) continue;
            
            const levelScreenX = level.startX - cameraX;
            const levelScreenY = 0 - cameraY;
            
            // Only draw if level is visible on screen
            if (levelScreenX + level.width > 0 && levelScreenX < canvasWidth) {
                // Calculate how much of the level to draw
                const drawX = Math.max(0, levelScreenX);
                const sourceX = Math.max(0, cameraX - level.startX);
                const availableWidth = level.width - sourceX;
                const drawWidth = Math.min(availableWidth, canvasWidth - drawX);
                
                if (drawWidth > 0) {
                    ctx.drawImage(
                        img,
                        sourceX, 0, // Source x, y
                        drawWidth, img.naturalHeight, // Source width, height
                        drawX, levelScreenY, // Destination x, y
                        drawWidth, canvasHeight // Destination width, height
                    );
                }
            }
        }
        
        // Fill any remaining black space on the right with the last level's edge
        const lastLevel = this.levels[this.levels.length - 1];
        const lastLevelImg = this.levelImages[lastLevel.id];
        if (lastLevelImg && lastLevelImg.complete) {
            const lastLevelScreenX = lastLevel.startX + lastLevel.width - cameraX;
            if (lastLevelScreenX < canvasWidth) {
                // Extend the last level's right edge to fill the screen
                const extendX = Math.max(0, lastLevelScreenX);
                const extendWidth = canvasWidth - extendX;
                if (extendWidth > 0) {
                    // Draw the rightmost part of the last level image
                    const sourceX = Math.max(0, lastLevel.width - extendWidth);
                    ctx.drawImage(
                        lastLevelImg,
                        sourceX, 0,
                        extendWidth, lastLevelImg.naturalHeight,
                        extendX, 0 - cameraY,
                        extendWidth, canvasHeight
                    );
                }
            }
        }
    }
    
    addLevel(levelData) {
        // Add a new level dynamically
        const newLevel = {
            id: this.levels.length + 1,
            image: levelData.image,
            startX: this.levels[this.levels.length - 1].startX + this.levels[this.levels.length - 1].width,
            width: levelData.width || 1280,
            canGoLeft: true,
            canGoRight: levelData.canGoRight !== undefined ? levelData.canGoRight : true
        };
        
        this.levels.push(newLevel);
        
        // Load the image
        const img = new Image();
        img.onload = () => {
            if (img.naturalWidth > 0) {
                newLevel.width = img.naturalWidth;
            }
        };
        img.src = newLevel.image;
        this.levelImages[newLevel.id] = img;
        
        return newLevel;
    }
}

