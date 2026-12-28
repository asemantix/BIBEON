(function(){
'use strict';
const cart=window.BibeonCart, $=id=>document.getElementById(id), node=(t,v)=>{const e=document.createElement(t);if(v!==undefined)e.textContent=v;return e;};
const origin='https://bibeon-commandes-api.black-thunder-5036.workers.dev',fmt=c=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(c/100);
let items=cart.read(localStorage);
Object.entries(cart.CATALOG).forEach(([sku,p])=>{const o=node('option',p.name);o.value=sku;$('sku').append(o)});
function colors(){const p=cart.CATALOG[$('sku').value],box=$('colors');box.replaceChildren();if(p.fixed){box.append(node('p',p.fixed.join(' · ')));return}
 for(let i=0;i<p.count;i++){const l=node('label','Coloris '+(i+1)+' '),s=node('select');s.className='color';p.colors.forEach(c=>{const o=node('option',c);o.value=c;s.append(o)});l.append(s);box.append(l)}}
function render(){const list=$('list');list.replaceChildren();if(!items.length)list.append(node('p','Votre panier est vide.'));
 const q=cart.quote(items,'relay');items.forEach((it,i)=>{const p=cart.CATALOG[it.sku],l=node('div');l.className='line';const text=node('div');text.append(node('b',p.name),node('p',it.colors.join(' · ')),node('span',fmt(q.lines[i].unit_cents*it.qty)));l.append(text);const c=node('div');c.className='controls';
 for(const [label,act,disabled] of [['−','minus',it.qty===1],['+','plus',it.qty===10],['Retirer','remove',false]]){const b=node('button',label);b.type='button';b.dataset.action=act;b.dataset.index=String(i);b.disabled=disabled;c.append(b);if(act==='minus')c.append(node('span',String(it.qty)))}l.append(c);list.append(l)});
 $('total').textContent='Sous-total : '+fmt(q.subtotal_cents);$('pay').disabled=!items.length;}
function save(next){try{items=cart.write(localStorage,next);$('error').textContent='';render()}catch(e){$('error').textContent=e.message}}
$('sku').addEventListener('change',colors);
$('add').addEventListener('click',()=>{try{const sku=$('sku').value,p=cart.CATALOG[sku];save(cart.add(items,{sku,qty:1,colors:p.fixed||[...document.querySelectorAll('select.color')].map(e=>e.value)}))}catch(e){$('error').textContent=e.message}});
$('list').addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b)return;const next=cart.validate(items),i=Number(b.dataset.index);if(!next[i])return;if(b.dataset.action==='remove')next.splice(i,1);if(b.dataset.action==='plus'&&next[i].qty<10)next[i].qty++;if(b.dataset.action==='minus'&&next[i].qty>1)next[i].qty--;save(next)});
$('pay').addEventListener('click',()=>{if(items.length)location.assign(cart.handoff(items,origin))});
window.addEventListener('storage',e=>{if(e.key===cart.KEY){items=cart.read(localStorage);render()}});
colors();render();
})();
