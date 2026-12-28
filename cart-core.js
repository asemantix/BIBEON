/* Panier BIBEON. Seuls SKU, quantité et coloris sont conservés.
   Les prix sont toujours contrôlés côté serveur. */
(function(root,factory){const cart=factory();if(typeof module==='object'&&module.exports)module.exports=cart;else root.BibeonCart=cart;})(typeof window==='undefined'?globalThis:window,function(){
'use strict';
const KEY='bibeon-cart-recette-v1';
const CATALOG={
 'bibeon-1':{name:'1 BIBEON',count:1,launch:2800,normal:3500,colors:['Lierre','Ambre','Glycine']},
 'bibeon-2':{name:'2 BIBEON',count:2,launch:4900,normal:6200,colors:['Lierre','Ambre','Glycine']},
 'bibeon-3':{name:'3 BIBEON',count:3,launch:6900,normal:8700,colors:['Lierre','Ambre','Glycine']},
 'bibeon-5':{name:'5 BIBEON',count:5,launch:9900,normal:12500,fixed:['Lierre','Ambre','Glycine','Pivoine','Indigo']},
 'bibeo-1':{name:'1 BIBEO',count:1,launch:3600,normal:4500,colors:['Pivoine','Lierre']},
 'bibeo-duo':{name:'Duo BIBEO',count:2,launch:6300,normal:7900,fixed:['Pivoine','Lierre']}
};
function validate(items){
 if(!Array.isArray(items)||items.length>50)throw Error('Panier invalide.');
 return items.map(i=>{
  if(!i||typeof i!=='object'||!Object.hasOwn(CATALOG,i.sku))throw Error('Offre inconnue.');
  const p=CATALOG[i.sku];
  if(!Number.isInteger(i.qty)||i.qty<1||i.qty>10||!Array.isArray(i.colors)||i.colors.length!==p.count)throw Error('Quantité ou sélection invalide.');
  if(p.fixed?i.colors.some((c,j)=>c!==p.fixed[j]):i.colors.some(c=>!p.colors.includes(c)))throw Error('Coloris non proposé.');
  return {sku:i.sku,qty:i.qty,colors:[...i.colors]};
 });
}
function same(a,b){return a.sku===b.sku&&JSON.stringify(a.colors)===JSON.stringify(b.colors);}
function add(items,item){
 const current=validate(items), incoming=validate([item])[0], match=current.find(i=>same(i,incoming));
 if(match){if(match.qty+incoming.qty>10)throw Error('10 lots maximum pour cette sélection.');match.qty+=incoming.qty;}
 else {if(current.length>=50)throw Error('Panier complet.');current.push(incoming);}
 return current;
}
function read(storage){try{return validate(JSON.parse(storage.getItem(KEY)||'[]'));}catch{return [];}}
function write(storage,items){const v=validate(items);storage.setItem(KEY,JSON.stringify(v));return v;}
function count(items){return validate(items).reduce((n,i)=>n+i.qty,0);}
function quote(items,mode,now=Date.now()){
 if(!['relay','home'].includes(mode))throw Error('Mode de livraison invalide.');
 const launch=now<Date.parse('2027-02-01T00:00:00+01:00');
 const lines=validate(items).map(i=>({...i,name:CATALOG[i.sku].name,unit_cents:launch?CATALOG[i.sku].launch:CATALOG[i.sku].normal}));
 const subtotal_cents=lines.reduce((n,i)=>n+i.qty*i.unit_cents,0),shipping_cents=lines.length&&mode==='home'?350:0;
 return {lines,subtotal_cents,shipping_cents,total_cents:subtotal_cents+shipping_cents,currency:'EUR',launch};
}
function handoff(items,origin){
 const target=new URL('/test/panier',origin);
 target.hash='panier='+encodeURIComponent(JSON.stringify(validate(items)));
 return target.href;
}
return Object.freeze({KEY,CATALOG,validate,add,read,write,count,quote,handoff});
});
