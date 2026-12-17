const {test}=require('node:test'),assert=require('node:assert/strict'),{campaign,looks}=require('./core');
for(const style of Object.keys(looks))test(style,()=>{
 const b={name:'Z',details:'матовая поверхность',style,segment:'Средний',audience:'студенты',slogan:''},r=campaign(b);
 assert.equal(r.shots.length,5);assert.equal(r.tools.length,5);assert.equal(new Set(r.shots.map(s=>s.prompt)).size,5);
 assert.deepEqual(r.shots.map(s=>s.ratio),['1:1','1:1','1:1','3:2','2:3']);
 for(const s of r.shots)for(const value of [style,b.details,b.segment,b.audience,...r.palette])assert.ok(s.prompt.includes(value));
 assert.ok(r.slogan);assert.equal(campaign({...b,slogan:'Мой текст'}).slogan,'Мой текст')
});
