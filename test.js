const test=require('node:test');
const assert=require('node:assert/strict');
const {rect,parse,srt,meter,stamp}=require('./core.js');
test('Turkish SRT round trip',()=>{
  const raw='1\n00:00:00,125 --> 00:00:02,125\nIğdır, Çeşme ve Şişli.';
  assert.equal(srt(parse('\uFEFF'+raw.replaceAll('\n','\r\n'),3)),raw);
});
test('timing covers the clip',()=>{
  const result=parse('Merhaba. Burada mısın?\nEvet!',8);
  assert.equal(result.length,3);
  assert.equal(result[0].start,0);
  assert.equal(result.at(-1).end,8);
  assert.equal(result[0].end,result[1].start);
});
test('blank captions',()=>assert.deepEqual(parse('  ',9),[]));
test('reject overlap, invalid time and overflow',()=>{
  for(const t of ['00:00:01,000','00:61:00,000','00:00:07,000'])
    assert.throws(()=>parse('00:00:00,000 --> 00:00:02,000\nA\n\n'+t+' --> 00:00:03,000\nB',5));
  assert.throws(()=>parse('00:00:01,000 --> 00:00:07,000\nX',3));
});
test('millisecond rounding',()=>assert.equal(stamp(59.9999),'00:01:00,000'));
test('fit and crop preserve proportions',()=>{
  assert.deepEqual(rect(200,100,100,200,false),[0,75,100,50]);
  assert.deepEqual(rect(200,100,100,200,true),[-150,0,400,200]);
});
test('meter reports peak and RMS',()=>{
  const m=meter([-.5,.5]);assert.equal(m.peak,.5);
  assert.ok(Math.abs(m.db+6.02)<.01);
  assert.equal(meter([0,0]).db,-100);
});
