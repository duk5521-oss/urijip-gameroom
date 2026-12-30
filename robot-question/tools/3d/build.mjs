// 3D 로봇 소스(src/*.js)를 robot3d.js 한 파일로 묶는다. 사용: README.md의 "3D 로봇과 상점"
import { buildSync } from 'esbuild';
const here = process.argv[2];
buildSync({ entryPoints: [here + '/src/engine.js'], bundle: true, minify: true, format: 'iife', legalComments: 'none', banner: { js: '/* three.js (MIT License, Copyright 2010-2025 three.js authors, threejs.org) + 변신 로봇 3D. 고치려면 tools/3d */' }, outfile: here + '/../../robot3d.js', nodePaths: [process.cwd() + '/node_modules'] });
