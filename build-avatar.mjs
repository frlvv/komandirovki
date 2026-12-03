import { readFile, appendFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const avatarModule = fileURLToPath(import.meta.resolve('bot-avatars'));
const output = 'dist/assets/vendor/trip-avatar.js';

await build({
  entryPoints: ['avatar-entry.js'],
  bundle: true,
  minify: true,
  legalComments: 'linked',
  outfile: output,
  plugins: [{
    name: 'trip-avatar-style',
    setup(context) {
      context.onLoad({ filter: /index\.es\.js$/ }, async ({ path }) => {
        if (path !== avatarModule) return;
        const source = await readFile(path, 'utf8');
        // Keep the library's directional gaze and animation, with no distance fade.
        const localGaze = 'Ro.setPointer(Us / Math.max(1, is), cs / Math.max(1, is), ks);';
        // Draw the existing frown and stable eye proportions after approval in the same face renderer.
        const smile = 'yt: C(3.53 * O, 1.6 * F, -4 * W / 3)';
        const smileBottom = 'yb: C(3.53 * O, 17.3 * F, 4 * W / 3)';
        const idlePitch = 'this.pitchW.aim(q * la * V)';
        const idleDart = 'k += this.dartX * q * (e + r), L += this.dartY * q * (e + r);';
        const mouth = '  if (o.face === "mouth") {';
        const eyeProportions = ['W * 1.1 * A', 'W * -3.3 * A', 'W * Q1 * 2 * g'];
        const pokeDuration = 'this.flip.duration = ue(this.jump, !0), this.flipSide';
        const jumpProgress = 'V = (this.flip.p * this.flip.duration - q) / P.time, bt =';
        const jumpArc = 'G = Math.sin(Math.PI * bt);';
        const jumpLean = 'x += this.flipSide * P.lean * Bn * G';
        const jumpSquash = 'A += 0.16 * _ - 0.06 * G * P.stretch, g += -0.18 * _ + 0.09 * G * P.stretch';
        if ([localGaze, idlePitch, idleDart, smile, smileBottom, mouth, pokeDuration, jumpProgress, jumpArc, jumpLean, jumpSquash, ...eyeProportions].some(marker => source.split(marker).length !== 2)) {
          throw new Error('Bot Avatars updated its renderer. Check the gaze and expression patches.');
        }
        return { contents: source
          .replace(localGaze, localGaze.replace(', ks);', ', 1);'))
          // Let a forward-facing avatar blink and follow the cursor without random glances.
          .replace(idlePitch, 'this.pitchW.aim(q * la * V * Math.min(1, this.turnK))')
          .replace(idleDart, 'k += this.dartX * q * (e + r) * Math.min(1, this.turnK), L += this.dartY * q * (e + r) * Math.min(1, this.turnK);')
          // Round the bottom of both arcs in place, without adding time between flights.
          .replace(pokeDuration, 'this.flip.duration = ue(this.jump, !0) + (this.jump.spin === 0 ? this.jump.time : 0), this.flipSide')
          .replace(jumpProgress, `elapsed = this.flip.p * this.flip.duration - q,
        doubleHop = this.flipPoked && P.spin === 0,
        rebound = doubleHop && elapsed >= P.time,
        V = (elapsed - (rebound ? P.time : 0)) / P.time, bt =`)
          .replace(jumpArc, `contactProgress = doubleHop ? Math.min(1, Math.abs(elapsed - P.time) / 0.05) : 1,
        G = Math.sin(Math.PI * bt) * contactProgress * (2 - contactProgress);`)
          .replace(jumpLean, 'x += (rebound ? -this.flipSide : this.flipSide) * P.lean * Bn * G')
          .replace(jumpSquash, `// Skip the launch squash at the internal rebound. The first takeoff and final landing keep theirs.
      const squash = rebound && V < 1 ? 0 : _;
      A += 0.16 * squash - 0.06 * G * P.stretch, g += -0.18 * squash + 0.09 * G * P.stretch`)
          .replace(eyeProportions[0], 'W * 1.1 * (r === "#201a11" ? 1 : A)')
          .replace(eyeProportions[1], 'W * -3.3 * (r === "#201a11" ? 1 : A)')
          .replace(eyeProportions[2], 'W * Q1 * 2 * (r === "#201a11" ? 1 : g)')
          .replace(mouth, `  if (r === "#32251a") {
    for (const side of [-1, 1]) f(side * 12.5 + h * 0.25, side > 0 ? -15 : -12, () => {
      t.strokeStyle = r;
      t.lineWidth = 2.25;
      t.lineCap = "round";
      t.beginPath();
      t.moveTo(-4.3, 1.3);
      t.quadraticCurveTo(0, -2.6, 4.3, 0.6);
      t.stroke();
    }, 0.83);
  }
  if (o.face === "mouth") {`)
          .replace(smile, 'yt: C((r === "#211a10" ? -5 : 3.53) * O, 1.6 * F, -4 * W / 3)')
          .replace(smileBottom, 'yb: C((r === "#211a10" ? -5 : 3.53) * O, 17.3 * F, 4 * W / 3)'), loader: 'js' };
      });
    },
  }],
});

for (const dependency of ['bot-avatars', 'react', 'react-dom', 'scheduler']) {
  const license = await readFile(new URL(`./node_modules/${dependency}/LICENSE`, import.meta.url), 'utf8');
  await appendFile(`${output}.LEGAL.txt`, `\n\n${dependency}\n${license}`);
}
