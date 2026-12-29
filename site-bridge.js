/* BIBEON : navigation et commande, branche de recette uniquement. */
(function(){
'use strict';
const cart=window.BibeonCart;
if(!cart)return;
const fmt=c=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(c/100);
function updateCount(){
 const n=cart.count(cart.read(localStorage));
 document.querySelectorAll('[data-bibeon-cart-count]').forEach(x=>{x.textContent=String(n)});
 document.querySelectorAll('[data-bibeon-cart-link]').forEach(x=>{x.setAttribute('href','panier.html');x.setAttribute('aria-label','Panier, '+n+' lot'+(n!==1?'s':''));});
}
function getLine(form){
 const sku=form.dataset.bibeonAdd,p=cart.CATALOG[sku], f=new FormData(form);
 if(!p)throw Error('Offre inconnue.');
 return {sku,qty:Number(f.get('qty')||1),colors:p.fixed||f.getAll('color')};
}
function price(form){
 try{const item=getLine(form),q=cart.quote([item],'relay'),total=form.querySelector('[data-bibeon-product-total]');
 if(total)total.textContent='Total articles : '+fmt(q.subtotal_cents);
 const display=document.querySelector('.starting-price strong');
 if(display&&!q.launch)display.textContent=fmt(cart.CATALOG[item.sku].normal);
 }catch(e){const status=form.querySelector('[role=status]');if(status)status.textContent=e.message}
}
document.querySelectorAll('form[data-bibeon-add]').forEach(form=>{
 const button=form.querySelector('button[type=submit]');
 form.addEventListener('change',()=>price(form));
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const status=form.querySelector('[role=status]');
  try{
   const next=cart.add(cart.read(localStorage),getLine(form));
   cart.write(localStorage,next);updateCount();
   if(status)status.textContent='Offre ajoutée au panier.';
   location.assign('panier.html');
  }catch(err){if(status)status.textContent=err.message}
 });
 button.disabled=false;price(form);
});
window.addEventListener('storage',e=>{if(e.key===cart.KEY||e.key===null)updateCount()});
window.addEventListener('pageshow',updateCount);
updateCount();
// Un accès direct à la rétractation depuis le pied de page, sur les pages du site.
const legalLinks=[...document.querySelectorAll('a[href="livraison-et-retours.html"]')];
const legal=legalLinks.find(a=>a.closest('footer, .bb-footer, [role=contentinfo]'))||legalLinks[legalLinks.length-1];
if(legal&&!document.querySelector('a[href="retractation.html"]')){const a=document.createElement('a');a.href='retractation.html';a.textContent='Exercer mon droit de rétractation';legal.after(a);}
})();
