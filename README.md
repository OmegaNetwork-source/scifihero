# Sci-Fi Hero - Web Edition

A comprehensive web-based sci-fi adventure game. Built with vanilla JavaScript, HTML5 Canvas, and CSS.

## Features

- **Tile-based Map System**: Explore a procedurally generated alien planet with varied terrain, craters, and sci-fi structures
- **Player Movement**: Smooth character movement with arrow keys or WASD in all directions
- **Turn-based Battle System**: Full battle mechanics with type effectiveness, moves, and status effects
- **Creature Capture**: Use capture orbs to recruit enemies to your squad
- **NPCs with Dialog**: Interact with NPCs who have random dialog
- **Squad Management**: Build a team of up to 6 allies
- **Inventory System**: Manage items like capture orbs and healing items
- **Menu System**: Access Squad, Bag, Save, and other features via ESC key
- **Massive Open World**: Explore a huge, continuous planet surface with wrapping boundaries

## How to Play

1. Open `index.html` in a modern web browser
2. Use **Arrow Keys** or **WASD** to move your character
3. Explore the alien planet surface
4. Battle enemies and capture them with capture orbs
5. Press **ESC** to open the menu
6. Interact with NPCs by walking into them

## Controls

- **Arrow Keys / WASD**: Move character
- **ESC**: Open/Close menu
- **Enter / Space**: Confirm dialog
- **Mouse**: Click buttons in battle and menus

## Game Mechanics

### Battle System
- Turn-based combat with type effectiveness
- Each hero has 4 moves with limited PP
- Use moves strategically based on type advantages
- Capture enemies when their HP is low for better success rate

### Battle Moves
Your hero can use:
- **Chainsaw**: Close-range melee attack
- **Laser Blast**: Ranged energy attack
- **Grenade**: Explosive area damage
- **Plasma**: High-energy beam attack

### Starter Hero
You begin with a level 5 hero ready for battle.

## Technical Details

- **No Dependencies**: Pure vanilla JavaScript, HTML, and CSS
- **Canvas Rendering**: Smooth 60 FPS game loop
- **Local Storage**: Save game progress in browser
- **Modular Architecture**: Clean separation of concerns

## Adding Sprites

When you're ready to add sprites, you can:
1. Replace the simple colored rectangles with sprite images
2. Add sprite sheets for character animations
3. Include battle sprites for combat
4. Add tile sprites for the map

The game is structured to easily accommodate sprite integration - simply modify the `draw()` methods in each class to render images instead of shapes.

## Future Enhancements

- Hero evolution/upgrade system
- More creature species
- Multiple planets/areas
- Boss battles
- Healing stations
- Item shops
- Storage system for captured creatures
- Level up and experience system

## Browser Compatibility

Works best in modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari

Enjoy your sci-fi adventure!
