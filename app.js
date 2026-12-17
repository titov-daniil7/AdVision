const $=id=>document.getElementById(id);
const keys=['name','details','audience','segment','style','slogan'];
const demos=[['LUME','Янтарное стекло, чёрная крышка, кремовая этикетка LUME','Ценители нишевой парфюмерии','Премиальный','Тёплый минимализм','Закат во флаконе'],['PACE','Синяя сетка, оранжевые шнурки, белая подошва','Любители городских пробежек','Средний','Спорт','Город в твоём ритме']];
for(const k of Object.keys(looks))$('style').add(new Option(k,k));
let ref,series=[],result,enabled=false,version=0;
function download(url,name){const a=document.createElement('a');a.href=url;a.download=name;a.click()}
function image(url){return new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=no;a.src=url})}
function crop(pic,x,y,w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(pic,x,y,w,h,0,0,w,h);return c
}
function reset(c,w,h,color){c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,w,h);return g}
function fit(g,p,x,y,w,h){const s=Math.min(w/p.width,h/p.height);g.drawImage(p,x+(w-p.width*s)/2,y+(h-p.height*s)/2,p.width*s,p.height*s)}
async function demo(i){
 const p=await image(assets[i]);series=[0,1,2,3].map(n=>crop(p,n%2*627+2,Math.floor(n/2)*627+2,623,623));
 ref=series.shift();keys.forEach((k,j)=>$(k).value=demos[i][j]);$('file').value='';show()
}
async function readFile(file){
 if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12e6)throw Error('Выберите JPG, PNG или WebP до 12 МБ.');
 const url=URL.createObjectURL(file);
 try{const p=await image(url),scale=Math.min(1,1600/Math.max(p.width,p.height)),c=document.createElement('canvas');
 fit(reset(c,Math.max(1,p.width*scale),Math.max(1,p.height*scale),'white'),p,0,0,c.width,c.height);return c}
 finally{URL.revokeObjectURL(url)}
}
$('file').onchange=async e=>{try{ref=await readFile(e.target.files[0]);series=[];for(let k of ['name','details','audience','slogan'])$(k).value='';$('name').value=e.target.files[0].name.replace(/\.[^.]*$/,'').slice(0,45);preview();$('cards').replaceChildren();$('extra').replaceChildren();$('headline').textContent='Ваш товар';$('swatches').replaceChildren();$('tag').textContent='НОВАЯ КАМПАНИЯ';$('save').disabled=true;version++;$('note').textContent='Заполните детали и аудиторию, затем соберите кампанию.'}catch(err){alert(err.message||'Ошибка чтения')}}
function preview(){fit(reset($('ref'),160,160,'#f5f5f5'),ref,0,0,160,160);$('source').textContent=series.length?'Демо · ИИ-серия':'Ваш снимок'}
function promptBox(t,v){$('title').textContent=t;$('copytext').value=v;$('copy').textContent='Копировать';$('modal').showModal()}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('copytext').value);$('copy').textContent='Скопировано'}catch{$('copytext').select();document.execCommand('copy')}}
function button(parent,label,fn){let a=document.createElement('button');a.textContent=label;a.onclick=fn;parent.append(a);return a}
function lettering(g,str,x,y,max,size,color){
 g.fillStyle=color;do{g.font='bold '+size--+'px Arial'}while(g.measureText(str).width>max&&size>8);g.fillText(str,x,y)
}
function show(){
 const seq=++version;preview();$('save').disabled=false;
 const b=Object.fromEntries(keys.map(k=>[k,$(k).value.trim()]));result={input:b,...campaign(b)};
 const {palette:[bg,ink,accent],slogan,shots,tools}=result;
 $('tag').textContent=b.name+'   /   '+b.style;$('headline').textContent=slogan;
 $('swatches').replaceChildren();for(const color of result.palette){let item=document.createElement('span');item.style.background=color;item.title=color;$('swatches').append(item)}
 $('note').textContent=series.length?'Демо: три заранее созданных ИИ-фото и два макета. Бриф меняет промпты и оформление.':'Локальные макеты на основе вашего фото. Сменить сцену можно через ИИ или загрузку готового кадра.';
 $('cards').replaceChildren();$('extra').replaceChildren();tools.forEach(([t,v])=>button($('extra'),t,()=>promptBox(t,v)));
 shots.forEach(({title,ratio,prompt},i)=>{
 const box=document.createElement('article');$('cards').append(box);const c=document.createElement('canvas');box.append(c);
 const p=series[i]||ref,wide=i===3,tall=i===4,w=wide?1620:1080,h=tall?1620:1080;
 const g=reset(c,w,h,i===1||wide?ink:bg);
 if(i<3&&series.length)fit(g,p,0,0,w,h);
 else if(wide){fit(g,series[1]||ref,720,90,900,900);lettering(g,b.name,60,430,620,130,bg);lettering(g,slogan,60,540,610,58,bg);g.fillStyle=accent;g.fillRect(60,620,155,15)}
 else if(tall){lettering(g,b.name,55,175,955,150,ink);lettering(g,slogan,55,320,955,74,ink);fit(g,series[2]||ref,55,420,970,1140)}
 else{let color=i===1?bg:ink;g.fillStyle=accent;g.beginPath();g.arc(i===2?140:950,180,255,0,Math.PI*2);g.fill();fit(g,p,i===2?230:70,110,780,770);lettering(g,i===0?b.name:slogan,55,1020,970,98,color)}
 const header=document.createElement('h3');header.textContent=title+' · '+ratio;box.append(header);
 let row=document.createElement('div');row.className='row';box.append(row);
 button(row,'Промпт',()=>promptBox(title,prompt));button(row,'PNG ↓',()=>download(c.toDataURL(),'AdVision-'+(i+1)+'.png'));
 const input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';
 function replace(img){fit(reset(c,w,h,bg),img,0,0,w,h);header.textContent=title+' · обновлено'}
 input.onchange=async()=>{try{replace(await readFile(input.files[0]))}catch{alert('Проверьте файл, лимит 12 МБ')}};
 button(row,'Загрузить',()=>input.click());
 if(enabled){const btn=button(row,'ИИ',async()=>{
 if(!confirm('Передать фото и промпт в OpenAI для одного платного запроса?'))return;
 btn.disabled=true;btn.textContent='Создаём…';
 try{const res=await fetch('/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({photo:ref.toDataURL('image/jpeg',.92),prompt,ratio})});
 const data=await res.json();if(!res.ok)throw Error(data.error);if(seq===version)replace(await image('data:image/png;base64,'+data.image))}
 catch(e){alert(e.message)}finally{btn.disabled=false;btn.textContent='ИИ'}
 })}
 })
}
$('save').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}));download(url,'AdVision.json');setTimeout(()=>URL.revokeObjectURL(url),2000)};
$('brief').onsubmit=e=>{e.preventDefault();if(keys.slice(0,3).some(k=>!$(k).value.trim()))return alert('Заполните бриф');show()};
$('perf').onclick=()=>demo(0);$('shoe').onclick=()=>demo(1);
(async()=>{if(location.protocol==='http:')try{enabled=(await (await fetch('/status')).json()).enabled}catch{}await demo(0)})();
