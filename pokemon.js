// Pokemon class
class Pokemon {
    constructor(species, level = 5) {
        const data = POKEMON_DATA[species.toLowerCase()];
        if (!data) {
            throw new Error(`Unknown Pokemon species: ${species}`);
        }
        
        this.species = species.toLowerCase();
        this.name = data.name;
        this.types = data.type;
        this.level = level;
        
        // Calculate stats based on level (simplified formula)
        this.maxHP = Math.floor((2 * data.hp * level) / 100) + level + 10;
        this.currentHP = this.maxHP;
        this.attack = Math.floor((2 * data.attack * level) / 100) + 5;
        this.defense = Math.floor((2 * data.defense * level) / 100) + 5;
        this.speed = Math.floor((2 * data.speed * level) / 100) + 5;
        
        // Copy moves with PP
        this.moves = data.moves.map(move => ({
            ...move,
            currentPP: move.pp
        }));
        
        this.catchRate = data.catchRate;
        this.status = null; // POISONED, PARALYZED, etc.
        this.sprite = data.sprite;
    }
    
    takeDamage(amount) {
        this.currentHP = Math.max(0, this.currentHP - amount);
        return this.currentHP <= 0;
    }
    
    heal(amount) {
        this.currentHP = Math.min(this.maxHP, this.currentHP + amount);
    }
    
    fullHeal() {
        this.currentHP = this.maxHP;
        this.status = null;
        this.moves.forEach(move => {
            move.currentPP = move.pp;
        });
    }
    
    useMove(moveIndex) {
        const move = this.moves[moveIndex];
        if (!move || move.currentPP <= 0) {
            return null;
        }
        
        move.currentPP--;
        return { ...move };
    }
    
    isFainted() {
        return this.currentHP <= 0;
    }
    
    calculateCatchRate(currentHP, maxHP) {
        // Simplified catch rate calculation
        const hpFactor = (3 * maxHP - 2 * currentHP) / (3 * maxHP);
        return (this.catchRate * hpFactor) / 255;
    }
}

// Create a random wild Pokemon
function createWildPokemon(area = 'grass', levelRange = [3, 7]) {
    const species = weightedRandom(WILD_POKEMON[area] || WILD_POKEMON.grass);
    const level = random(levelRange[0], levelRange[1]);
    return new Pokemon(species, level);
}

