import {cpSync, copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
mkdirSync('dist', {recursive:true});
cpSync('src/svelte','dist/svelte',{recursive:true});
copyFileSync('static/native.css','dist/native.css');
copyFileSync('src/werkhof.css','dist/werkhof.css');
copyFileSync('demo/index.html','dist/index.html');
copyFileSync('LICENSE','dist/LICENSE');
const {version} = JSON.parse(readFileSync('package.json','utf8'));
writeFileSync('dist/Third-Party-Notices.txt',
  'Werkhof UI ' + version + '\n\nThe library is released under the Unlicense. No third-party runtime code is bundled. React and Svelte integrations use the framework supplied by the application.\n');
