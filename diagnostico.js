(function(){
if(window.__diagBm){window.__diagBm.style.display='block';return;}
var U='ToinDoJegue',R='mae-wifi',C='2db50a507bf12eff0ed4748fdaf9664f79115a92',F='teste.js';
var SRI='sha384-r1+yKWekOvpmA9GcCL+ed94lg6y/KIWxQNC1b1fDX1U38pNQi69gUiTbcfsMYxXG';
var HOSTS=[
{id:'JSDELIVR',nome:'jsDelivr',url:'https://cdn.jsdelivr.net/gh/'+U+'/'+R+'@'+C+'/'+F},
{id:'STATICALLY',nome:'Statically',url:'https://cdn.statically.io/gh/'+U+'/'+R+'/'+C+'/'+F},
{id:'GITHACK',nome:'raw.githack',url:'https://rawcdn.githack.com/'+U+'/'+R+'/'+C+'/'+F},
{id:'RAW_GITHUB',nome:'raw.githubusercontent',url:'https://raw.githubusercontent.com/'+U+'/'+R+'/'+C+'/'+F},
{id:'PAGES',nome:'GitHub Pages',url:'https://'+U.toLowerCase()+'.github.io/'+R+'/'+F}];
var viol=[];
function onV(e){viol.push(e.effectiveDirective||e.violatedDirective);}
document.addEventListener('securitypolicyviolation',onV,true);
var sleep=function(ms){return new Promise(function(r){setTimeout(r,ms);});};
function cnt(){return window.__bmTeste||0;}
function withV(p,fam){var n=viol.length;return p.then(function(ok){var v=viol.slice(n).filter(function(d){return d&&(!fam||d.indexOf(fam)===0);})[0];return {ok:ok===true,why:ok===true?'':(typeof ok==='string'&&ok!=='n\u00e3o carregou'?ok:v?'bloqueado pela CSP: '+v:(typeof ok==='string'?ok:'falhou'))};});}
function tag(src,sri){return new Promise(function(res){
var b=cnt(),s=document.createElement('script'),done=false,fin=function(v){if(done)return;done=true;s.remove();res(v);};
if(sri){s.integrity=sri;s.crossOrigin='anonymous';}
s.onload=function(){setTimeout(function(){fin(cnt()>b?true:'carregou mas n\u00e3o executou');},50);};
s.onerror=function(){setTimeout(function(){fin('n\u00e3o carregou');},50);};
setTimeout(function(){fin('tempo esgotado');},9000);
(document.head||document.documentElement).appendChild(s);s.src=src;});}
var texts={};
async function get(h){
if(h.id in texts)return texts[h.id];
try{var r=await Promise.race([fetch(h.url,{credentials:'omit',cache:'no-store'}),sleep(9000).then(function(){throw Error('tempo esgotado');})]);
texts[h.id]=r.ok?{t:await r.text()}:{e:'HTTP '+r.status+(r.status===404?' (n\u00e3o publicado)':'')};}
catch(e){texts[h.id]={e:'fetch bloqueado'};}
return texts[h.id];}
async function viaFetch(h,how){
var n=viol.length,x=await get(h);
if(x.e)return x.e;
var b=cnt();
try{
if(how==='func'){(new Function(x.t))();}
else if(how==='blob'){var u=URL.createObjectURL(new Blob([x.t],{type:'text/javascript'}));var v=await tag(u);URL.revokeObjectURL(u);if(v!==true)return v;}
else{var s=document.createElement('script');s.textContent=x.t;(document.head||document.documentElement).appendChild(s);s.remove();await sleep(50);}
}catch(e){return /eval|Function|TrustedScript/i.test(e.message)?'bloqueado (eval)':'erro: '+e.message.slice(0,60);}
return cnt()>b?true:'n\u00e3o executou';}
function local(f){var n=viol.length,b=cnt();try{f();}catch(e){}return sleep(80).then(function(){return cnt()>b?true:'n\u00e3o carregou';});}
var T='window.__bmTeste=(window.__bmTeste||0)+1;';
var root=document.createElement('div');window.__diagBm=root;
root.style.cssText='position:fixed;top:12px;right:12px;width:380px;max-height:92vh;overflow:auto;z-index:2147483647;background:#16202b;color:#fff;font:13px/1.45 Arial,sans-serif;padding:14px;border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.45);text-align:left;box-sizing:border-box';
['keydown','keyup','keypress'].forEach(function(t){root.addEventListener(t,function(e){e.stopPropagation();});});
function el(t,txt,css,p){var x=document.createElement(t);if(txt)x.textContent=txt;x.style.cssText=css||'';(p||root).appendChild(x);return x;}
el('div','Diagn\u00f3stico de bookmarklet','font-weight:bold;font-size:15px');
el('div',location.hostname,'color:#b9c6d3;margin-bottom:8px;word-break:break-all');
var list=el('div'),msg=el('div','Testando... (at\u00e9 1 minuto)','color:#ffd479;margin:8px 0');
function line(t,v){var d=el('div','','display:flex;gap:8px;padding:2px 0;border-bottom:1px solid #2b3a4a',list);
el('span',v.ok?'\u2714':'\u2718','color:'+(v.ok?'#5fd394':'#ff8f8f')+';font-weight:bold;width:14px',d);
el('span',t+(v.ok?'':' \u2014 '+v.why),'flex:1;'+(v.ok?'':'color:#c9d3dd'),d);}
function sec(t){el('div',t,'font-weight:bold;margin:8px 0 2px;color:#8ec3ff',list);}
var out=el('textarea','','display:none;width:100%;height:150px;box-sizing:border-box;margin-top:6px;font:11px monospace;background:#fff;color:#111;border-radius:4px');
out.readOnly=true;
var bx=el('div');
function btn(t,c,f){var b=el('button',t,'margin:8px 6px 0 0;padding:8px 12px;border:0;border-radius:5px;color:#fff;font:bold 13px Arial,sans-serif;cursor:pointer;background:'+c,bx);b.type='button';b.onclick=f;b.style.display='none';return b;}
var bc=btn('Copiar perfil','#1769c2',function(){out.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}
if(!ok&&navigator.clipboard)navigator.clipboard.writeText(out.value).then(function(){msg.textContent='Perfil copiado. Cole na conversa com o Claude.';},function(){msg.textContent='Selecione o texto acima e copie com Ctrl+C.';});
else msg.textContent=ok?'Perfil copiado. Cole na conversa com o Claude.':'Selecione o texto acima e copie com Ctrl+C.';});
btn('Fechar','#34465a',function(){root.remove();window.__diagBm=null;document.removeEventListener('securitypolicyviolation',onV,true);}).style.display='inline-block';
document.body.appendChild(root);
(async function(){
var res={},P={};
sec('Na pr\u00f3pria p\u00e1gina');
var csp='';
try{var r=await fetch(location.href,{credentials:'include',cache:'no-store'});csp=r.headers.get('content-security-policy')||'';}catch(e){csp='(n\u00e3o li)';}
var meta=Array.prototype.map.call(document.querySelectorAll('meta[http-equiv="Content-Security-Policy" i]'),function(m){return m.content;}).join(' | ');
P.CSP=(csp||'nenhuma no cabe\u00e7alho')+(meta?' | meta: '+meta:'');
P.TRUSTED_TYPES=!!(window.trustedTypes&&/require-trusted-types-for/.test(csp+meta));
res.INLINE=await withV(local(function(){var s=document.createElement('script');s.textContent=T;document.head.appendChild(s);s.remove();}),'script-src');line('Script inline',res.INLINE);
res.EVAL=await withV(local(function(){(new Function(T))();}),'script-src');line('eval / new Function',res.EVAL);
var bu=URL.createObjectURL(new Blob([T],{type:'text/javascript'}));res.BLOB=await withV(tag(bu),'script-src');URL.revokeObjectURL(bu);line('Script blob:',res.BLOB);
var ls=false;try{localStorage.setItem('__diag','1');localStorage.removeItem('__diag');ls=true;}catch(e){}
res.STORAGE={ok:ls,why:'bloqueado'};line('localStorage',res.STORAGE);
var fr=document.querySelectorAll('iframe,frame'),fb=0;for(var i=0;i<fr.length;i++){try{fr[i].contentDocument.body;}catch(e){fb++;}}
P.FRAMES=fr.length+' (sem acesso: '+fb+')';
for(var k=0;k<HOSTS.length;k++){
var h=HOSTS[k];sec(h.nome);msg.textContent='Testando '+h.nome+'...';
await sleep(300);res[h.id+'_SCRIPT']=await withV(tag(h.url+'?t='+Date.now()),'script-src');line('<script src>',res[h.id+'_SCRIPT']);
if(h.id==='JSDELIVR'){res.JSDELIVR_SRI=await withV(tag(h.url,SRI),'script-src');line('<script src> com SRI',res.JSDELIVR_SRI);}
res[h.id+'_FETCH_FUNC']=await withV(viaFetch(h,'func'));line('fetch + new Function',res[h.id+'_FETCH_FUNC']);
res[h.id+'_FETCH_BLOB']=await withV(viaFetch(h,'blob'));line('fetch + blob',res[h.id+'_FETCH_BLOB']);
res[h.id+'_FETCH_INLINE']=await withV(viaFetch(h,'inline'));line('fetch + inline',res[h.id+'_FETCH_INLINE']);}
var ok=function(k){return res[k]&&res[k].ok;};
var TIPOS=[['CURTO_SRI','Curto com trava (jsDelivr + SRI)',ok('JSDELIVR_SRI'),ok('JSDELIVR_SRI')?'jsDelivr':'']];
[['FETCH_BLOB','Curto via fetch + blob'],['FETCH_FUNC','Curto via fetch + new Function'],['FETCH_INLINE','Curto via fetch + inline']].forEach(function(t){
var hs=HOSTS.filter(function(h){return ok(h.id+'_'+t[0]);}).map(function(h){return h.nome;});TIPOS.push([t[0],t[1],hs.length>0,hs.join(', ')]);});
var hs2=HOSTS.filter(function(h){return ok(h.id+'_SCRIPT');}).map(function(h){return h.nome;});
TIPOS.push(['CURTO_SEM_TRAVA','Curto sem trava (<script src>, atualiza sozinho)',hs2.length>0,hs2.join(', ')]);
TIPOS.push(['COMPLETO','Completo (todo o c\u00f3digo no favorito)',true,'']);
var rec=TIPOS.filter(function(t){return t[2];})[0];
sec('Tipos de bookmarklet');
TIPOS.forEach(function(t){line(t[1]+(t[3]?' ['+t[3]+']':''),{ok:t[2],why:'n\u00e3o funciona aqui'});});
var o='PERFIL-BOOKMARKLET v1\nSITE='+location.hostname+'\nDATA='+new Date().toISOString().slice(0,10)+'\nNAVEGADOR='+(navigator.userAgent.match(/(Edg|Firefox|Chrome)\/\d+/)||['?'])[0]+'\nRECOMENDADO='+rec[0]+(rec[3]?' ('+rec[3]+')':'')+'\n\n# Tipos\n'+TIPOS.map(function(t){return t[0]+'='+(t[2]?'SIM':'NAO')+(t[3]?' | hosts: '+t[3]:'');}).join('\n')+'\n\n# Hospedagem\nREPO_TESTE='+U+'/'+R+'@'+C.slice(0,7)+'\n'+HOSTS.map(function(h){return 'HOST_'+h.id+'='+['SCRIPT','FETCH_FUNC','FETCH_BLOB','FETCH_INLINE'].map(function(m){return m.toLowerCase()+':'+(ok(h.id+'_'+m)?'ok':'nao');}).join(' ')+(h.id==='JSDELIVR'?' sri:'+(ok('JSDELIVR_SRI')?'ok':'nao'):'')+(texts[h.id]&&texts[h.id].e?' | '+texts[h.id].e:'');}).join('\n')+'\n\n# Pagina\nINLINE='+(ok('INLINE')?'ok':'nao')+'\nEVAL='+(ok('EVAL')?'ok':'nao')+'\nBLOB='+(ok('BLOB')?'ok':'nao')+'\nLOCALSTORAGE='+(ls?'ok':'nao')+'\nTRUSTED_TYPES='+(P.TRUSTED_TYPES?'sim':'nao')+'\nFRAMES='+P.FRAMES+'\nCSP='+P.CSP.slice(0,1500)+'\n';
out.value=o;out.style.display='block';bc.style.display='inline-block';
msg.textContent='Pronto. Recomendado: '+rec[1]+'. Copie o perfil e cole na conversa.';msg.style.color='#8ee6b4';
})().catch(function(e){msg.textContent='Erro no diagn\u00f3stico: '+e.message;msg.style.color='#ff9b9b';});
})();
