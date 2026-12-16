// UTC day arithmetic anchored to 1 Meskerem 2016 = 12 September 2023.
// Ethiopic leap years have remainder 3 mod 4; Gregorian leap days are handled by UTC.
const DAY=86400000
const anchor=Date.UTC(2023,8,12)/DAY
const yearStart=y=>365*(y-2016)+Math.floor(y/4)-Math.floor(2016/4)+anchor
export const etMonths=['Meskerem · መስከረም','Tikimt · ጥቅምት','Hidar · ኅዳር','Tahsas · ታኅሣሥ','Tir · ጥር','Yekatit · የካቲት','Megabit · መጋቢት','Miyazya · ሚያዝያ','Ginbot · ግንቦት','Sene · ሰኔ','Hamle · ሐምሌ','Nehase · ነሐሴ','Pagume · ጳጉሜ']
export const etMonthDays=(y,m)=>m===13?(y%4===3?6:5):30
const ints=(...v)=>v.every(Number.isInteger)
export function etToGregorian(y,m,d){
 if(!ints(y,m,d)||y<1||y>9991||m<1||m>13||d<1||d>etMonthDays(y,m))return null
 const t=new Date((yearStart(y)+(m-1)*30+d-1)*DAY)
 return {year:t.getUTCFullYear(),month:t.getUTCMonth()+1,day:t.getUTCDate()}
}
export function gregorianToEt(y,m,d){
 if(!ints(y,m,d)||y<8||y>9999||m<1||m>12||d<1||d>31)return null
 const t=new Date(0);t.setUTCFullYear(y,m-1,d)
 if(t.getUTCFullYear()!==y||t.getUTCMonth()!==m-1||t.getUTCDate()!==d)return null
 const n=t.getTime()/DAY
 let e=y-7
 while(yearStart(e)>n)e--
 while(yearStart(e+1)<=n)e++
 if(e<1||e>9991)return null
 const offset=n-yearStart(e)
 return {year:e,month:Math.floor(offset/30)+1,day:offset%30+1}
}
