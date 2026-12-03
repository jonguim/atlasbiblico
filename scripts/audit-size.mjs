// Auditoria somente-leitura de tamanhos e contagens aproximadas.
// node scripts/audit-size.mjs [diretorio] (sem dependências)
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join, relative, resolve, extname } from 'node:path';
const root = resolve(process.argv[2] || '.');
const ignore = new Set(['.git','node_modules','.next','build','coverage','.cache','.turbo','.venv']);
const files = [];
const maxFiles = 50000;
function scan(dir) {
  for (const item of readdirSync(dir, {withFileTypes:true})) {
    if(item.isSymbolicLink()) continue;
    if(item.isDirectory()) {if(!ignore.has(item.name)) scan(join(dir,item.name));}
    else if(item.isFile()) {
      const p=join(dir,item.name), st=statSync(p);
      files.push({path:relative(root,p),bytes:st.size});
      if(files.length>maxFiles) throw new Error('Limite de ficheiros excedido');
    }
  }
}
scan(root);
files.sort((a,b)=>b.bytes-a.bytes);
console.log(`Total: ${files.length} ficheiros | ${files.reduce((n,f)=>n+f.bytes,0)} bytes (inclui dist/, a fonte publicada do Atlas)`);
console.log('20 maiores:');
for(const f of files.slice(0,20))console.log(`${String(f.bytes).padStart(11)} ${f.path}`);
console.log('SVG/HTML e referências a mapas (apenas ficheiros até 10 MB):');
for(const f of files.filter(f=>/\.(svg|html?)$/i.test(f.path) && f.bytes<=10_000_000).slice(0,50)){
  const s=readFileSync(join(root,f.path),'utf8');
  const count=(r)=>(s.match(r)||[]).length;
  console.log(`${f.path}: svg=${count(/<svg\b/g)} paths=${count(/<path\b/g)} groups=${count(/<g\b/g)} images=${count(/<image\b/g)} base64=${count(/base64,/g)}`);
}
