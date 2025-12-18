# Pokemon Red - Web Edition

A comprehensive web-based Pokemon game inspired by Pokemon Red for Game Boy. Built with vanilla JavaScript, HTML5 Canvas, and CSS.

## Features

- **Tile-based Map System**: Explore a procedurally generated world with grass, paths, water, trees, and buildings
- **Player Movement**: Smooth character movement with arrow keys or WASD
- **Random Pokemon Encounters**: Encounter wild Pokemon while walking in tall grass
- **Turn-based Battle System**: Full battle mechanics with type effectiveness, moves, and status effects
- **Pokemon Capture**: Use Pokeballs to catch wild Pokemon
- **NPCs with Dialog**: Interact with NPCs who have random dialog
- **Party Management**: Build a team of up to 6 Pokemon
- **Inventory System**: Manage items like Pokeballs and Potions
- **Menu System**: Access Pokemon, Bag, Save, and other features via ESC key

## How to Play

1. Open `index.html` in a modern web browser
2. Use **Arrow Keys** or **WASD** to move your character
3. Walk in tall grass (green tiles) to encounter wild Pokemon
4. Battle Pokemon and catch them with Pokeballs
5. Press **ESC** to open the menu
6. Interact with NPCs (blue squares) by walking into them

## Controls

- **Arrow Keys / WASD**: Move character
- **ESC**: Open/Close menu
- **Enter / Space**: Confirm dialog
- **Mouse**: Click buttons in battle and menus

## Game Mechanics

### Battle System
- Turn-based combat with type effectiveness
- Each Pokemon has 4 moves with limited PP
- Use moves strategically based on type advantages
- Catch Pokemon when their HP is low for better success rate

### Pokemon Types
The game includes type effectiveness calculations:
- Fire beats Grass
- Water beats Fire
- Electric beats Water
- And more classic Pokemon type matchups

### Starter Pokemon
You begin with a Pikachu at level 5.

## Technical Details

- **No Dependencies**: Pure vanilla JavaScript, HTML, and CSS
- **Canvas Rendering**: Smooth 60 FPS game loop
- **Local Storage**: Save game progress in browser
- **Modular Architecture**: Clean separation of concerns

## Adding Sprites

When you're ready to add sprites, you can:
1. Replace the simple colored rectangles with sprite images
2. Add sprite sheets for character animations
3. Include Pokemon sprites for battles
4. Add tile sprites for the map

The game is structured to easily accommodate sprite integration - simply modify the `draw()` methods in each class to render images instead of shapes.

## Future Enhancements

- Pokemon evolution system
- More Pokemon species
- Multiple maps/areas
- Trainer battles
- Pokemon Center for healing
- PokeMart for items
- PC storage system
- Level up and experience system

## Browser Compatibility

Works best in modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari

Enjoy your Pokemon adventure!

