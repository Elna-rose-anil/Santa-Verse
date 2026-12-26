# Santaverse: The Shattered Star

You are my game developer. Build a browser game called "Santaverse: The Shattered Star".

First, save this whole brief as GAME.md. Then build ONLY Step 1.

## TECH
- HTML, CSS, JavaScript, Three.js r149 (three.min.js from a CDN, normal script tags, no ES modules).
- Must run by double-clicking index.html. No build tools, no paid assets.
- Make characters and scenery from simple shapes in code (cute low-poly / cartoon style).
- Separate files for each scene and level. Keep code simple.

## STYLE
Snowy, warm Christmas theme with falling snow. All characters have friendly faces, blinking, expressions and movement. Santa is cheerful.

## STORY
Santa has a magical star. Krampus tries to steal its energy, and the star shatters into three parts. They fall into three portals: Penguin Ice Land, a Blue Forest, and the Elf Village. Santa must recover them, join them and save Christmas.

## GAME FLOW
1. Title: Santa on the left, Krampus on the right, glowing star in the center. Heading "SANTAVERSE", subheading "The Shattered Star". Press Enter.
2. Animated story (2.5D cartoon) showing the theft, the shattering and the pieces falling into portals. Then "Press Enter to start".
3. Hub: Santa beside his house with three portals. The next level's portal glows brightest. Completed portals show a tick. Santa walks into the glowing one.
4. Each level = a runner track, then a challenge. Then return to the hub.

## RUNNER (used before all three challenges)
- 3 lanes through a snowy pine forest, camera behind Santa.
- Left/Right: change lane. Up: jump. Down: slide.
- Trees block a lane, logs must be jumped, low branches must be slid under.
- Candy canes are collectibles that give Santa strength.
- Obstacles and candy are randomly generated every run, always leaving a possible way through.
- Hitting an obstacle = Game Over, retry this level. Reaching the end starts the challenge.

## LEVEL 1: PENGUIN ICE LAND
At an igloo, a penguin refuses to give up the star piece. Snowball fight: Left/Right move, Down duck, Space throw. Both have life bars above their heads. First to zero loses. Every 10 candy canes gives Santa +10% life. Win = star piece 1.

## LEVEL 2: BLUE FOREST
Small original forest creatures called Glimmerlings (leaf capes, mossy green) are busy working. One is frozen in ice with the star piece. Santa collects wood and RED fire berries only, avoiding other colors, before a timer ends. He builds a fire and melts the ice. Everyone celebrates and gives him star piece 2. Candy canes add extra time. Arrow keys move, Space picks up.

## LEVEL 3: ELF VILLAGE
A naughty elf has piece 3 and says "Catch me if you can!" He runs across floating ice blocks on a freezing river. Santa follows: Left/Right choose a block, Up jumps. Falling in = Game Over. Candy canes slow the elf slightly. Catch him = star piece 3.

## FINALE
Back at the hub, all portals completed. Drag 6 star fragments (2 from each piece) into place with the mouse. The star glows, magic returns, "Christmas is Saved!" celebration and a Play Again button.

## RULES
- Show the controls before every stage.
- Losing restarts only the current level (runner first). Completed levels stay completed.
- Don't break earlier steps when adding new ones.

## STEP 1 (do now)
Project structure, title screen, animated story, and the hub. Stop, then tell me how to test it.

## Reference images
The fourth supplied image is the intro artwork on screen. The other supplied images are visual references for the Christmas world, story and golden star.
