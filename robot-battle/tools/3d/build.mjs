// 전투 3D 소스(src/*.js)를 battle3d.js 한 파일로 묶는다. 로봇 모양은 robot-question/tools/3d/src의 것을 그대로 쓴다. 사용: ../README.md
import { buildSync } from 'esbuild';
const here = process.argv[2];
buildSync({ entryPoints: [here + '/src/battle.js'], bundle: true, minify: true, format: 'iife', legalComments: 'none', banner: { js: '/* three.js (MIT License, Copyright 2010-2025 three.js authors, threejs.org) + 변신 로봇 보스전. 고치려면 tools/3d */' }, outfile: here + '/../../battle3d.js', nodePaths: [process.cwd() + '/node_modules'] });
