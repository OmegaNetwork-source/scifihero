// Utility functions

function random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max) {
    return Math.random() * (max - min) + min;
}

function randomChoice(array) {
    return array[random(0, array.length - 1)];
}

function weightedRandom(weightedArray) {
    const totalWeight = weightedArray.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;
    
    for (const item of weightedArray) {
        random -= item.weight;
        if (random <= 0) {
            return item.name;
        }
    }
    
    return weightedArray[0].name;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function distance(x1, y1, x2, y2) {
    return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

function getTypeEffectiveness(attackType, defenderTypes) {
    let effectiveness = 1;
    
    for (const defenderType of defenderTypes) {
        const typeChart = TYPE_EFFECTIVENESS[attackType];
        if (typeChart && typeChart[defenderType] !== undefined) {
            effectiveness *= typeChart[defenderType];
        }
    }
    
    return effectiveness;
}

function calculateDamage(attacker, defender, move) {
    if (move.power === 0) return 0; // Status moves
    
    const level = attacker.level || 5;
    const attack = attacker.attack || attacker.baseAttack;
    const defense = defender.defense || defender.baseDefense;
    
    const isPhysical = ['NORMAL', 'FIGHTING', 'FLYING', 'POISON', 'GROUND', 'ROCK', 'BUG', 'GHOST'].includes(move.type);
    const attackStat = isPhysical ? attack : (attacker.specialAttack || attack);
    const defenseStat = isPhysical ? defense : (defender.specialDefense || defense);
    
    const typeEffectiveness = getTypeEffectiveness(move.type, defender.type || defender.types);
    
    // STAB (Same Type Attack Bonus)
    const stab = (attacker.type || attacker.types || []).includes(move.type) ? 1.5 : 1;
    
    const baseDamage = ((2 * level + 10) / 250) * (attackStat / defenseStat) * move.power + 2;
    const damage = Math.floor(baseDamage * stab * typeEffectiveness * randomFloat(0.85, 1.0));
    
    return Math.max(1, damage);
}

function showDialog(text, callback) {
    const dialogBox = document.getElementById('dialog-box');
    const dialogText = document.getElementById('dialog-text');
    
    // Clear any character image
    const existingImg = dialogBox.querySelector('.dialog-character');
    if (existingImg) {
        existingImg.remove();
    }
    
    dialogBox.classList.remove('hidden');
    dialogText.textContent = text;
    
    const closeDialog = () => {
        dialogBox.classList.add('hidden');
        if (callback) callback();
    };
    
    // Remove old listeners
    const newCloseDialog = () => {
        document.removeEventListener('keydown', keyHandler);
        closeDialog();
    };
    
    const keyHandler = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            newCloseDialog();
        }
    };
    
    document.addEventListener('keydown', keyHandler);
    dialogBox.onclick = newCloseDialog;
}

