// Genera dist/v{major}/ y dist/v{semver}/ con bundle IIFE minificado + ESM + config.
import { build } from 'esbuild';
import { readFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const major = pkg.version.split('.')[0];
const dirs = [`dist/v${pkg.version}`, `dist/v${major}`, 'dist/latest'];

for (const dir of dirs) {
  mkdirSync(dir, { recursive: true });
  await build({
    entryPoints: ['src/index.js'],
    bundle: true,
    minify: true,
    format: 'iife',
    target: ['es2019'],
    outfile: `${dir}/sdk.min.js`,
    banner: { js: `/*! theme-sdk v${pkg.version} */` },
  });
  await build({
    entryPoints: ['src/index.js'],
    bundle: true,
    minify: true,
    format: 'esm',
    target: ['es2019'],
    outfile: `${dir}/sdk.esm.js`,
  });
}
mkdirSync('dist', { recursive: true });
copyFileSync('config/config.json', 'dist/config.json');

const size = gzipSync(readFileSync(`dist/v${pkg.version}/sdk.min.js`)).length;
console.log(`theme-sdk v${pkg.version} -> ${(size / 1024).toFixed(1)} KB gzip`);
