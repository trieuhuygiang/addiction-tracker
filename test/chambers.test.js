const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../src/public');
const source = name => fs.readFileSync(path.join(root,'return',name+'.js'),'utf8');
const load = code => import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const places = load("const document={documentElement:{lang:'vi'}},innerWidth=390,innerHeight=844;\n"+source('places'));
const daylight = load(source('daylight'));

test('22 khu có cảnh tuyết riêng, đủ tệp cho mọi buổi và hai hướng Động Phủ',async()=>{
  const {sceneArt,currentSky} = await places;
  const checked = new Set();
  const snow = new Set();
  for(let id=1;id<=22;id++) {
    snow.add(sceneArt(id,2,3,false,false));
    for(const portrait of id===16 ? [true,false] : [false]) {
      assert.notEqual(sceneArt(id,2,0,false,portrait),sceneArt(id,2,3,false,portrait));
      for(let h=1;h<=4;h++) for(let w=0;w<12;w++) {
        const sky = currentSky(h,4,w,0);
        const url = sceneArt(id,sky.hour,sky.climate,false,portrait);
        if(checked.has(url)) continue;
        checked.add(url);
        const file = fs.readFileSync(path.join(root,url));
        assert.equal(file.toString('ascii',8,12),'WEBP',url);
        assert.equal(file.readUInt32LE(4)+8,file.length,url);
        if(!/\/(winter|snowday|daylight)\//.test(url)) continue;
        const start = file.indexOf('VP8 ');
        assert.ok(start>=12,url);
        const width = file.readUInt16LE(start+14), height = file.readUInt16LE(start+16);
        assert.ok(Math.abs(width/height-(portrait ? 446/941 : 1672/941))<.003,url);
      }
    }
  }
  assert.equal(snow.size,22);
  assert.equal(sceneArt(16,2,3),'/return/winter/portrait.webp');
  for(const id of [10,12]) for(const cl of [0,3])
    assert.notEqual(sceneArt(id,2,cl),sceneArt(id,4,cl));
});

test('Không bỏ qua giờ trong nhà, không chiếu nắng xuyên đêm hay khi giông tuyết',async()=>{
  const {lightingKey,sunStrength} = await daylight;
  const {sceneArt} = await places;
  for(let scene=1;scene<=22;scene++) {
    for (const climate of [0,1,3,5]) {
      const keys = [1,2,3,4].map(h=>sceneArt(scene,h,climate)+'#'+lightingKey(scene,h,climate));
      assert.equal(new Set(keys).size,4,scene+' / '+climate);
      assert.equal(sunStrength({scene,hour:4,climate}),0);
      if(climate) assert.equal(sunStrength({scene,hour:2,climate}),0);
    }
  }
});

test('Thắp đèn đúng giờ, đóng cửa ngăn thời tiết và giữ chuyển động bên ngoài',async()=>{
  const {roomLights,roomWeather} = await load(`
    const roomFrame=()=>({path:1,sx:1,sy:1,left:0,w:1672,h:941});
    const mountainSky=c=>c.ops.push('sky'), shower=c=>c.ops.push('fall');
    const lights=['#ffbb88'];
    const mist=(c,x,y,r,color,power)=>c.ops.push(power);
  `+source('chambers').replace(/^import .*$/gm,''));
  function draw(fn,S,t) {
    const c={ops:[],save(){},restore(){},translate(){},scale(){},clip(){this.ops.push('clip')}};
    fn(c,S,t);
    return c.ops;
  }
  for (let scene=1;scene<=22;scene++) {
    const S={scene,prefs:{light:true,lamp:0},climate:3,hour:2};
    const day=draw(roomLights,S,1);
    S.hour=4;
    const night=draw(roomLights,S,1);
    assert.ok(Math.max(...night)>Math.max(...day),scene);
    assert.notDeepEqual(night,draw(roomLights,S,2));
    assert.deepEqual(draw(roomWeather,S,1),['clip','sky','fall']);
    if(scene===16) {
      S.prefs.door=true;
      assert.deepEqual(draw(roomWeather,S,1),[]);
      S.narrow=true;
      assert.deepEqual(draw(roomWeather,S,1),[]);
      assert.ok(draw(roomLights,S,1).length>0);
    }
  }
});
