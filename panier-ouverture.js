/* Panier BIBEON : préparation de l'ouverture. Paiement volontairement verrouillé.
   Aucun appel réseau, aucune donnée personnelle, aucune commande créée. */
(function(){
'use strict';
const cart=window.BibeonCart, $=id=>document.getElementById(id);
const fmt=c=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(c/100);
const tint={Lierre:'#8cc8c9',Ambre:'#f2ad65',Glycine:'#b8b2cf',Pivoine:'#dfb1bc',Indigo:'#5b799f'};
function node(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
let items=cart.read(localStorage),delivery='relay';
function button(label,act,index,disabled=false){
 const b=node('button',label);b.type='button';b.dataset.action=act;b.dataset.index=String(index);b.disabled=disabled;
 b.setAttribute('aria-label',(act==='minus'?'Diminuer la quantité':act==='plus'?'Augmenter la quantité':'Retirer')+' : '+cart.CATALOG[items[index].sku].name+' ('+items[index].colors.join(', ')+')');
 return b;
}
function render(){
 const list=$('lines'),q=cart.quote(items,delivery),n=cart.count(items);
 $('count').textContent=n+(n===1?' offre':' offres');
 list.replaceChildren();
 if(!items.length){const p=node('p','Votre panier est vide. '),a=node('a','Découvrir la boutique');p.id='empty';a.href='boutique.html';p.append(a);list.append(p);}
 for(let i=0;i<items.length;i++){
  const item=items[i],p=cart.CATALOG[item.sku],line=node('article');line.className='line';
  const mark=node('div',String(p.count));mark.className='pack-mark';mark.append(node('span',item.sku.startsWith('bibeon-')?'BIBEON':'BIBEO'));
  const mid=node('div');mid.append(node('h3',p.name));
  const colors=node('p');colors.className='meta';
  item.colors.forEach((c,j)=>{if(j)colors.append(document.createTextNode(' · '));const sw=node('span');sw.className='swatch';sw.style.backgroundColor=tint[c];sw.setAttribute('aria-hidden','true');colors.append(sw,document.createTextNode(c));});
  mid.append(colors);const qty=node('div');qty.className='quantity';qty.append(button('−','minus',i,item.qty<=1),node('span',String(item.qty)),button('+','plus',i,item.qty>=10));mid.append(qty);
  const end=node('div',fmt(q.lines[i].unit_cents*item.qty));end.className='line-total';const remove=button('Retirer','remove',i);remove.className='remove';end.append(remove);line.append(mark,mid,end);list.append(line);
 }
 $('subtotal').textContent=fmt(q.subtotal_cents);$('shipping').textContent=n?(delivery==='relay'?'Offerte':fmt(q.shipping_cents)):'—';$('total').textContent=fmt(q.total_cents);
 $('shipping-note').textContent=delivery==='relay'?'Point Relais ou Locker : livraison offerte.':'Livraison à domicile : 3,50 € pour la commande.';
 $('delivery-explain').textContent=delivery==='relay'?'Le choix précis du relais sera proposé lorsque les commandes seront ouvertes.':'L’adresse de livraison sera demandée à l’ouverture des commandes.';
 document.querySelectorAll('input[name=delivery]').forEach(r=>r.closest('label').classList.toggle('selected',r.checked));
 // Fail closed; do not activate from a URL parameter, storage, or any flag in the browser.
 $('pay').disabled=true;
}
function save(next,message){
 try{items=cart.write(localStorage,next);$('add-help').textContent=message||'';render();}
 catch(e){$('add-help').textContent='Impossible de conserver le panier : '+e.message;}
}
for(const [sku,p] of Object.entries(cart.CATALOG)){const o=node('option',p.name+' — '+fmt(cart.quote([{sku,qty:1,colors:p.fixed||Array.from({length:p.count},()=>p.colors[0])}],'relay').total_cents));o.value=sku;$('sku').append(o);}
function renderColors(){
 const p=cart.CATALOG[$('sku').value],dst=$('color-selects');dst.replaceChildren();
 if(p.fixed){dst.append(node('p',p.fixed.join(' · ')));return;}
 for(let i=0;i<p.count;i++){const label=node('label','Coloris '+(i+1));label.className='field';const select=node('select');select.className='color';p.colors.forEach(c=>{const o=node('option',c);o.value=c;select.append(o);});label.append(select);dst.append(label);}
}
$('sku').addEventListener('change',renderColors);
$('add').addEventListener('click',()=>{try{const sku=$('sku').value,p=cart.CATALOG[sku];save(cart.add(items,{sku,qty:1,colors:p.fixed||[...document.querySelectorAll('#color-selects select')].map(e=>e.value)}),'Offre ajoutée.')}catch(e){$('add-help').textContent=e.message;}});
$('lines').addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b)return;const next=cart.validate(items),i=Number(b.dataset.index);if(!next[i])return;if(b.dataset.action==='remove')next.splice(i,1);else if(b.dataset.action==='plus'&&next[i].qty<10)next[i].qty++;else if(b.dataset.action==='minus'&&next[i].qty>1)next[i].qty--;save(next);});
document.querySelectorAll('input[name=delivery]').forEach(r=>r.addEventListener('change',()=>{if(r.checked){delivery=r.value;render();}}));
window.addEventListener('storage',e=>{if(e.key===cart.KEY||e.key===null){items=cart.read(localStorage);render();}});
window.addEventListener('pageshow',()=>{items=cart.read(localStorage);render();});
renderColors();render();
})();
