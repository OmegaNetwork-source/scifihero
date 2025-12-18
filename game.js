// Main game engine
const game = {
    canvas: null,
    ctx: null,
    player: null,
    map: null,
    levels: null,
    npcs: [],
    villains: [],
    keys: {},
    camera: { x: 0, y: 0 },
    state: 'playing', // playing, menu, dialog, battle
    lastTime: 0,
    currentVillain: null,
    stars: [],
    
    resizeCanvas() {
        // Fullscreen - no header
        const availableHeight = window.innerHeight;
        const availableWidth = window.innerWidth;
        
        // Set canvas to fill available space
        this.canvas.width = availableWidth;
        this.canvas.height = availableHeight;
    },
    
    init() {
        // Setup main menu first
        this.setupMainMenu();
    },
    
    setupMainMenu() {
        // Setup main menu buttons
        document.getElementById('new-game-btn').onclick = () => {
            this.startNewGame();
        };
        
        document.getElementById('continue-btn').onclick = () => {
            this.continueGame();
        };
        
        document.getElementById('options-btn').onclick = () => {
            this.showOptions();
        };
    },
    
    startNewGame() {
        // Hide main menu
        document.getElementById('main-menu-screen').classList.add('hidden');
        // Show game container
        document.getElementById('game-container').classList.remove('hidden');
        
        // Initialize game
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Set canvas size to fill available space
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Initialize level system (disabled - using tile-based map instead)
        // this.levels = new LevelSystem();
        this.levels = null;
        
        // Initialize game objects
        // Wide map tuned for horizontal side-scrolling
        this.map = new Map(200, 60);
        const tileSize = this.map.tileSize;
        const pathY = this.map.height - 5;
        const pathThickness = 3;
        const platformTop = (pathY - Math.floor(pathThickness / 2)) * tileSize;
        // Place player so their feet sit on top of the platform (player height ≈ 96)
        const startY = platformTop - 96;
        // Start player near the left edge on the ground lane (we'll lock Y in movement)
        this.player = new Player(50, startY);
        
        // Give player a starter Pokemon
        const starter = new Pokemon('pikachu', 5);
        this.player.addPokemon(starter);
        
        // No NPCs for this side-scroller layout (removes random blue squares)
        this.npcs = [];
        
        // Create villains - single purple guy across the map
        this.villains = [];
        if (this.map) {
            const mapWidth = this.map.width * this.map.tileSize;
            const mapHeight = this.map.height * this.map.tileSize;
            this.villains = createVillains(mapWidth, mapHeight, 1);
            // Snap villains so their feet sit on the same platform as the player
            const tileSize = this.map.tileSize;
            const pathThickness = 3;
            const platformTop = (pathY - Math.floor(pathThickness / 2)) * tileSize;
            this.villains.forEach(v => {
                v.y = platformTop - v.height;
            });
        }

        // Generate starfield background
        this.generateStars();
        
        // Setup input
        this.setupInput();
        
        // Setup UI
        this.setupUI();
        
        // Show intro dialog
        this.showIntroDialog();
        
        // Initialize camera to center on player
        this.camera.x = this.player.x - this.canvas.width / 2;
        this.camera.y = this.player.y - this.canvas.height / 2;
        
        // Start game loop
        this.gameLoop();
    },
    
    showIntroDialog() {
        // Pause game loop during intro
        this.setState('intro');
        
        const introImage = new Image();
        introImage.onload = () => {
            // Create intro sequence with animation
            startIntroSequence(introImage, () => {
                // Callback after intro sequence is complete - start the game
                this.setState('playing');
            });
        };
        introImage.onerror = () => {
            console.error('Failed to load intro image: Assets/talking.png');
            // If image fails, just show dialog and continue
            showDialog('ITS TIME TO FUCK SHIT UP', () => {
                this.setState('playing');
            });
        };
        introImage.src = 'Assets/talking.png';
    },
    
    continueGame() {
        // Try to load saved game
        const saveData = localStorage.getItem('pokemonSave');
        if (saveData) {
            try {
                // Hide main menu
                document.getElementById('main-menu-screen').classList.add('hidden');
                // Show game container
                document.getElementById('game-container').classList.remove('hidden');
                
                // Initialize game
                this.canvas = document.getElementById('game-canvas');
                this.ctx = this.canvas.getContext('2d');
                
                // Set canvas size
                this.resizeCanvas();
                window.addEventListener('resize', () => this.resizeCanvas());
                
                // Load saved data
                const data = JSON.parse(saveData);
                
                // Initialize level system (disabled - using tile-based map instead)
                // this.levels = new LevelSystem();
                this.levels = null;
                
                // Same side-scroller map layout when continuing
                this.map = new Map(200, 60);
                const tileSize = this.map.tileSize;
                const pathY = this.map.height - 5;
                const pathThickness = 3;
                const platformTop = (pathY - Math.floor(pathThickness / 2)) * tileSize;
                const defaultY = platformTop - 96;
                this.player = new Player(data.player.x || 50, data.player.y || defaultY);
                this.player.money = data.player.money || 3000;
                this.player.inventory = data.player.inventory || { pokeball: 10, potion: 5 };
                
                // Restore Pokemon party
                if (data.player.party && data.player.party.length > 0) {
                    data.player.party.forEach(p => {
                        const pokemon = new Pokemon(p.species, p.level);
                        pokemon.currentHP = p.currentHP || pokemon.maxHP;
                        this.player.addPokemon(pokemon);
                    });
                } else {
                    // Default starter if no party
                    const starter = new Pokemon('pikachu', 5);
                    this.player.addPokemon(starter);
                }
                
                // No NPCs for this side-scroller layout (removes random blue squares)
                this.npcs = [];
                
                // Create villains - single purple guy across the map
                this.villains = [];
                if (this.map) {
                    const mapWidth = this.map.width * this.map.tileSize;
                    const mapHeight = this.map.height * this.map.tileSize;
                    this.villains = createVillains(mapWidth, mapHeight, 1);
                    const tileSize = this.map.tileSize;
                    const pathThickness = 3;
                    const platformTop = (pathY - Math.floor(pathThickness / 2)) * tileSize;
                    this.villains.forEach(v => {
                        v.y = platformTop - v.height;
                    });
                }

                // Regenerate starfield background
                this.generateStars();
                
                // Setup input
                this.setupInput();
                
                // Setup UI
                this.setupUI();
                
                // Start game loop
                this.gameLoop();
            } catch (e) {
                console.error('Failed to load save:', e);
                alert('Failed to load saved game. Starting new game instead.');
                this.startNewGame();
            }
        } else {
            alert('No saved game found. Starting new game.');
            this.startNewGame();
        }
    },
    
    showOptions() {
        document.getElementById('options-screen').classList.remove('hidden');
        document.getElementById('close-options').onclick = () => {
            document.getElementById('options-screen').classList.add('hidden');
        };
    },
    
    setupInput() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            
            // Handle menu toggle
            if (e.key === 'Escape' && this.state === 'playing') {
                this.toggleMenu();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
    },
    
    setupUI() {
        // Menu buttons
        document.querySelectorAll('.menu-btn').forEach(btn => {
            btn.onclick = (e) => {
                const menu = e.target.dataset.menu;
                this.handleMenuAction(menu);
            };
        });
        
        // Close buttons
        document.getElementById('close-pokemon').onclick = () => {
            document.getElementById('pokemon-screen').classList.add('hidden');
            this.setState('playing');
        };
        
        document.getElementById('close-bag').onclick = () => {
            document.getElementById('bag-screen').classList.add('hidden');
            this.setState('playing');
        };
        
        // Options close button
        const closeOptionsBtn = document.getElementById('close-options');
        if (closeOptionsBtn) {
            closeOptionsBtn.onclick = () => {
                document.getElementById('options-screen').classList.add('hidden');
            };
        }
        
        this.updateUI();
    },
    
    updateUI() {
        document.getElementById('money-amount').textContent = this.player.money;
        
        // Update Pokemon list if screen is open
        const pokemonScreen = document.getElementById('pokemon-screen');
        if (!pokemonScreen.classList.contains('hidden')) {
            this.updatePokemonScreen();
        }
        
        // Update bag if screen is open
        const bagScreen = document.getElementById('bag-screen');
        if (!bagScreen.classList.contains('hidden')) {
            this.updateBagScreen();
        }
    },
    
    updatePokemonScreen() {
        const list = document.getElementById('pokemon-list');
        list.innerHTML = '';
        
        if (this.player.party.length === 0) {
            list.innerHTML = '<div style="padding: 20px; text-align: center;">No Pokemon in party</div>';
            return;
        }
        
        this.player.party.forEach((pokemon, index) => {
            const item = document.createElement('div');
            item.className = 'pokemon-item';
            const status = pokemon.isFainted() ? ' (FAINTED)' : '';
            item.innerHTML = `
                <strong>${pokemon.name}</strong> Lv.${pokemon.level}${status}<br>
                HP: ${pokemon.currentHP}/${pokemon.maxHP}<br>
                Type: ${pokemon.types.join('/')}
            `;
            list.appendChild(item);
        });
    },
    
    updateBagScreen() {
        const list = document.getElementById('bag-items');
        list.innerHTML = '';
        
        Object.entries(this.player.inventory).forEach(([item, quantity]) => {
            if (quantity > 0) {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'bag-item';
                itemDiv.textContent = `${item.toUpperCase()}: ${quantity}`;
                list.appendChild(itemDiv);
            }
        });
        
        if (list.innerHTML === '') {
            list.innerHTML = '<div style="padding: 20px; text-align: center;">Bag is empty</div>';
        }
    },
    
    handleMenuAction(menu) {
        switch (menu) {
            case 'pokemon':
                this.updatePokemonScreen();
                document.getElementById('pokemon-screen').classList.remove('hidden');
                this.setState('menu');
                break;
            case 'bag':
                this.updateBagScreen();
                document.getElementById('bag-screen').classList.remove('hidden');
                this.setState('menu');
                break;
            case 'save':
                this.saveGame();
                showDialog('Game saved!', () => {
                    this.toggleMenu();
                });
                break;
            case 'exit':
                this.toggleMenu();
                break;
        }
    },
    
    toggleMenu() {
        const menuScreen = document.getElementById('menu-screen');
        if (menuScreen.classList.contains('hidden')) {
            menuScreen.classList.remove('hidden');
            this.setState('menu');
        } else {
            menuScreen.classList.add('hidden');
            this.setState('playing');
        }
    },
    
    setState(newState) {
        this.state = newState;
    },

    generateStars() {
        this.stars = [];
        if (!this.map || !this.canvas) return;
        const mapPixelWidth = this.map.width * this.map.tileSize;
        const mapPixelHeight = this.map.height * this.map.tileSize;
        const starCount = 250;

        for (let i = 0; i < starCount; i++) {
            this.stars.push({
                x: Math.random() * mapPixelWidth,
                y: Math.random() * mapPixelHeight * 0.8, // mostly above the ground
                size: Math.random() * 2 + 1,
                alpha: 0.5 + Math.random() * 0.5,
                twinkleSpeed: 0.001 + Math.random() * 0.002
            });
        }
    },
    
    handlePlayerMovement() {
        if (this.state !== 'playing') return;
        
        // Lock the player onto a horizontal platform near the bottom for side-scroller feel.
        const tileSize = this.map ? this.map.tileSize : 16;
        const pathY = this.map ? (this.map.height - 5) : 0; // same formula as Map.generateMap
        const pathThickness = 3;
        const platformTop = (pathY - Math.floor(pathThickness / 2)) * tileSize;
        const groundY = platformTop - this.player.height;
        this.player.y = groundY;
        
        let newX = this.player.x;
        let moved = false;
        
        // SIDE-SCROLLER: only allow left / right movement
        if (this.keys['arrowleft'] || this.keys['a']) {
            newX -= this.player.speed;
            this.player.direction = 'left';
            moved = true;
        }
        if (this.keys['arrowright'] || this.keys['d']) {
            newX += this.player.speed;
            this.player.direction = 'right';
            moved = true;
        }
        
        if (moved) {
            const mapWidth = this.map ? this.map.width * this.map.tileSize : 10000;

            // Wrap horizontally for continuous/ongoing level
            if (newX < 0) {
                newX = mapWidth - this.player.width;
            } else if (newX > mapWidth - this.player.width) {
                newX = 0;
            }

            this.player.x = newX;
            this.player.y = groundY;
            this.player.moving = true;
            this.player.steps++;
            
            // Check for NPC collision
            for (const npc of this.npcs) {
                if (npc.checkCollision(this.player.x, this.player.y, this.player.width, this.player.height)) {
                    // Allow interaction every few steps to prevent spam
                    const lastInteraction = npc.lastInteractionStep || 0;
                    if (this.player.steps - lastInteraction > 10) {
                        npc.lastInteractionStep = this.player.steps;
                        // Sometimes use random dialog for variety
                        const dialog = Math.random() < 0.3 ? randomChoice(NPC_DIALOGS) : npc.dialog;
                        showDialog(dialog);
                    }
                }
            }
            
            // Check for villain encounter
            for (const villain of this.villains) {
                if (!villain.encountered && villain.checkCollision(this.player.x, this.player.y, this.player.width, this.player.height)) {
                    villain.encountered = true;
                    this.currentVillain = villain;
                    this.startVillainEncounter(villain);
                    break;
                }
            }
        } else {
            this.player.moving = false;
        }
    },
    
    async startWildEncounter() {
        // Wild encounters disabled – all battles are against purple guy
        return;
    },
    
    async startVillainEncounter(villain) {
        if (!this.player.hasAlivePokemon()) {
            showDialog('You need at least one Pokemon to battle!');
            villain.encountered = false; // Reset so they can try again
            return;
        }
        
        // Wait for villain sprite to load if needed
        if (villain.sprite && !villain.sprite.complete) {
            await new Promise((resolve) => {
                if (villain.sprite.complete) {
                    resolve();
                } else {
                    const timeout = setTimeout(resolve, 2000); // Timeout after 2 seconds
                    villain.sprite.onload = () => {
                        clearTimeout(timeout);
                        resolve();
                    };
                    villain.sprite.onerror = () => {
                        clearTimeout(timeout);
                        resolve(); // Continue even if fails
                    };
                }
            });
        }
        
        this.setState('battle');
        // Create a villain Pokemon (stronger than wild Pokemon)
        const villainPokemon = createWildPokemon('grass', [8, 12]);
        // Set villain name
        villainPokemon.name = `VILLAIN ${villain.villainType}`;
        const playerPokemon = this.player.getFirstAlivePokemon();
        
        const battle = new Battle(playerPokemon, villainPokemon, villain);
        await battle.start();
    },
    
    updateCamera() {
        // Side-scroller camera: follow player horizontally and keep them on a fixed ground lane.
        const mapPixelWidth = this.map ? this.map.width * this.map.tileSize : this.canvas.width;
        const mapPixelHeight = this.map ? this.map.height * this.map.tileSize : this.canvas.height;

        const tileSize = this.map ? this.map.tileSize : 16;
        const pathY = this.map ? (this.map.height - 5) : 0;
        const pathThickness = 3;
        const platformTop = (pathY - Math.floor(pathThickness / 2)) * tileSize;
        const groundY = platformTop - this.player.height;

        // Horizontal follow without hard edges to keep the looping illusion
        let camX = this.player.x - this.canvas.width / 2;
        // allow camera to move freely; Map.draw wraps tiles

        // Vertical: keep centered on the ground lane, clamped to map bounds
        let camY = groundY - this.canvas.height / 2;
        camY = Math.max(0, Math.min(camY, Math.max(0, mapPixelHeight - this.canvas.height)));

        this.camera.x = camX;
        this.camera.y = camY;
    },
    
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw deep-space background
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Starfield (parallax, looping with map)
        if (this.stars && this.stars.length && this.map) {
            const mapPixelWidth = this.map.width * this.map.tileSize;
            const mapPixelHeight = this.map.height * this.map.tileSize;
            this.stars.forEach(star => {
                // Parallax scrolling: move slower than foreground
                const parallax = 0.5;
                let sx = star.x - this.camera.x * parallax;
                let sy = star.y - this.camera.y * parallax;

                // Wrap stars horizontally with the map width
                sx = ((sx % mapPixelWidth) + mapPixelWidth) % mapPixelWidth;

                if (sx >= 0 && sx <= this.canvas.width && sy >= 0 && sy <= this.canvas.height) {
                    const t = Date.now() * star.twinkleSpeed;
                    const alpha = star.alpha * (0.7 + 0.3 * Math.sin(t));
                    this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
                    this.ctx.fillRect(sx, sy, star.size, star.size);
                }
            });
        }
        
        // Draw tile-based map (using new pixel-perfect style)
        if (this.map) {
            this.map.draw(this.ctx, this.camera.x, this.camera.y, this.canvas.width, this.canvas.height);
        }
        
        // Optionally draw level backgrounds (can be disabled if using tile-based system)
        // if (this.levels) {
        //     this.levels.draw(this.ctx, this.camera.x, this.camera.y, this.canvas.width, this.canvas.height);
        // }
        
        // Draw NPCs
        this.npcs.forEach(npc => {
            if (npc.x > this.camera.x - 20 && npc.x < this.camera.x + this.canvas.width + 20 &&
                npc.y > this.camera.y - 20 && npc.y < this.camera.y + this.canvas.height + 20) {
                npc.draw(this.ctx, this.camera.x, this.camera.y);
            }
        });
        
        // Draw villains
        this.villains.forEach(villain => {
            if (!villain.encountered && 
                villain.x > this.camera.x - 100 && villain.x < this.camera.x + this.canvas.width + 100 &&
                villain.y > this.camera.y - 100 && villain.y < this.camera.y + this.canvas.height + 100) {
                villain.draw(this.ctx, this.camera.x, this.camera.y);
            }
        });
        
        // Draw player
        this.player.draw(this.ctx, this.camera.x, this.camera.y);
    },
    
    gameLoop(currentTime = 0) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        // Skip update if too much time passed (prevents lag spikes)
        if (deltaTime < 100) {
            // Update
            this.handlePlayerMovement();
            this.updateCamera();
        }
        
        // Always render (smooth animation)
        this.render();
        
        // Next frame
        requestAnimationFrame((time) => this.gameLoop(time));
    },
    
    saveGame() {
        const saveData = {
            player: {
                x: this.player.x,
                y: this.player.y,
                money: this.player.money,
                inventory: this.player.inventory,
                party: this.player.party.map(p => ({
                    species: p.species,
                    level: p.level,
                    currentHP: p.currentHP,
                    maxHP: p.maxHP
                }))
            }
        };
        localStorage.setItem('pokemonSave', JSON.stringify(saveData));
    },
    
    loadGame() {
        const saveData = localStorage.getItem('pokemonSave');
        if (saveData) {
            try {
                const data = JSON.parse(saveData);
                // Restore game state
                // This is simplified - in full game would restore everything
            } catch (e) {
                console.error('Failed to load save:', e);
            }
        }
    }
};

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    game.init();
});

