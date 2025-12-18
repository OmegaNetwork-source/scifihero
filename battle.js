// Battle system
class Battle {
    constructor(playerPokemon, wildPokemon, villain = null) {
        this.playerPokemon = playerPokemon;
        this.wildPokemon = wildPokemon;
        this.villain = villain; // Villain object if this is a villain battle
        this.state = 'actions'; // actions, moves, message
        this.turn = 'player'; // player or enemy
        this.captured = false;
        this.ran = false;
        this.animationRunning = false;
        this.playerBattleSprite = null;
        this.loadPlayerBattleSprite();
    }
    
    loadPlayerBattleSprite() {
        const img = new Image();
        img.onload = () => {
            console.log('Player battle sprite loaded');
        };
        img.onerror = () => {
            console.error('Failed to load player battle sprite: Assets/battle main character.png');
        };
        img.src = 'Assets/battle main character.png';
        this.playerBattleSprite = img;
    }
    
    async start() {
        const battleScreen = document.getElementById('battle-screen');
        battleScreen.classList.remove('hidden');
        
        this.updateUI();
        this.drawPokemon();
        // Start animation loop only if not already running
        if (!this.animationRunning) {
            this.animationRunning = true;
            this.animate();
        }
        const encounterMessage = this.villain 
            ? `Villain ${this.villain.villainType} appeared! Prepare for battle!` 
            : `A wild ${this.wildPokemon.name} appeared!`;
        await showBattleMessage(encounterMessage, 2000);
        
        this.setupEventListeners();
    }
    
    animate() {
        // Continue animation while battle is active and screen is visible
        const battleScreen = document.getElementById('battle-screen');
        if (battleScreen && !battleScreen.classList.contains('hidden') && 
            this.state !== 'ended' && !this.captured && !this.ran) {
            this.drawPokemon();
            requestAnimationFrame(() => this.animate());
        } else {
            this.animationRunning = false;
        }
    }
    
    drawPokemon() {
        // Draw Pokemon sprites/representations in battle
        const battleUI = document.getElementById('battle-ui');
        let canvas = document.getElementById('battle-canvas');
        
        // Create canvas if it doesn't exist, otherwise reuse it
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            canvas.style.position = 'absolute';
            canvas.style.top = '0';
            canvas.style.left = '0';
            canvas.style.zIndex = '1';
            canvas.style.width = '100%';
            canvas.style.height = '100%';
            canvas.id = 'battle-canvas';
            battleUI.appendChild(canvas);
        }
        
        const ctx = canvas.getContext('2d');
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Reset transform to ensure correct orientation
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        
        // Bob animation values
        const villainBob = Math.sin(Date.now() / 500) * 5; // Bob 5 pixels
        const playerBob = Math.sin((Date.now() + 250) / 500) * 5; // Offset bob for player
        
        // Draw enemy (villain or Pokemon) (top right, positioned on edge)
        const enemyX = canvas.width * 0.75;
        const enemyY = canvas.height * 0.35; // Moved up slightly
        
