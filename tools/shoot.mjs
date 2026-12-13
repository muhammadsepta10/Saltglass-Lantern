// Take real screenshots of the game's debug scenes in headless Chrome over file://.
//   node tools/shoot.mjs <out-file> <query> [<out-file> <query> ...]
// Example: node tools/shoot.mjs screenshots/01-combat.jpg "?shot=combat&seed=7"
// Output is 1280x800 (the kit's gate allows a long side of at most 1280 and 256 KiB per image).
import { launch } from './cdp.mjs';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
if (args.length === 0 || args.length % 2 !== 0) {
  console.error('usage: node tools/shoot.mjs <out> <query> [<out> <query> ...]');
  process.exit(2);
}
const page = await launch({ width: 1280, height: 800 });
const base = fileURLToPath(new URL('../game/index.html', import.meta.url));
try {
  for (let i = 0; i < args.length; i += 2) {
    await page.navigate('file://' + base + args[i + 1], 1800);
    await page.screenshot(args[i]);
    console.log('wrote', args[i], 'errors:', page.errors.length ? page.errors : 'none');
  }
} finally {
  await page.close();
}
