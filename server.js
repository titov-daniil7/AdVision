const http=require('node:http'),fs=require('node:fs');
const key=process.env.OPENAI_API_KEY;
const sizes={'1:1':'1024x1024','3:2':'1536x1024','2:3':'1024x1536'};
http.createServer(async(req,res)=>{
 const send=(code,obj)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))};
 if(req.headers.host!=='127.0.0.1:4173')return send(403,{});
 if(req.method==='GET'&&req.url==='/'){res.setHeader('Content-Type','text/html;charset=utf-8');return res.end(fs.readFileSync(__dirname+'/AdVision.html'))}
 if(req.url==='/status')return send(200,{enabled:!!key});
 if(req.method!=='POST'||req.url!=='/generate')return send(404,{});
 if(req.headers.origin!=='http://127.0.0.1:4173'||req.headers['content-type']!=='application/json')return send(403,{});
 if(!key)return send(503,{error:'Ключ не задан'});
 try{
 let body='';req.setEncoding('utf8');for await(const s of req){body+=s;if(body.length>9e6)return send(413,{error:'Слишком большой файл'})}
 const {photo,prompt,ratio}=JSON.parse(body);
 if(typeof prompt!=='string'||!prompt.trim()||prompt.length>4000||!Object.hasOwn(sizes,ratio)||!/^data:image\/jpeg;base64,\/[A-Za-z0-9+/=]+$/.test(photo))return send(400,{error:'Проверьте параметры'});
 const form=new FormData();form.append('model',process.env.IMAGE_MODEL||'gpt-image-1.5');form.append('image[]',new Blob([Buffer.from(photo.split(',')[1],'base64')],{type:'image/jpeg'}),'product.jpg');form.append('prompt',prompt);form.append('size',sizes[ratio]);
 const response=await fetch('https://api.openai.com/v1/images/edits',{method:'POST',headers:{Authorization:'Bearer '+key},body:form,signal:AbortSignal.timeout(240000)});
 const data=await response.json();if(!response.ok||!data.data?.[0]?.b64_json)return send(502,{error:'API: '+response.status+'. Проверьте доступ к модели и баланс.'});
 send(200,{image:data.data[0].b64_json})
 }catch{send(500,{error:'Ошибка запроса. Проверьте соединение и формат данных.'})}
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'));
