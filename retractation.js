(function(){'use strict';
const $=id=>document.getElementById(id),api='https://bibeon-commandes-api.black-thunder-5036.workers.dev/api/live/withdrawals',origins=['https://bibeon.fr','https://www.bibeon.fr'];let data=null,result=null,busy=false;
const show=(id,v)=>$(id).hidden=!v, feedback=s=>$('feedback').textContent=s;
$('scope').addEventListener('change',()=>{const p=$('scope').value==='partial';show('products-group',p);$('products').disabled=!p;$('products').required=p;});
$('declaration').addEventListener('submit',e=>{e.preventDefault();if(busy||!$('declaration').reportValidity())return;
 const next={name:$('name').value.trim(),order_reference:$('reference').value.trim(),email:$('email').value.trim(),scope:$('scope').value,products:$('scope').value==='partial'?$('products').value.trim():''};
 if(!data||Object.keys(next).some(k=>next[k]!==data[k]))data={...next,id:crypto.randomUUID(),confirm:true};
 $('preview').textContent='Je notifie ma décision de me rétracter du contrat identifié ci-dessous.\n\nNom et prénom : '+data.name+'\nCommande : '+data.order_reference+'\nE-mail : '+data.email+'\nÉtendue : '+(data.scope==='all'?'Toute la commande':data.products);show('declaration',false);show('confirmation',true);feedback('');$('send').focus();
});
$('edit').addEventListener('click',()=>{if(busy)return;show('confirmation',false);show('declaration',true);$('name').focus();});
$('send').addEventListener('click',async()=>{if(busy||!data)return;if(!origins.includes(location.origin)){feedback('Aperçu de recette : aucune déclaration réelle n’est transmise.');return;}
 busy=true;$('send').disabled=true;$('edit').disabled=true;feedback('Transmission de votre déclaration…');
 try{const r=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});const d=await r.json();if(!r.ok||typeof d.receipt!=='string')throw Error(d.error||'Demande non confirmée.');result=d;show('confirmation',false);show('receipt-section',true);$('receipt').textContent=d.receipt;$('ack').textContent=d.acknowledged?'Votre déclaration est enregistrée et son accusé de réception a été confié à notre service d’envoi par e-mail.':'Votre déclaration est enregistrée. L’envoi par e-mail n’a pas encore été confirmé. Conservez cet accusé et contactez-nous si vous ne recevez pas le courriel.';feedback('');}
 catch(e){feedback(e.message+' Vous pouvez réessayer ou nous écrire à contact@bibeon.fr.');}
 finally{busy=false;$('send').disabled=false;$('edit').disabled=false;}
});
$('download').addEventListener('click',()=>{if(!result)return;const u=URL.createObjectURL(new Blob([result.receipt],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='BIBEON-retractation-'+result.reference+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});
})();
