const normalize=value=>String(value||'').toLocaleLowerCase('de-DE').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')
export function findGuide(country,guides=[]){
 const key=normalize(country)
 if(!key)return null
 const aliases={hongkong:'hongkong',hongkongsar:'hongkong',macau:'macau',macao:'macau'}
 const slug=aliases[key]||key
 const available=[...guides]
 if(!available.some(g=>g.slug==='hongkong'))available.push({slug:'hongkong',title:'Hongkong'})
 return available.find(g=>normalize(g.slug)===slug||normalize(g.title)===key)||null
}
