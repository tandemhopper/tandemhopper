import assert from 'node:assert/strict'
import {etToGregorian,gregorianToEt} from '../lib/ethiopianDate.mjs'
const refs=[[2015,13,6,2023,9,11],[2016,1,1,2023,9,12],[2016,13,5,2024,9,10],[2017,1,1,2024,9,11],[2019,4,7,2026,12,16],[2019,13,6,2027,9,11],[2020,1,1,2027,9,12]]
for(const [ey,em,ed,gy,gm,gd] of refs){assert.deepEqual(etToGregorian(ey,em,ed),{year:gy,month:gm,day:gd});assert.deepEqual(gregorianToEt(gy,gm,gd),{year:ey,month:em,day:ed})}
assert.equal(etToGregorian(2016,13,6),null)
assert.equal(gregorianToEt(2100,2,29),null)
assert.equal(gregorianToEt(2023,2,29),null)
const fmt=new Intl.DateTimeFormat('en-u-ca-ethiopic-nu-latn',{year:'numeric',month:'numeric',day:'numeric',timeZone:'UTC'})
let count=0
for(let n=Date.UTC(1900,0,1);n<=Date.UTC(2101,0,1);n+=86400000){const t=new Date(n),p=Object.fromEntries(fmt.formatToParts(t).map(x=>[x.type,x.value]));const g={year:t.getUTCFullYear(),month:t.getUTCMonth()+1,day:t.getUTCDate()};const e=gregorianToEt(g.year,g.month,g.day);assert.deepEqual(e,{year:+p.year,month:+p.month,day:+p.day});assert.deepEqual(etToGregorian(e.year,e.month,e.day),g);count++}
console.log(count+' UTC days verified against Intl Ethiopic calendar and reverse conversion')
