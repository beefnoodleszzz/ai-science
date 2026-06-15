import { spawn } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

const artifactsDir = path.resolve(process.cwd(), 'artifacts');
if (!fs.existsSync(artifactsDir)) {
  fs.mkdirSync(artifactsDir, { recursive: true });
}

const entryPoint = path.resolve(process.cwd(), 'apps/remotion-renderer/src/index.ts');
const compositionId = 'ScienceVideo';
const propsPath = path.resolve(process.cwd(), 'examples/smoke-project/smoke_props.json');
const outputPath = path.resolve(artifactsDir, 'smoke.mp4');

// Remotion command: pnpm --filter @studio/remotion-renderer exec remotion render ScienceVideo <entry> <out> --props=<props> --frames=0-90 -y
const args = [
  '--filter',
  '@studio/remotion-renderer',
  'exec',
  'remotion',
  'render',
  entryPoint,
  compositionId,
  outputPath,
  `--props=${propsPath}`,
  '--frames=0-90',
  '-y'
];

console.log(`Starting smoke render: pnpm ${args.join(' ')}`);

const proc = spawn('pnpm', args, { shell: true, stdio: 'inherit' });

proc.on('close', (code) => {
  if (code === 0) {
    console.log('Smoke render completed successfully! Saved to:', outputPath);
    process.exit(0);
  } else {
    console.error(`Smoke render failed with exit code ${code}`);
    process.exit(code || 1);
  }
});
