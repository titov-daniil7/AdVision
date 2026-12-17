const fs=require('node:fs');
const assets=[0,1].map(n=>'data:image/png;base64,'+fs.readFileSync('assets/'+n+'.png').toString('base64'));
fs.writeFileSync('assets.js','const assets='+JSON.stringify(assets)+';');
fs.writeFileSync('AdVision.html',fs.readFileSync('index.html','utf8').replace(/<script src="([a-z]+.js)"><\/script>/g,(_,name)=>'<script>'+fs.readFileSync(name,'utf8')+'</script>'));
