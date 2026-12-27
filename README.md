# Santaverse: The Shattered Star

**[Play Santa-Verse on Vercel](https://santa-verse-ochre.vercel.app)**

## Run

Double-click `index.html` in a modern desktop browser with WebGL enabled. Keep the entire Santaverse folder together. No installation, server or build step is required. Three.js r149 is bundled locally from the CDN for offline use.

## Test Step 1

1. Check that the fourth reference image appears behind the title and falling snow.
2. Press Enter or click **Enter adventure**.
3. Watch the four story scenes. Press Enter or click **Next scene** to advance early. **Skip story** opens the hub.
4. At the final story scene, press Enter to start.
5. In the hub, check the three labeled portals and the brighter first portal. Press Enter to watch Santa walk toward it.
6. Enter the glowing portal to reach the runner controls.

## Test Step 2

1. Select **Start run**.
2. Use Left and Right to change lanes, Up to jump logs, and Down to slide under branches. Avoid trees and collect candy canes.
3. Press Escape or select **Pause** to pause. Resume or return to the hub.
4. On collision, watch Santa tumble, then press Enter or select **Retry race** to restart the same track from zero. Every 10 candy canes grants a 10% strength bonus.
5. Reach the finish arch. Level 1 continues into the snowball fight.

## Test Step 3

1. Clear the first runner to enter the Penguin Ice Land snowball fight.
2. Use Left and Right to move, hold Down to duck, and press or hold Space to throw.
3. Each 10 candy canes adds 10% to Santa's starting life. The first fighter to reach zero life loses.
4. Win to collect star piece 1. The game returns to the hub automatically, or you can press Enter immediately. The Blue Forest portal then glows.
5. If Santa loses, press Enter to retry Level 1 from its runner.

## Test Step 4

1. Complete Level 1, then enter the glowing Blue Forest portal and clear its runner.
2. Use arrow keys to move and Space to collect three wood bundles and three red fire berries. Avoid blue and purple berries, which cost time.
3. Return to the fire pit and press Space to thaw the Glimmerling. Star piece 2 opens the Elf Village portal.
4. Every 10 runner candy canes adds three seconds. If time runs out, press Enter to retry the Level 2 runner. Escape pauses.

## Files

- `GAME.md` contains the full game brief.
- `scenes/title.js`, `scenes/story.js`, and `scenes/hub.js` contain the separate scenes.
- `scenes/world.js` contains reusable low-poly shapes and scenery.
- `main.js` handles scene transitions, input, rendering and snow.
- `levels/runner-core.js` contains track generation and runner rules.
- `levels/runner.js` contains the shared runner scene and controls. Its `getResult()` returns the completed run's level, seed, candy count and strength bonus for the future challenge.
- `levels/snowball-core.js` and `levels/penguin-fight.js` contain the Level 1 fight.
- `assets/cover.jpg` is the supplied fourth reference image, cropped to remove surrounding interface elements.
- `vendor/three.min.js` is Three.js r149.

- `levels/forest-core.js` and `levels/blue-forest.js` contain the Level 2 challenge.

## Test Step 5

Complete Level 2, enter Elf Village and clear its runner. Select Start chase. Use Left and Right to select the next block and Up to jump. The gold ring marks the selected landing. Candy slows the elf. Catch him to earn star piece 3. If you fall, press Enter to retry the Level 3 runner. Escape pauses.

The Level 3 rules and scene are in levels/elf-core.js and levels/elf-chase.js. The finale is still pending.

## Test Step 6

Complete all three levels and select **Assemble star** in the hub. Drag the three star pieces onto their numbered spaces. You can also select a piece and use **Place selected**. The restored star opens the Christmas celebration. **Play Again** starts a fresh adventure and resets progress.
