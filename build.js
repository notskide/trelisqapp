const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = __dirname;
const desktop = path.join(root, 'desktop');
const target = process.argv[2] || 'current';
const allowed = new Set(['current', 'windows', 'ubuntu', 'tv', 'harmonyos']);
if (!allowed.has(target)) {
  process.stderr.write('Usage: node build.js [current|windows|ubuntu|tv|harmonyos]\n');
  process.exit(2);
}
function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' && command === 'npm' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(command + ' failed with exit code ' + result.status);
}
function desktopBuild(os) {
  const manifest = path.join(desktop, 'package.json');
  if (!fs.existsSync(manifest)) throw new Error('Desktop source is missing. Expected desktop/package.json.');
  if (!fs.existsSync(path.join(desktop, 'node_modules'))) run('npm', ['install'], desktop);
  run('npm', ['run', os === 'windows' ? 'dist:win' : 'dist:linux'], desktop);
}
function tvBuild() {
  if (process.platform === 'win32') throw new Error('Run the Android TV build in a Bash environment with Java and Android SDK installed.');
  run('bash', [path.join(root, 'build-tv.sh')], root);
}
function harmonyBuild() {
  const project = path.join(root, 'harmonyos');
  const wrapper = process.platform === 'win32' ? 'hvigorw.bat' : 'hvigorw';
  const executable = path.join(project, wrapper);
  if (!fs.existsSync(executable)) throw new Error('HarmonyOS Hvigor wrapper is missing. Open harmonyos/ in DevEco Studio and configure the SDK.');
  run(executable, ['assembleHap'], project);
}
try {
  if (target === 'tv') tvBuild();
  else if (target === 'harmonyos') harmonyBuild();
  else {
    const os = target === 'current' ? (process.platform === 'win32' ? 'windows' : process.platform === 'linux' ? 'ubuntu' : '') : target;
    if (!os) throw new Error('Unsupported host operating system.');
    if ((os === 'windows') !== (process.platform === 'win32')) throw new Error('Run this target on its matching operating system.');
    desktopBuild(os);
  }
} catch (error) {
  process.stderr.write('\nBuild failed: ' + error.message + '\n');
  process.exit(1);
}
