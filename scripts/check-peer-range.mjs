// The peer range is part of what a consumer installs against: narrowing it makes
// `npm install` fail (ERESOLVE) in a project that runs an older @deck.gl, @luma.gl.
//
// The 12 Dec 2026 dependency sweep narrowed this to caret ranges on the newest
// major in patch releases, and its own message said the published surface had not
// changed. This guard holds each range to what npm serves today, so a change has to
// be made on purpose: edit PUBLISHED *and* let the release be a breaking one
// (`feat!:`, or a BREAKING CHANGE footer) so release-please bumps the minor, never
// a patch. devDependencies are free to move to the newest; only the peer range is
// pinned.
import { readFileSync } from 'node:fs';

/** @type {Record<string, string>} */
const PUBLISHED = {
  '@deck.gl/core': '>=9.0.0',
  '@deck.gl/layers': '>=9.0.0',
  '@luma.gl/core': '>=9.0.0',
  '@luma.gl/engine': '>=9.0.0',
  '@luma.gl/shadertools': '>=9.0.0',
};

const source = readFileSync(
  new URL('../package.json', import.meta.url),
  'utf8',
);
const pkg = /** @type {{ peerDependencies?: Record<string, string> }} */ (
  JSON.parse(source)
);
const actual = pkg.peerDependencies ?? {};
const names = [
  ...new Set([...Object.keys(PUBLISHED), ...Object.keys(actual)]),
].sort();
const wrong = names.filter((name) => PUBLISHED[name] !== actual[name]);

if (wrong.length > 0) {
  for (const name of wrong) {
    console.error(
      `peer range changed for ${name}: npm holds ${PUBLISHED[name] ?? '(none)'}, package.json says ${actual[name] ?? '(none)'}`,
    );
  }
  console.error(
    'A peer range is part of the published contract. Restore it, or ship this as a breaking release (feat! / BREAKING CHANGE), not a patch.',
  );
  process.exit(1);
}

process.stdout.write(
  `peer range matches what npm holds: ${JSON.stringify(actual)}\n`,
);