function startIntroSequence(characterImage, callback) {
    const introSequence = document.getElementById('intro-sequence');
    const introCharacter = document.getElementById('intro-character');
    const introCharacterContainer = document.getElementById('intro-character-container');
    const dialogBox = introSequence.querySelector('#dialog-box');
    const dialogText = dialogBox.querySelector('#dialog-text');
    const nextBtn = dialogBox.querySelector('#dialog-next-btn');
    
    // Set up character image
    introCharacter.src = characterImage.src;
    introCharacter.classList.remove('hidden');
    introSequence.classList.remove('hidden');
    
    // Dialog messages for the sequence
    const messages = [
        'ITS TIME TO FUCK SHIT UP'
    ];
    
    let currentMessageIndex = 0;
    
    // Function to show current message
    const showCurrentMessage = () => {
        if (currentMessageIndex >= messages.length) {
            // All messages shown, show middle finger image
            showMiddleFinger();
            return;
        }
        
        dialogText.textContent = messages[currentMessageIndex];
        dialogBox.classList.remove('hidden');
    };
    
    // Show middle finger image for 2 seconds
    const showMiddleFinger = () => {
        const middleFingerImg = document.getElementById('intro-middle-finger');
        console.log('showMiddleFinger called, element:', middleFingerImg);
        
        if (!middleFingerImg) {
            console.error('intro-middle-finger element not found!');
            introSequence.classList.add('hidden');
            document.removeEventListener('keydown', keyHandler);
            nextBtn.onclick = null;
            if (callback) callback();
            return;
        }
        
        // Hide dialog and character
        dialogBox.classList.add('hidden');
        introCharacterContainer.classList.add('hidden');
        
        // Set image source directly and show it
        middleFingerImg.src = 'Assets/middlefinger.png';
        middleFingerImg.style.display = 'block';
        middleFingerImg.style.visibility = 'visible';
        middleFingerImg.style.opacity = '1';
        middleFingerImg.style.position = 'fixed';
        middleFingerImg.style.top = '50%';
        middleFingerImg.style.left = '50%';
        middleFingerImg.style.transform = 'translate(-50%, -50%)';
        middleFingerImg.style.zIndex = '1000';
        middleFingerImg.style.maxWidth = '80vw';
        middleFingerImg.style.maxHeight = '80vh';
        middleFingerImg.classList.add('show');
        
        console.log('Middle finger image element:', middleFingerImg);
        console.log('Image src:', middleFingerImg.src);
        console.log('Image display:', middleFingerImg.style.display);
        
        // Check if image loads
        middleFingerImg.onload = () => {
            console.log('Image loaded successfully');
        };
        
        // After 2 seconds, hide everything and start game
        setTimeout(() => {
            middleFingerImg.style.display = 'none';
            middleFingerImg.classList.remove('show');
            introSequence.classList.add('hidden');
            // Clean up
            document.removeEventListener('keydown', keyHandler);
            nextBtn.onclick = null;
            if (callback) callback();
        }, 2000);
        middleFingerImg.onerror = () => {
            console.error('Failed to load middle finger image. Trying alternative paths...');
            // Try alternative file names/extensions
            const alternatives = [
                'Assets/middlefinger.png',
                'Assets/middle finger.png',
                'Assets/middle_finger.png',
                'Assets/middlefinger.jpg',
                'Assets/middle finger.jpg',
                'Assets/middle_finger.jpg'
            ];
            
            let altIndex = 0;
            const tryAlternative = () => {
                if (altIndex >= alternatives.length) {
                    console.error('All image paths failed. Continuing without image.');
                    introSequence.classList.add('hidden');
                    document.removeEventListener('keydown', keyHandler);
                    nextBtn.onclick = null;
                    if (callback) callback();
                    return;
                }
                
                const altImg = new Image();
                altImg.onload = () => {
                    console.log('Image loaded from alternative path:', alternatives[altIndex]);
                    middleFingerImg.src = altImg.src;
                    middleFingerImg.style.display = 'block';
                    middleFingerImg.style.visibility = 'visible';
                    middleFingerImg.style.opacity = '1';
                    middleFingerImg.classList.add('show');
                    
                    setTimeout(() => {
                        middleFingerImg.style.display = 'none';
                        middleFingerImg.classList.remove('show');
                        introSequence.classList.add('hidden');
                        document.removeEventListener('keydown', keyHandler);
                        nextBtn.onclick = null;
                        if (callback) callback();
                    }, 2000);
                };
                altImg.onerror = () => {
                    altIndex++;
                    tryAlternative();
                };
                altImg.src = alternatives[altIndex];
            };
            
            tryAlternative();
        };
    };
    
    // Next button handler
    const handleNext = () => {
        currentMessageIndex++;
        showCurrentMessage();
    };
    
    // Also allow Enter/Space to advance
    const keyHandler = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleNext();
        }
    };
    
    // Set up next button
    nextBtn.onclick = handleNext;
    document.addEventListener('keydown', keyHandler);
    
    // Slide character in from left
    setTimeout(() => {
        introCharacterContainer.classList.add('slide-in');
        
        // Show first message after character slides in
        setTimeout(() => {
            showCurrentMessage();
        }, 1000);
    }, 100);
}

function showBattleMessage(text, duration = 2000) {
    return new Promise((resolve) => {
        const messageBox = document.getElementById('battle-message');
        messageBox.textContent = text;
        
        setTimeout(() => {
            resolve();
        }, duration);
    });
}

function updateHPBar(elementId, currentHP, maxHP) {
    const fill = document.getElementById(elementId);
    const percentage = (currentHP / maxHP) * 100;
    fill.style.width = percentage + '%';
    
    // Change color based on HP percentage with volcanic/alien theme
    if (elementId === 'player-hp-fill') {
        // Player HP - purple/pink gradient
        if (percentage > 50) {
            fill.style.background = 'linear-gradient(90deg, #9370DB 0%, #BA55D3 50%, #FF69B4 100%)';
        } else if (percentage > 25) {
            fill.style.background = 'linear-gradient(90deg, #BA55D3 0%, #FF69B4 50%, #FF1493 100%)';
        } else {
            fill.style.background = 'linear-gradient(90deg, #FF1493 0%, #DC143C 100%)';
        }
    } else {
        // Enemy HP - orange/yellow lava gradient
        if (percentage > 50) {
            fill.style.background = 'linear-gradient(90deg, #FF6347 0%, #FF8C00 50%, #FFD700 100%)';
        } else if (percentage > 25) {
            fill.style.background = 'linear-gradient(90deg, #FF8C00 0%, #FF6347 50%, #FF4500 100%)';
        } else {
            fill.style.background = 'linear-gradient(90deg, #FF4500 0%, #DC143C 100%)';
        }
    }
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

