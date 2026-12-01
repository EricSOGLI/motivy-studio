const { spawn } = require('child_process');
const path = require('path');

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

const electronExe = require('electron');
const child = spawn(electronExe, ['.'], {
  cwd: __dirname,
  env,
  detached: true,
  stdio: 'ignore',
});
child.unref();
