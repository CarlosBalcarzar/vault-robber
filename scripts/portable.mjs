// The portable file embeds the same modules and CSS used by Vite.
// Keep dependency order explicit so the file also runs directly from disk.
import {readFileSync,writeFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const code=['levels','game','render','audio','main'].map(name=>
  read('src/'+name+'.js').replace(/^import .*?;\n|^export /gm,'')
).join('\n');
const html=read('index.html').replace('<body>','<body data-portable="true">').replace('./art/logo.png','./public/art/logo.png')
  .replace('<link rel="stylesheet" href="./src/style.css">',()=>'<style>'+read('src/style.css')+'</style>')
  .replace('<script type="module" src="./src/main.js"></script>',()=>'<script type="module">'+code+'</script>');
writeFileSync(new URL('../Jugar.html',import.meta.url),html);
