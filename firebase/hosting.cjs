// Empaquetado local por lista permitida, sin despliegue.
const fs=require('node:fs');
process.chdir(require('node:path').join(__dirname,'..'));
require('../build.cjs');
for(const file of ['index.html','aula.js','styles/base.css','styles/features.css',
 'accredited-ana-ai.jpg','accredited-mateo-ai.jpg','accredited-valeria-ai.jpg',
 'cioratoria-logo-mejorado.png','google-signin-g.png','jose-luis-ci001.png',
 'luz-mabel-ci002.png','mision-oratoria.pdf','perfil-acreditado.png']){
 fs.mkdirSync(require('node:path').dirname('public/'+file),{recursive:true});
 fs.copyFileSync(file,'public/'+file);
}