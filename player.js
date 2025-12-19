// Player class
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 96;
        this.height = 96;
        this.speed = 12; // Increased speed for faster movement
        this.direction = 'right'; // up, down, left, right
        this.moving = false;
        this.party = [];
        this.inventory = {
            pokeball: 10,
            potion: 5,
            superPotion: 2
        };
        this.money = 3000;
        this.steps = 0;
        this.lastEncounterStep = 0;
        
        // Sprite images
        this.sprites = {
            up: null,
            down: null,
            left: null,
            right: null
        };

        // Walking-right animation spritesheet
        this.walkRightSheet = null;
        this.walkRightFrameWidth = this.width;
        this.walkRightFrameHeight = this.height;
        // 6x6 grid, 36 frames of 256x256 inside 512x512 cells (3072x3072 sheet)
        this.walkRightCols = 6;
        this.walkRightRows = 6;
        this.walkRightFrameCount = this.walkRightCols * this.walkRightRows;

        // Walking-left animation spritesheet
        this.walkLeftSheet = null;
        this.walkLeftFrameWidth = this.width;
        this.walkLeftFrameHeight = this.height;
        this.walkLeftCols = 6;
        this.walkLeftRows = 6;
        this.walkLeftFrameCount = this.walkLeftCols * this.walkLeftRows;

        // Walking-up animation spritesheet
        this.walkUpSheet = null;
        this.walkUpFrameWidth = this.width;
        this.walkUpFrameHeight = this.height;
        this.walkUpCols = 6;
        this.walkUpRows = 6;
        this.walkUpFrameCount = this.walkUpCols * this.walkUpRows;

        // Walking-down animation spritesheet
        this.walkDownSheet = null;
        this.walkDownFrameWidth = this.width;
        this.walkDownFrameHeight = this.height;
        this.walkDownCols = 6;
        this.walkDownRows = 6;
        this.walkDownFrameCount = this.walkDownCols * this.walkDownRows;
        
        // Load sprites
        this.loadSprites();
    }
    
    loadSprites() {
        const spritePaths = {
            up: 'Assets/upward facing_maincharacter.png',
            down: 'Assets/down facing_maincharacter.png',
            left: 'Assets/left facing_maincharacter.png',
            right: 'Assets/right facing_maincharacter.png'
        };
        
        let loadedCount = 0;
        const totalSprites = Object.keys(spritePaths).length;
        
        Object.keys(spritePaths).forEach(direction => {
            const img = new Image();
            img.onload = () => {
                loadedCount++;
                if (loadedCount === totalSprites) {
                    console.log('All player sprites loaded');
                }
            };
            img.onerror = () => {
                console.error(`Failed to load sprite: ${spritePaths[direction]}`);
            };
            img.src = spritePaths[direction];
            this.sprites[direction] = img;
        });

        // Load walking-right spritesheet for animation (grid of frames)
        const walkRight = new Image();
        walkRight.onload = () => {
            console.log('Right walk spritesheet loaded');
            this.walkRightSheet = walkRight;
            // Known sheet: 3072x3072, 6x6 grid, 256x256 frames centered in 512x512 cells
            const sheetWidth = walkRight.naturalWidth || walkRight.width;
            const sheetHeight = walkRight.naturalHeight || walkRight.height;
            if (sheetWidth > 0 && sheetHeight > 0) {
                const frameSize = 256;
                this.walkRightFrameWidth = frameSize;
                this.walkRightFrameHeight = frameSize;

                console.log(
                    'Right-walk sheet frame size:',
                    this.walkRightFrameWidth,
                    this.walkRightFrameHeight,
                    'grid:',
                    this.walkRightCols,
                    'x',
                    this.walkRightRows,
                    'frames:',
                    this.walkRightFrameCount
                );
            } else {
                console.warn('Right walk spritesheet has invalid dimensions:', sheetWidth, sheetHeight);
            }
        };
        walkRight.onerror = () => {
            console.error('Failed to load right walk spritesheet: Assets/rightsprite.png');
        };
        walkRight.src = 'Assets/rightsprite.png';

        // Load walking-left spritesheet for animation (same export settings)
        const walkLeft = new Image();
        walkLeft.onload = () => {
            console.log('Left walk spritesheet loaded');
            this.walkLeftSheet = walkLeft;
            const sheetWidth = walkLeft.naturalWidth || walkLeft.width;
            const sheetHeight = walkLeft.naturalHeight || walkLeft.height;
            if (sheetWidth > 0 && sheetHeight > 0) {
                const frameSize = 256;
                this.walkLeftFrameWidth = frameSize;
                this.walkLeftFrameHeight = frameSize;

                console.log(
                    'Left-walk sheet frame size:',
                    this.walkLeftFrameWidth,
                    this.walkLeftFrameHeight,
                    'grid:',
                    this.walkLeftCols,
                    'x',
                    this.walkLeftRows,
                    'frames:',
                    this.walkLeftFrameCount
                );
            } else {
                console.warn('Left walk spritesheet has invalid dimensions:', sheetWidth, sheetHeight);
            }
        };
        walkLeft.onerror = () => {
            console.error('Failed to load left walk spritesheet: Assets/leftsprite.png');
        };
        walkLeft.src = 'Assets/leftsprite.png';

        // Load walking-up spritesheet for animation
        const walkUp = new Image();
        walkUp.onload = () => {
            console.log('Up walk spritesheet loaded');
            this.walkUpSheet = walkUp;
            const sheetWidth = walkUp.naturalWidth || walkUp.width;
            const sheetHeight = walkUp.naturalHeight || walkUp.height;
            if (sheetWidth > 0 && sheetHeight > 0) {
                const frameSize = 256;
                this.walkUpFrameWidth = frameSize;
                this.walkUpFrameHeight = frameSize;

                console.log(
                    'Up-walk sheet frame size:',
                    this.walkUpFrameWidth,
                    this.walkUpFrameHeight,
                    'grid:',
                    this.walkUpCols,
                    'x',
                    this.walkUpRows,
                    'frames:',
                    this.walkUpFrameCount
                );
            } else {
                console.warn('Up walk spritesheet has invalid dimensions:', sheetWidth, sheetHeight);
            }
        };
        walkUp.onerror = () => {
            console.error('Failed to load up walk spritesheet: Assets/walkingup.png');
        };
        walkUp.src = 'Assets/walkingup.png';

        // Load walking-down spritesheet for animation
        const walkDown = new Image();
        walkDown.onload = () => {
            console.log('Down walk spritesheet loaded');
            this.walkDownSheet = walkDown;
            const sheetWidth = walkDown.naturalWidth || walkDown.width;
            const sheetHeight = walkDown.naturalHeight || walkDown.height;
            if (sheetWidth > 0 && sheetHeight > 0) {
                const frameSize = 256;
                this.walkDownFrameWidth = frameSize;
                this.walkDownFrameHeight = frameSize;

                console.log(
                    'Down-walk sheet frame size:',
                    this.walkDownFrameWidth,
                    this.walkDownFrameHeight,
                    'grid:',
                    this.walkDownCols,
                    'x',
                    this.walkDownRows,
                    'frames:',
                    this.walkDownFrameCount
                );
            } else {
                console.warn('Down walk spritesheet has invalid dimensions:', sheetWidth, sheetHeight);
            }
        };
        walkDown.onerror = () => {
            console.error('Failed to load down walk spritesheet: Assets/walkingdown.png');
        };
        walkDown.src = 'Assets/walkingdown.png';
    }
    
    addPokemon(pokemon) {
        if (this.party.length < 6) {
            this.party.push(pokemon);
            return true;
        }
        return false; // Party full
    }
    
    getFirstAlivePokemon() {
        return this.party.find(p => !p.isFainted());
    }
    
    hasAlivePokemon() {
        return this.party.some(p => !p.isFainted());
    }
    
    healAllPokemon() {
        this.party.forEach(p => p.fullHeal());
    }
    
    useItem(item) {
        if (this.inventory[item] > 0) {
            this.inventory[item]--;
            return true;
        }
        return false;
    }
    
    addItem(item, quantity = 1) {
        if (this.inventory[item]) {
            this.inventory[item] += quantity;
        } else {
            this.inventory[item] = quantity;
        }
    }
    
    draw(ctx, cameraX, cameraY) {
        const screenX = this.x - cameraX;
        const screenY = this.y - cameraY;
        
        // Add bobbing animation
        const bobOffset = Math.sin(Date.now() / 500) * 3; // Bob up and down 3 pixels

        // Walking up animation using spritesheet
        if (
            this.direction === 'up' &&
            this.walkUpSheet &&
            this.walkUpSheet.complete &&
            (this.walkUpSheet.naturalWidth || this.walkUpSheet.width) > 0
        ) {
            const totalFramesUp = Math.max(1, this.walkUpFrameCount);
            const frameIndexUp = this.moving
                ? Math.floor(Date.now() / 100) % totalFramesUp
                : 0;

            const colU = frameIndexUp % this.walkUpCols;
            const rowU = Math.floor(frameIndexUp / this.walkUpCols);

            const cellWidthU = (this.walkUpSheet.naturalWidth || this.walkUpSheet.width) / this.walkUpCols;
            const cellHeightU = (this.walkUpSheet.naturalHeight || this.walkUpSheet.height) / this.walkUpRows;
            const offsetXU = (cellWidthU - this.walkUpFrameWidth) / 2;
            const offsetYU = (cellHeightU - this.walkUpFrameHeight) / 2;

            const sxU = colU * cellWidthU + offsetXU;
            const syU = rowU * cellHeightU + offsetYU;
            const swU = this.walkUpFrameWidth;
            const shU = this.walkUpFrameHeight;

            ctx.drawImage(
                this.walkUpSheet,
                sxU,
                syU,
                swU,
                shU,
                screenX,
                screenY + bobOffset,
                this.width,
                this.height
            );
            return;
        }

        // Walking down animation using spritesheet
        if (
            this.direction === 'down' &&
            this.walkDownSheet &&
            this.walkDownSheet.complete &&
            (this.walkDownSheet.naturalWidth || this.walkDownSheet.width) > 0
        ) {
            const totalFramesDown = Math.max(1, this.walkDownFrameCount);
            const frameIndexDown = this.moving
                ? Math.floor(Date.now() / 100) % totalFramesDown
                : 0;

            const colD = frameIndexDown % this.walkDownCols;
            const rowD = Math.floor(frameIndexDown / this.walkDownCols);

            const cellWidthD = (this.walkDownSheet.naturalWidth || this.walkDownSheet.width) / this.walkDownCols;
            const cellHeightD = (this.walkDownSheet.naturalHeight || this.walkDownSheet.height) / this.walkDownRows;
            const offsetXD = (cellWidthD - this.walkDownFrameWidth) / 2;
            const offsetYD = (cellHeightD - this.walkDownFrameHeight) / 2;

            const sxD = colD * cellWidthD + offsetXD;
            const syD = rowD * cellHeightD + offsetYD;
            const swD = this.walkDownFrameWidth;
            const shD = this.walkDownFrameHeight;

            ctx.drawImage(
                this.walkDownSheet,
                sxD,
                syD,
                swD,
                shD,
                screenX,
                screenY + bobOffset,
                this.width,
                this.height
            );
            return;
        }

        // Walking-left animation using spritesheet
        if (
            this.direction === 'left' &&
            this.walkLeftSheet &&
            this.walkLeftSheet.complete &&
            (this.walkLeftSheet.naturalWidth || this.walkLeftSheet.width) > 0
        ) {
            const totalFramesLeft = Math.max(1, this.walkLeftFrameCount);
            const frameIndexLeft = this.moving
                ? Math.floor(Date.now() / 100) % totalFramesLeft
                : 0;

            const colL = frameIndexLeft % this.walkLeftCols;
            const rowL = Math.floor(frameIndexLeft / this.walkLeftCols);

            // Each cell is 512x512, actual frame 256x256 centered → offset 128
            const cellWidthL = (this.walkLeftSheet.naturalWidth || this.walkLeftSheet.width) / this.walkLeftCols;
            const cellHeightL = (this.walkLeftSheet.naturalHeight || this.walkLeftSheet.height) / this.walkLeftRows;
            const offsetXL = (cellWidthL - this.walkLeftFrameWidth) / 2;
            const offsetYL = (cellHeightL - this.walkLeftFrameHeight) / 2;

            const sxL = colL * cellWidthL + offsetXL;
            const syL = rowL * cellHeightL + offsetYL;
            const swL = this.walkLeftFrameWidth;
            const shL = this.walkLeftFrameHeight;

            ctx.drawImage(
                this.walkLeftSheet,
                sxL,
                syL,
                swL,
                shL,
                screenX,
                screenY + bobOffset,
                this.width,
                this.height
            );
            return; // do not draw any fallback
        }

        // Walking-right animation using spritesheet
        if (
            this.direction === 'right' &&
            this.walkRightSheet &&
            this.walkRightSheet.complete &&
            (this.walkRightSheet.naturalWidth || this.walkRightSheet.width) > 0
        ) {
            const totalFrames = Math.max(1, this.walkRightFrameCount);

            // If moving, cycle frames; if idle, use first frame
            const frameIndex = this.moving
                ? Math.floor(Date.now() / 100) % totalFrames
                : 0;

            const col = frameIndex % this.walkRightCols;
            const row = Math.floor(frameIndex / this.walkRightCols);

            // Each cell is 512x512, actual frame 256x256 centered → offset 128
            const cellWidth = (this.walkRightSheet.naturalWidth || this.walkRightSheet.width) / this.walkRightCols;
            const cellHeight = (this.walkRightSheet.naturalHeight || this.walkRightSheet.height) / this.walkRightRows;
            const offsetX = (cellWidth - this.walkRightFrameWidth) / 2;
            const offsetY = (cellHeight - this.walkRightFrameHeight) / 2;

            const sx = col * cellWidth + offsetX;
            const sy = row * cellHeight + offsetY;
            const sw = this.walkRightFrameWidth;
            const sh = this.walkRightFrameHeight;

            ctx.drawImage(
                this.walkRightSheet,
                sx,
                sy,
                sw,
                sh,
                screenX,
                screenY + bobOffset,
                this.width,
                this.height
            );
            return; // do not draw fallback sprite too
        } else {
            // Get the sprite for current direction (single-frame)
            const sprite = this.sprites[this.direction];
            
            if (sprite && sprite.complete && sprite.naturalWidth > 0) {
                // Draw sprite image scaled up
                ctx.drawImage(sprite, screenX, screenY + bobOffset, this.width, this.height);
            } else {
            // Fallback to simple representation if sprite not loaded yet - make it bigger and more visible
            ctx.fillStyle = '#00CED1'; // Cyan for space hero
            ctx.fillRect(screenX, screenY + bobOffset, this.width, this.height);
            
            // Add glow effect
            ctx.shadowColor = '#00CED1';
            ctx.shadowBlur = 15;
            ctx.fillRect(screenX, screenY + bobOffset, this.width, this.height);
            ctx.shadowBlur = 0;
            
            // Draw direction indicator - larger
            ctx.fillStyle = '#000';
            const centerX = screenX + this.width / 2;
            const centerY = screenY + this.height / 2;
            
            switch (this.direction) {
                case 'up':
                    ctx.fillRect(centerX - 6, screenY + bobOffset + 8, 12, 12);
                    break;
                case 'down':
                    ctx.fillRect(centerX - 6, screenY + bobOffset + this.height - 20, 12, 12);
                    break;
                case 'left':
                    ctx.fillRect(screenX + 8, centerY + bobOffset - 6, 12, 12);
                    break;
                case 'right':
                    ctx.fillRect(screenX + this.width - 20, centerY + bobOffset - 6, 12, 12);
                    break;
            }
            }
        }
    }
}

