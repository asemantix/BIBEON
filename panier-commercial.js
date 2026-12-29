/* Panier commercial BIBEON. Aucun paiement ne démarre sans accord du serveur. */
(function(){
'use strict';
const cart=window.BibeonCart, $=id=>document.getElementById(id);
const fmt=c=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(c/100);
const tint={Lierre:'#8cc8c9',Ambre:'#f2ad65',Glycine:'#b8b2cf',Pivoine:'#dfb1bc',Indigo:'#5b799f'};
function node(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
const API='https://bibeon-commandes-api.black-thunder-5036.workers.dev',KEY='bibeon-live-session-v1',ORIGINS=['https://bibeon.fr','https://www.bibeon.fr'];
let items=cart.read(localStorage),delivery='relay',config=null,terms=null,serverQuote=null,relay=null,frame=null,busy=false,seq=0,session=null,sessionAvailable=true;
try{session=JSON.parse(sessionStorage.getItem(KEY)||'null');if(session&&(!session.id||!session.token||!Array.isArray(session.items)))session=null;}catch{sessionAvailable=false;}
if(session){try{items=cart.validate(session.items);delivery=session.delivery==='home'?'home':'relay';$('home').checked=delivery==='home';$('relay').checked=delivery==='relay';}catch{session=null;}}
const request=async(path,body)=>{
 const options={cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'};
 if(body!==undefined){options.method='POST';options.headers={'Content-Type':'application/json'};options.body=JSON.stringify(body);}
 const r=await fetch(API+'/api/live/'+path,options),d=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(d.error||'Service momentanément indisponible.');e.status=r.status;throw e;}return d;
};
function saveSession(value){sessionStorage.setItem(KEY,JSON.stringify(value));session=value;}
function status(message){$('payment-status').textContent=message;}
function show(e,yes){e.hidden=!yes;}
function ready(){return config?.checkout==='enabled'&&terms&&sessionAvailable;}
function relayAvailable(){return !!ready()&&config.relay===true;}
function address(prefix){return {address:$(prefix+'-address').value,address2:$(prefix+'-address2').value,postal_code:$(prefix+'-postal').value,city:$(prefix+'-city').value,country:'FR'};}
function addressGroup(id,enabled){const group=$(id);show(group,enabled);group.querySelectorAll('input').forEach(e=>e.disabled=!enabled);}
function safeApproval(value,id){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='www.paypal.com'&&!u.username&&!u.password&&!u.port&&u.pathname==='/checkoutnow'&&u.searchParams.get('token')===id;}catch{return false;}}
function updateDelivery(){
 const active=!!ready()&&!session;
 show($('relay-fields'),active&&delivery==='relay');
 addressGroup('home-fields',active&&delivery==='home');
 show($('same-label'),active&&delivery==='home');
 addressGroup('billing-fields',active&&!(delivery==='home'&&$('billing-same').checked));
 if(active&&delivery==='relay'&&relayAvailable()&&!frame){
  frame=node('iframe');frame.title='Choisir un Point Relais ou Locker';frame.setAttribute('sandbox','allow-scripts');frame.setAttribute('referrerpolicy','no-referrer');frame.src=API+'/api/live/relay-picker?parent='+encodeURIComponent(location.origin);$('frame-container').append(frame);
 }
 if((!active||delivery!=='relay')&&frame){frame.remove();frame=null;relay=null;$('selected').textContent='Aucun relais sélectionné.';}
}
function refresh(){
 const locked=busy||!!session;
 $('sku').disabled=locked;$('add').disabled=locked;document.querySelectorAll('#color-selects select, #lines button').forEach(x=>{x.disabled=locked||x.dataset.fixedDisabled==='true';});
 $('home').disabled=locked;$('relay').disabled=locked||(!!ready()&&!relayAvailable());
 $('customer-fields').disabled=locked||!ready();
 show($('customer-form'),!!ready()&&!session);show($('referral-preview'),!ready());
 $('pay').disabled=!ready()||locked||!serverQuote||!items.length||!$('accepted-terms').checked||(delivery==='relay'&&(!relayAvailable()||!relay));
 show($('payment-check'),!!session&&!session.finished);$('payment-check').disabled=busy;
 show($('payment-resume'),!!session&&!session.finished);$('payment-resume').disabled=busy;
 show($('new-cart'),!!session&&!!session.finished);$('new-cart').disabled=busy;
 if(session)show($('relay-fields'),false);
}
async function reprice(){
 const current=++seq;serverQuote=null;refresh();
 if(!ready()||!items.length||session)return;
 try{const q=await request('quote',{items,delivery_mode:delivery});if(current!==seq)return;
  if(!Number.isInteger(q.total_cents)||q.currency!=='EUR'||!Array.isArray(q.lines)||q.lines.length!==items.length)throw Error('Tarifs non confirmés.');
  serverQuote=q;render(false);$('estimate').textContent='Tarifs vérifiés par BIBEON.';
 }catch(e){if(current===seq)status(e.message);}
 finally{if(current===seq)refresh();}
}
async function configure(){
 const deadline=$('shipping-deadline');if(deadline&&Date.now()>=Date.parse('2027-01-10T00:00:00+01:00'))deadline.textContent='Expédition selon le jour de commande ; délai d’acheminement : 3 jours ouvrés.';
 if(!ORIGINS.includes(location.origin)||!sessionAvailable)return;
 try{config=await request('config');if(config.checkout==='enabled'){
  const t=await request('terms');
  if(t.version!==config.terms_version||t.sha256!==config.terms_sha256||typeof t.content!=='string')throw Error('Conditions non disponibles.');
  terms=t;
  if(!config.relay&&!session){delivery='home';$('home').checked=true;$('relay').checked=false;$('relay-note').textContent='Momentanément indisponible';$('opening-help').textContent='La livraison à domicile reste disponible. Le relais sera proposé de nouveau dès que possible.';}
  $('terms-text').textContent=t.content;$('opening-notice').hidden=true;$('opening-help').textContent=config.relay?'Vous serez redirigé vers le paiement sécurisé PayPal.':'Livraison à domicile disponible : 3,50 €. Point Relais momentanément indisponible.';
  $('delivery-explain').textContent=delivery==='relay'?'Sélectionnez un point dans la liste Mondial Relay.':'Renseignez votre adresse de livraison.';
 }
 }catch{config=null;terms=null;}
 updateDelivery();render();
}
function handlePaid(d){
 try{const current=cart.read(localStorage);if(JSON.stringify(current)===JSON.stringify(session.items))cart.write(localStorage,[]);}catch{}
 saveSession({...session,finished:true});status('Paiement confirmé — '+d.reference+' — '+fmt(d.total_cents)+'. Un e-mail de confirmation vous est adressé.');refresh();
}
function handleResult(d,redirect=false){
 if(d.payment_status==='PAID'){handlePaid(d);return;}
 if(['FAILED','CANCELLED','REFUNDED','PARTIALLY_REFUNDED','REVIEW'].includes(d.payment_status)){saveSession({...session,finished:true});status('Statut : '+d.payment_status+'. Si nécessaire, contactez BIBEON en indiquant '+d.reference+'.');refresh();return;}
 if(d.paypal_order_id)saveSession({...session,paypal_order_id:d.paypal_order_id});
 if(redirect&&safeApproval(d.approval_url,d.paypal_order_id)){status('Ouverture du paiement sécurisé PayPal…');location.assign(d.approval_url);return;}
 status('Paiement non confirmé. Vous pouvez vérifier son état ou reprendre le paiement.');
}
async function inspect(mode='status',paypalId=null){
 if(!session||session.finished||busy)return;busy=true;refresh();
 try{const d=await request(mode,{id:session.id,token:session.token,paypal_order_id:paypalId||session.paypal_order_id});handleResult(d,mode==='resume');}
 catch(e){if(e.status===404){saveSession(null);status('Aucune commande enregistrée. Vous pouvez recommencer.');items=cart.read(localStorage);updateDelivery();render();}else status(e.message);}
 finally{busy=false;refresh();if(!session)reprice();}
}

function button(label,act,index,disabled=false){
 const b=node('button',label);b.type='button';b.dataset.action=act;b.dataset.index=String(index);b.disabled=disabled;b.dataset.fixedDisabled=String(disabled);
 b.setAttribute('aria-label',(act==='minus'?'Diminuer la quantité':act==='plus'?'Augmenter la quantité':'Retirer')+' : '+cart.CATALOG[items[index].sku].name+' ('+items[index].colors.join(', ')+')');
 return b;
}
function render(recheck=true){
 const list=$('lines'),q=serverQuote||cart.quote(items,delivery),n=cart.count(items);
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
 $('delivery-explain').textContent=ready()?(delivery==='relay'?'Sélectionnez un point dans la liste Mondial Relay.':'Renseignez votre adresse de livraison.'):(delivery==='relay'?'Le choix précis du relais sera proposé lorsque les commandes seront ouvertes.':'L’adresse de livraison sera demandée à l’ouverture des commandes.');
 document.querySelectorAll('input[name=delivery]').forEach(r=>r.closest('label').classList.toggle('selected',r.checked));
 refresh();if(recheck)reprice();
}
function save(next,message){
 try{if(session||busy)return;serverQuote=null;items=cart.write(localStorage,next);$('add-help').textContent=message||'';render();}
 catch(e){$('add-help').textContent='Impossible de conserver le panier : '+e.message;}
}
for(const [sku,p] of Object.entries(cart.CATALOG)){const o=node('option',p.name+' — '+fmt(cart.quote([{sku,qty:1,colors:p.fixed||Array.from({length:p.count},()=>p.colors[0])}],'relay').total_cents));o.value=sku;$('sku').append(o);}
function renderColors(){
 const p=cart.CATALOG[$('sku').value],dst=$('color-selects');dst.replaceChildren();
 if(p.fixed){dst.append(node('p',p.fixed.join(' · ')));return;}
 for(let i=0;i<p.count;i++){const label=node('label','Coloris '+(i+1));label.className='field';const select=node('select');select.className='color';p.colors.forEach(c=>{const o=node('option',c);o.value=c;select.append(o);});label.append(select);dst.append(label);}
}
$('sku').addEventListener('change',()=>{renderColors();refresh();});
$('add').addEventListener('click',()=>{try{const sku=$('sku').value,p=cart.CATALOG[sku];save(cart.add(items,{sku,qty:1,colors:p.fixed||[...document.querySelectorAll('#color-selects select')].map(e=>e.value)}),'Offre ajoutée.')}catch(e){$('add-help').textContent=e.message;}});
$('lines').addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b)return;const next=cart.validate(items),i=Number(b.dataset.index);if(!next[i])return;if(b.dataset.action==='remove')next.splice(i,1);else if(b.dataset.action==='plus'&&next[i].qty<10)next[i].qty++;else if(b.dataset.action==='minus'&&next[i].qty>1)next[i].qty--;save(next);});
document.querySelectorAll('input[name=delivery]').forEach(r=>r.addEventListener('change',()=>{if(r.checked&&!session&&!busy){if(r.value==='relay'&&ready()&&!relayAvailable())return;delivery=r.value;serverQuote=null;updateDelivery();render();}}));
window.addEventListener('storage',e=>{if(!session&&(e.key===cart.KEY||e.key===null)){serverQuote=null;items=cart.read(localStorage);render();}});
window.addEventListener('pageshow',()=>{if(!session){serverQuote=null;items=cart.read(localStorage);render();}});
$('billing-same').addEventListener('change',()=>{updateDelivery();refresh();});
$('referral-permission').addEventListener('change',()=>{const v=$('referral-permission').checked;show($('referral-email-label'),v);$('referral-email').disabled=!v;if(!v)$('referral-email').value='';});
$('accepted-terms').addEventListener('change',refresh);
window.addEventListener('message',e=>{
 if(!frame||e.source!==frame.contentWindow||e.origin!=='null'||e.data?.type!=='BIBEON_MR_V12')return;
 if(e.data.kind==='selected'&&/^\d{6}$/.test(e.data.data?.id||'')&&e.data.data.country==='FR'){
  const d=e.data.data;relay={id:d.id,country:'FR'};$('selected').textContent=[d.name,d.address,d.postal_code+' '+d.city].map(x=>String(x||'').slice(0,160)).join(' — ');refresh();
 }else if(e.data.kind==='error'){relay=null;$('selected').textContent='La sélection du relais est momentanément indisponible.';refresh();}
});
$('customer-form').addEventListener('submit',async e=>{
 e.preventDefault();if($('pay').disabled||!$('customer-form').reportValidity()||session||busy)return;
 const q=serverQuote,cust={name:$('customer-name').value,email:$('customer-email').value,phone:$('customer-phone').value,billing:delivery==='home'&&$('billing-same').checked?address('home'):address('billing')};
 const d=delivery==='home'?{mode:'home',...address('home')}:{mode:'relay',relay};
 const r=$('referral-name').value.trim()?{name:$('referral-name').value,email:$('referral-permission').checked?$('referral-email').value:'',permission:$('referral-permission').checked}:null;
 const next={id:crypto.randomUUID(),token:crypto.randomUUID(),items:cart.validate(items),delivery,total:q.total_cents};
 try{saveSession(next);}catch{status('Le navigateur ne permet pas de conserver la session de paiement.');return;}
 busy=true;refresh();
 try{const result=await request('orders',{id:next.id,token:next.token,items:next.items,expected_total_cents:q.total_cents,delivery:d,customer:cust,referral:r,accepted_terms:true,terms_version:terms.version,terms_sha256:terms.sha256});handleResult(result,true);}
 catch(err){status(err.message+' — Vérifiez l’état avant de recommencer.');}
 finally{busy=false;refresh();}
});
$('payment-check').addEventListener('click',()=>inspect('status'));
$('payment-resume').addEventListener('click',()=>inspect('resume'));
$('new-cart').addEventListener('click',()=>{if(!session?.finished||busy)return;saveSession(null);serverQuote=null;items=cart.read(localStorage);$('accepted-terms').checked=false;status('');updateDelivery();render();});
renderColors();render();configure();
if(session){
 const p=new URLSearchParams(location.search);
 if(p.get('payment')==='return'&&p.get('token')&&p.get('token')===session.paypal_order_id)inspect('capture',session.paypal_order_id);
 else if(session.finished){status('Commande précédente terminée.');refresh();}else inspect('status');
 if(p.has('payment'))history.replaceState(null,'','panier.html');
}else if(new URLSearchParams(location.search).has('payment')){status('Session de paiement introuvable. Contactez BIBEON si vous avez été débité.');history.replaceState(null,'','panier.html');}
})();
