const {test}=require('node:test');const assert=require('node:assert/strict');
const {zoom,pan}=require('../map-viewport');
test('zoom stays centered on the selected geographic point and respects limits',()=>{
 let v=zoom({x:0,y:0,w:600,h:245},2,450,180);assert.deepEqual(v,{x:225,y:90,w:300,h:122.5});
 for(let i=0;i<10;i++)v=zoom(v,2,450,180);assert.equal(v.w,37.5);
 for(let i=0;i<10;i++)v=zoom(v,.5,450,180);assert.deepEqual(v,{x:0,y:0,w:600,h:245});
});
test('drag is bounded to the extent of the map',()=>{
 const v={x:100,y:40,w:300,h:122.5};assert.deepEqual(pan(v,-999,-999),{x:0,y:0,w:300,h:122.5});assert.deepEqual(pan(v,999,999),{x:300,y:122.5,w:300,h:122.5});
});
