const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = __dirname;
const desktop = path.join(root, 'desktop');
const target = process.argv[2] || 'all';
const allowed = new Set(['all', 'tv', 'windows', 'ubuntu', 'harmonyos']);
if (!allowed.has(target)) {
  process.stderr.write('Usage: node build.js [all|tv|windows|ubuntu|harmonyos]\n');
  process.exit(2);
}
function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' && command === 'npm' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} ${args.join(' ')} failed with exit code ${result.status}`);
}
function exists(file) { return fs.existsSync(file); }
function desktopBuild(os) {
  if (!exists(path.join(desktop, 'node_modules'))) run('npm', ['install'], desktop);
  run('npm', ['run', os === 'windows' ? 'dist:win' : 'dist:linux'], desktop);
}
function harmonyBuild() {
  const project = path.join(root, 'harmonyos');
  const wrapper = process.platform === 'win32' ? 'hvigorw.bat' : 'hvigorw';
  const executable = path.join(project, wrapper);
  if (!exists(executable)) throw new Error('HarmonyOS Hvigor wrapper is missing. Open the harmonyos folder in DevEco Studio, configure the HarmonyOS SDK, then generate the Hvigor wrapper before building.');
  run(executable, ['assembleHap'], project);
}
try {
  if (target === 'tv') {
    const script = path.join(root, 'build-tv.sh');
    if (process.platform === 'win32') throw new Error('Run the TV APK build from Termux or a Bash environment with the Android SDK installed.');
    run('bash', [script, 'tv'], root);
  } else if (target === 'windows') desktopBuild('windows');
  else if (target === 'ubuntu') desktopBuild('ubuntu');
  else if (target === 'harmonyos') harmonyBuild();
  else {
    if (process.platform !== 'win32') desktopBuild('ubuntu');
    else desktopBuild('windows');
    process.stdout.write('Desktop package built for the current host. Run this script on the other OS to build its native installer.\n');
    process.stdout.write('TV and HarmonyOS builds are separate targets: node build.js tv / node build.js harmonyos\n');
  }
} catch (error) {
  process.stderr.write(`\nBuild failed: ${error.message}\n`);
  process.exit(1);
}