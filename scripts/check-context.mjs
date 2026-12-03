import { existsSync, readFileSync } from 'node:fs';
const required = ['AGENTS.md','STATUS.md','docs/CONTEXTO_ATUAL.md','docs/MAPA_ESTADO.md','docs/PLANO_WORK.md'];
let failed=false;
for(const path of required) {
  if(!existsSync(path)){console.error('FALTA',path);failed=true;continue;}
  const content=readFileSync(path,'utf8');
  if(content.trim().length<150){console.error('CURTO',path);failed=true;}
  else console.log('OK',path);
}
if(failed)process.exitCode=1;