        if (this.villain && this.villain.sprite) {
            // Wait for image to load if not ready
            if (this.villain.sprite.complete && this.villain.sprite.naturalWidth > 0) {
                // Draw purple guy from spritesheet - positioned so bottom aligns with ground/edge
                const baseSize = 250;
                // Idle "breathing" / drooling animation via scale
                const scale = 1 + Math.sin(Date.now() / 400) * 0.05;
                const villainSize = baseSize * scale;
                // Position villain so bottom is near the ground level (moved up)
                const villainBottomY = canvas.height * 0.60; // Moved up from 0.65
                const villainDrawY = villainBottomY - villainSize + villainBob; // Add bobbing
                const villainCenterX = enemyX;
                const villainCenterY = villainDrawY + villainSize / 2;
                
                // Draw aurora/glow effect around villain
                const glowSize = villainSize + 40;
                const gradient = ctx.createRadialGradient(
                    villainCenterX, villainCenterY, villainSize / 2,
                    villainCenterX, villainCenterY, glowSize / 2
                );
                gradient.addColorStop(0, 'rgba(255, 20, 147, 0)');
                gradient.addColorStop(0.3, 'rgba(255, 100, 150, 0.3)');
                gradient.addColorStop(0.6, 'rgba(255, 140, 0, 0.4)');
                gradient.addColorStop(1, 'rgba(255, 215, 0, 0.2)');
                
                // Draw multiple glow layers for aurora effect
                for (let i = 0; i < 3; i++) {
                    const offset = i * 5;
                    ctx.fillStyle = gradient;
                    ctx.beginPath();
                    ctx.arc(villainCenterX + offset, villainCenterY, glowSize / 2 + (i * 10), 0, Math.PI * 2);
                    ctx.fill();
                }
                
                // Draw pulsing glow
                const pulse = Math.sin(Date.now() / 500) * 5 + 5;
                ctx.fillStyle = `rgba(255, 100, 150, ${0.2 + pulse * 0.01})`;
                ctx.beginPath();
                ctx.arc(villainCenterX, villainCenterY, glowSize / 2 + pulse, 0, Math.PI * 2);
                ctx.fill();
                
                // Animate purple guy using same spritesheet logic as overworld
                const sheet = this.villain.sprite;
                const frameWidth = this.villain.frameWidth || 256;
                const frameHeight = this.villain.frameHeight || 256;
                const cols = this.villain.sheetCols || 6;
                const rows = this.villain.sheetRows || 6;
                const totalFrames = Math.max(1, this.villain.frameCount || cols * rows);
                const frameIndex = Math.floor(Date.now() / 100) % totalFrames;
                const col = frameIndex % cols;
                const row = Math.floor(frameIndex / cols);

                const cellSize = 512;
                const offset = (cellSize - frameWidth) / 2; // 128px padding
                const sx = col * cellSize + offset;
                const sy = row * cellSize + offset;
                const sw = frameWidth;
                const sh = frameHeight;

                // Draw villain image on top (with bobbing and breathing scale)
                ctx.drawImage(
                    sheet,
                    sx,
                    sy,
                    sw,
                    sh,
                    enemyX - villainSize / 2,
                    villainDrawY,
                    villainSize,
                    villainSize
                );
            } else {
                // Image not loaded yet, draw placeholder with glow
                ctx.fillStyle = '#8B0000';
                const villainSize = 200;
                const villainBottomY = canvas.height * 0.60;
                const villainDrawY = villainBottomY - villainSize;
                const villainCenterX = enemyX;
                const villainCenterY = villainDrawY + villainSize / 2;
                
                // Draw glow
                const glowGradient = ctx.createRadialGradient(
                    villainCenterX, villainCenterY, 0,
                    villainCenterX, villainCenterY, 120
                );
                glowGradient.addColorStop(0, 'rgba(255, 20, 147, 0.5)');
                glowGradient.addColorStop(1, 'rgba(255, 20, 147, 0)');
                ctx.fillStyle = glowGradient;
                ctx.beginPath();
                ctx.arc(villainCenterX, villainCenterY, 120, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#8B0000';
                ctx.fillRect(enemyX - villainSize / 2, villainDrawY, villainSize, villainSize);
                ctx.fillStyle = '#FFF';
                ctx.font = '24px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('VILLAIN', enemyX, villainCenterY);
            }
        } else {
            // Draw Pokemon sprite/emoji (with bobbing)
            ctx.font = '120px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#333';
            ctx.fillText(this.wildPokemon.sprite || '?', enemyX, enemyY + villainBob);
        }
        
        // Draw player character (bottom left, moved up and to the left with bobbing)
        const playerX = canvas.width * 0.20; // Moved left from 0.25
        const playerY = canvas.height * 0.50 + playerBob; // Moved up more for better edge position
        const playerSize = 200; // Size for player character in battle
        const playerCenterX = playerX;
        const playerCenterY = playerY;
        
        if (this.playerBattleSprite && this.playerBattleSprite.complete && this.playerBattleSprite.naturalWidth > 0) {
            // Draw white aura/glow effect around player
            const glowSize = playerSize + 40;
            const glowGradient = ctx.createRadialGradient(
                playerCenterX, playerCenterY, playerSize / 2,
                playerCenterX, playerCenterY, glowSize / 2
            );
            glowGradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
            glowGradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.4)');
            glowGradient.addColorStop(0.6, 'rgba(255, 255, 255, 0.3)');
            glowGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            
            // Draw multiple glow layers for aura effect
            for (let i = 0; i < 3; i++) {
                const offset = i * 5;
                ctx.fillStyle = glowGradient;
                ctx.beginPath();
                ctx.arc(playerCenterX + offset, playerCenterY, glowSize / 2 + (i * 10), 0, Math.PI * 2);
                ctx.fill();
            }
            
            // Draw pulsing white glow
            const pulse = Math.sin(Date.now() / 600) * 8 + 8;
            ctx.fillStyle = `rgba(255, 255, 255, ${0.2 + pulse * 0.02})`;
            ctx.beginPath();
            ctx.arc(playerCenterX, playerCenterY, glowSize / 2 + pulse, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw player battle sprite image on top
            ctx.drawImage(
                this.playerBattleSprite,
                playerX - playerSize / 2,
                playerY - playerSize / 2,
                playerSize,
                playerSize
            );
        } else {
            // Fallback to text if sprite not loaded yet (with aura)
            const glowGradient = ctx.createRadialGradient(
                playerCenterX, playerCenterY, 60,
                playerCenterX, playerCenterY, 120
            );
            glowGradient.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
            glowGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = glowGradient;
            ctx.beginPath();
            ctx.arc(playerCenterX, playerCenterY, 120, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.font = '120px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#333';
            ctx.fillText(this.playerPokemon.sprite || '?', playerX, playerY);
        }
        
        ctx.restore();
    }
    
    setupEventListeners() {
        // Battle action buttons
        document.querySelectorAll('.battle-btn').forEach(btn => {
            btn.onclick = (e) => {
                const action = e.target.dataset.action;
                this.handleAction(action);
            };
        });
        
        // Move buttons
        document.querySelectorAll('.move-btn').forEach(btn => {
            btn.onclick = (e) => {
                const moveIndex = parseInt(e.target.dataset.move);
                this.useMove(moveIndex);
            };
        });
    }
    
    updateUI() {
        // Update enemy Pokemon info - use villain name if it's a villain battle
        const enemyName = this.villain ? `VILLAIN ${this.villain.villainType}` : this.wildPokemon.name;
        document.getElementById('enemy-name').textContent = enemyName;
        updateHPBar('enemy-hp-fill', this.wildPokemon.currentHP, this.wildPokemon.maxHP);
        document.getElementById('enemy-hp-text').textContent = 
            `HP: ${this.wildPokemon.currentHP}/${this.wildPokemon.maxHP}`;
        
        // Update player Pokemon info
        document.getElementById('player-name').textContent = this.playerPokemon.name;
        updateHPBar('player-hp-fill', this.playerPokemon.currentHP, this.playerPokemon.maxHP);
        document.getElementById('player-hp-text').textContent = 
            `HP: ${this.playerPokemon.currentHP}/${this.playerPokemon.maxHP}`;
        
        // Update move buttons
        const moveButtons = document.querySelectorAll('.move-btn');
        this.playerPokemon.moves.forEach((move, index) => {
            if (moveButtons[index]) {
                moveButtons[index].textContent = `${move.name} PP:${move.currentPP}/${move.pp}`;
                moveButtons[index].disabled = move.currentPP <= 0;
            }
        });
        
        // Show/hide UI elements based on state
        if (this.state === 'actions') {
            document.getElementById('battle-actions').classList.remove('hidden');
            document.getElementById('battle-moves').classList.add('hidden');
        } else if (this.state === 'moves') {
            document.getElementById('battle-actions').classList.add('hidden');
            document.getElementById('battle-moves').classList.remove('hidden');
        }
        
        // Redraw Pokemon/villain sprites if needed
        this.drawPokemon();
    }
    
    async handleAction(action) {
        switch (action) {
            case 'fight':
                this.state = 'moves';
                this.updateUI();
                break;
            case 'pokemon':
                await this.showPokemonMenu();
                break;
            case 'item':
                await this.showItemMenu();
                break;
            case 'run':
                await this.tryRun();
                break;
        }
    }
    
    async useMove(moveIndex) {
        const move = this.playerPokemon.useMove(moveIndex);
        if (!move) {
            await showBattleMessage(`${this.playerPokemon.name} can't use that move!`, 1500);
            return;
        }
        
        this.state = 'message';
        this.updateUI();
        
        await showBattleMessage(`${this.playerPokemon.name} used ${move.name}!`, 1500);
        
        if (move.power > 0) {
            const damage = calculateDamage(this.playerPokemon, this.wildPokemon, move);
            const effectiveness = getTypeEffectiveness(move.type, this.wildPokemon.types);
            let effectivenessMsg = '';
            if (effectiveness > 1) {
                effectivenessMsg = "It's super effective! ";
            } else if (effectiveness < 1 && effectiveness > 0) {
                effectivenessMsg = "It's not very effective... ";
            } else if (effectiveness === 0) {
                effectivenessMsg = "It doesn't affect the enemy! ";
            }
            
            const fainted = this.wildPokemon.takeDamage(damage);
            this.updateUI();
            
            if (effectiveness === 0) {
                await showBattleMessage(effectivenessMsg, 1500);
            } else {
                await showBattleMessage(`${effectivenessMsg}${this.wildPokemon.name} took ${damage} damage!`, 1500);
            }
            
            if (fainted) {
                await showBattleMessage(`${this.wildPokemon.name} fainted!`, 2000);
                this.endBattle(false);
                return;
            }
        } else {
            await showBattleMessage(`But it had no effect!`, 1500);
        }
        
        // Enemy turn
        await this.enemyTurn();
    }
    
    async enemyTurn() {
        if (this.wildPokemon.isFainted() || this.captured || this.ran) return;
        
        const availableMoves = this.wildPokemon.moves.filter(m => m.currentPP > 0);
        if (availableMoves.length === 0) {
            await showBattleMessage(`${this.wildPokemon.name} has no moves left!`, 1500);
            this.state = 'actions';
            this.updateUI();
            return;
        }
        
        const move = randomChoice(availableMoves);
        const moveIndex = this.wildPokemon.moves.indexOf(move);
        this.wildPokemon.useMove(moveIndex);
        
        await showBattleMessage(`Wild ${this.wildPokemon.name} used ${move.name}!`, 1500);
        
        if (move.power > 0) {
            const damage = calculateDamage(this.wildPokemon, this.playerPokemon, move);
            const effectiveness = getTypeEffectiveness(move.type, this.playerPokemon.types);
            let effectivenessMsg = '';
            if (effectiveness > 1) {
                effectivenessMsg = "It's super effective! ";
            } else if (effectiveness < 1 && effectiveness > 0) {
                effectivenessMsg = "It's not very effective... ";
            }
            
            const fainted = this.playerPokemon.takeDamage(damage);
            this.updateUI();
            
            await showBattleMessage(`${effectivenessMsg}${this.playerPokemon.name} took ${damage} damage!`, 1500);
            
            if (fainted) {
                await showBattleMessage(`${this.playerPokemon.name} fainted!`, 2000);
                
                if (game.player.hasAlivePokemon()) {
                    await showBattleMessage('Choose another Pokemon!', 1500);
                    // In a full game, you'd show Pokemon selection here
                    this.endBattle(false);
                } else {
                    await showBattleMessage('You blacked out!', 2000);
                    this.endBattle(false);
                }
                return;
            }
        }
        
        this.state = 'actions';
        this.updateUI();
    }
    
    async tryRun() {
        // Simplified run calculation
        const playerSpeed = this.playerPokemon.speed;
        const enemySpeed = this.wildPokemon.speed;
        
        if (playerSpeed > enemySpeed || Math.random() > 0.3) {
            this.ran = true;
            await showBattleMessage('Got away safely!', 1500);
            this.endBattle(false);
        } else {
            await showBattleMessage("Can't escape!", 1500);
            await this.enemyTurn();
        }
    }
    
    async showPokemonMenu() {
        // Simplified - just show message
        await showBattleMessage('Choose a Pokemon to switch!', 1500);
        // In full game, show Pokemon selection UI
    }
    
    async showItemMenu() {
        // Check if player has Pokeballs
        if (typeof game !== 'undefined' && game.player && game.player.inventory.pokeball > 0) {
            await this.tryCatch();
        } else {
            await showBattleMessage('You have no Pokeballs!', 1500);
            this.state = 'actions';
            this.updateUI();
        }
    }
    
    async tryCatch() {
        if (typeof game === 'undefined' || !game.player || game.player.inventory.pokeball <= 0) {
            await showBattleMessage('You have no Pokeballs!', 1500);
            this.state = 'actions';
            this.updateUI();
            return;
        }
        
        game.player.useItem('pokeball');
        await showBattleMessage('You threw a Pokeball!', 1500);
        
        const catchRate = this.wildPokemon.calculateCatchRate(
            this.wildPokemon.currentHP,
            this.wildPokemon.maxHP
        );
        
        // Add some animation delay for suspense
        await sleep(1000);
        
        if (Math.random() < catchRate) {
            this.captured = true;
            await showBattleMessage(`Gotcha! ${this.wildPokemon.name} was caught!`, 2000);
            
            if (game.player.addPokemon(this.wildPokemon)) {
                await showBattleMessage(`${this.wildPokemon.name} was added to your party!`, 2000);
            } else {
                await showBattleMessage('Your party is full! Pokemon was sent to PC.', 2000);
            }
            
            this.endBattle(true);
        } else {
            await showBattleMessage(`${this.wildPokemon.name} broke free!`, 1500);
            await this.enemyTurn();
        }
    }
    
    endBattle(captured) {
        const battleScreen = document.getElementById('battle-screen');
        battleScreen.classList.add('hidden');
        
        // Stop animation loop
        this.state = 'ended';
        this.animationRunning = false;
        
        // Remove battle canvas
        const battleCanvas = document.getElementById('battle-canvas');
        if (battleCanvas) battleCanvas.remove();
        
        // Clean up event listeners
        document.querySelectorAll('.battle-btn').forEach(btn => {
            btn.onclick = null;
        });
        document.querySelectorAll('.move-btn').forEach(btn => {
            btn.onclick = null;
        });
        
        if (typeof game !== 'undefined') {
            game.setState('playing');
            if (captured) {
                game.updateUI();
            }
        }
    }
}

