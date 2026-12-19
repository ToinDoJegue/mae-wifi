(function(){
if(window.__cfgWifi){window.__cfgWifi();return;}
var $=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var abort=false,fresh=false,maxGet=45000;
var sleep=function(ms){return new Promise(function(r){setTimeout(r,ms);});};
async function until(f,ms){var t=Date.now();for(;;){if(abort)throw Error('Leitura parada.');var v=f();if(v)return v;if(Date.now()-t>ms)return null;await sleep(150);}}
function vis(e){return !!e.getClientRects().length;}
function name(li){var t=li.querySelector(':scope > .eui_tree_node_wrapper > .eui_tree_node_cont .eui_tree_text');return t?(t.getAttribute('title')||t.textContent).trim():'';}
function label(li){return li.querySelector(':scope > .eui_tree_node_wrapper > .eui_tree_node_cont .eui_tree_text');}
function kids(li){return $(':scope > .eui_tree_node_wrapper > ul > li, :scope > ul > li',li);}
function child(li,n){return kids(li).filter(function(x){return name(x)===n;})[0];}
function rootLi(n){return $('.eui_tree_container li').filter(function(l){return name(l)===n;})[0];}
function igd(){return !rootLi('Device')&&!!rootLi('InternetGatewayDevice');}
function device(){
var o={};$('.device_cfg_container').forEach(function(c){var k=$('.child',c);k.forEach(function(x,i){var t=x.textContent.trim();if(/:$/.test(t)&&k[i+1])o[t.slice(0,-1)]=k[i+1].textContent.trim();});});
return {sn:o.ESN||'',hw:o['Hardware version']||''};}
function tab(title){var t=$('.eui_tab_title').filter(function(x){return x.getAttribute('title')===title;})[0];if(t&&!/\bactive\b/.test(t.className))t.click();}
async function findNode(path){
var p=path.split('.'),li=rootLi(p[0]);
if(!li)throw Error('N\u00e3o achei a \u00e1rvore "'+p[0]+'". Abra a CPE na aba Advanced View.');
for(var i=1;i<p.length;i++){
if(/eui_tree_collapsed/.test(li.className)){var h=li.querySelector(':scope > .eui_tree_node_wrapper > .eui_tree_node_cont > .eui_tree_hit');if(h){h.click();await sleep(150);}}
var par=li,nm=p[i];li=await until(function(){return child(par,nm);},3000);
if(!li)throw Error('Esta CPE n\u00e3o tem '+p.slice(0,i+1).join('.'));}
return li;}
function rows(){
return $('tr.eui-table-body-row').filter(vis).map(function(r){
var c=r.children;if(c.length<4)return null;
var inp=c[3].querySelector('input');
return {p:(c[1].getAttribute('title')||c[1].textContent).trim(),w:/^write$/i.test(c[2].textContent.trim()),i:inp,v:inp?inp.value:c[3].textContent.trim()};}).filter(Boolean);}
function row(path){return rows().filter(function(r){return r.p===path;})[0];}
async function open(node,param){
tab('Advanced View');tab('Parameter List');
var li=await findNode(node),a=label(li);
a.scrollIntoView({block:'center'});a.click();
var has=function(){return rows().some(function(r){return r.p.indexOf(node+'.')===0&&r.p.slice(node.length+1).indexOf('.')<0;});};
if(!await until(has,6000)){
var g=$('button[title="Get parameter values"]').filter(vis)[0];
if(g){say('Buscando os valores na CPE...');g.click();}
if(!await until(has,maxGet))throw Error('Os par\u00e2metros de '+node+' n\u00e3o carregaram. Clique em Get Names e depois em Get Values no sistema, e tente de novo.');}
if(fresh){
var g2=$('button[title="Get parameter values"]').filter(vis)[0];
if(g2){g2.click();await sleep(1000);await until(function(){return !$('#resultMsg').filter(vis).some(function(x){return /processing/i.test(x.textContent);});},45000);await until(has,5000);}}
await sleep(500);
if(param&&!row(node+'.'+param))throw Error('N\u00e3o existe '+node+'.'+param+'. Dispon\u00edveis: '+rows().filter(function(r){return r.w;}).map(function(r){return r.p.split('.').pop();}).join(', '));}
function setVal(path,v){
var r=row(path);
if(!r)throw Error('N\u00e3o achei '+path);
if(!r.w)throw Error(path+' est\u00e1 como Read Only.');
if(!r.i)throw Error(path+' n\u00e3o \u00e9 um campo de texto. Altere \u00e0 m\u00e3o e me avise.');
if(/^[01]$/.test(v)&&/enable\w*$/i.test(path)){if(/^(true|false)$/i.test(r.v))v=v==='1'?'true':'false';else if(/^(enable|disable)d?$/i.test(r.v))v=(v==='1'?'Enable':'Disable')+(/d$/i.test(r.v)?'d':'');}
var old=r.v,d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
r.i.focus();d.set.call(r.i,v);
r.i.dispatchEvent(new Event('input',{bubbles:true}));r.i.dispatchEvent(new Event('change',{bubbles:true}));r.i.blur();
r.i.style.outline='2px solid #e5484d';
return {p:path,old:r.i.type==='password'?'(oculta)':old,v:v};}
var DUAL='MainDualbandEnable',KEY='cfgwifi_dualband_no';
function getKey(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
function setKey(v){try{localStorage.setItem(KEY,v);}catch(e){}}
async function stepBand(val){
var wifi=await findNode('Device.WiFi');
if(child(wifi,'X_TP_BandSteering')){await open('Device.WiFi.X_TP_BandSteering','Enable');return [['Device.WiFi.X_TP_BandSteering.Enable',val]];}
if(child(wifi,'X_Dualband')){await open('Device.WiFi.X_Dualband',DUAL);return [['Device.WiFi.X_Dualband.'+DUAL,val]];}
var f=function(){return rows().filter(function(r){return r.p.split('.').pop()===DUAL;})[0];};
if(!f()&&getKey()){try{await open(getKey(),DUAL);}catch(e){}}
var r=f();
if(!r)throw Error('Abra na \u00e1rvore o item onde aparece '+DUAL+' e clique em Tentar de novo. Da pr\u00f3xima vez eu abro sozinho.');
setKey(r.p.slice(0,-DUAL.length-1));return [[r.p,val]];}
function bandOf(node){
var b=row(node+'.OperatingFrequencyBand'),t=b?b.v.trim():'';
if(/^5/.test(t))return 5;if(/^2/.test(t))return 2;
var c=row(node+'.Channel'),n=c?parseInt(c.v,10):0;
return n>14?5:n>0?2:0;}
async function findRadio(band){
var rs=kids(await findNode('Device.WiFi.Radio')).map(name).filter(function(n){return /^\d+$/.test(n);}),node='',seen=[];
if(band===5)rs.reverse();
for(var k=0;k<rs.length;k++){var t='Device.WiFi.Radio.'+rs[k];await open(t,'Channel');var bb=bandOf(t);if(bb===band){node=t;break;}seen.push('Radio.'+rs[k]+': '+(bb||'banda desconhecida'));}
if(!node)throw Error('N\u00e3o achei o r\u00e1dio de '+(band===5?'5.8':'2.4')+' GHz ('+seen.join(', ')+').');
return node;}
async function stepRadio(band,ch){
var node=await findRadio(band),au=node+'.AutoChannelEnable';
if(ch==='auto'){if(!row(au))throw Error('N\u00e3o existe '+au);return [[au,'1']];}
var l=[];if(row(au))l.push([au,'0']);l.push([node+'.Channel',ch]);return l;}
function simple(node,par,v){return async function(){await open(node,par);return [[node+'.'+par,v]];};}
var WL='InternetGatewayDevice.LANDevice.1.WLANConfiguration',FQ='X_T_SSID_Frequency';
async function bandIgd(val){
var lan=await findNode('InternetGatewayDevice.LANDevice.1'),ks=kids(lan).map(name).filter(function(n){return /band_?steer/i.test(n);});
if(ks.length!==1)throw Error('Esta CPE n\u00e3o mostra a pasta X_T_WLANBandSteering na \u00e1rvore. Fa\u00e7a a separa\u00e7\u00e3o \u00e0 m\u00e3o e clique em Pular.');
var node='InternetGatewayDevice.LANDevice.1.'+ks[0];await open(node);
var all=rows().filter(function(x){return x.p.indexOf(node+'.')===0;});
var c=all.filter(function(x){return x.w&&x.i&&/enable/i.test(x.p.split('.').pop())&&/^(0|1|true|false|enabled?|disabled?)$/i.test(x.v.trim());});
var ex=c.filter(function(x){return /\.Enable$/.test(x.p);});if(ex.length)c=ex;
if(c.length!==1)throw Error('N\u00e3o sei qual campo usar em '+ks[0]+'. Me envie esta lista:\n'+all.map(function(x){return x.p.split('.').pop()+(x.w?' (Write)':' (Read Only)')+(/^(\d{1,3}|true|false|enabled?|disabled?)$/i.test(x.v)?' = '+x.v:'');}).join('\n'));
return [[c[0].p,val]];}
async function findWl(band){
var ids=kids(await findNode(WL)).map(name).filter(function(n){return /^\d+$/.test(n);}).sort(function(a,b){return a-b;}),node='',seen=[];
if(band===5&&ids.indexOf('5')>0){ids.splice(ids.indexOf('5'),1);ids.unshift('5');}
for(var k=0;k<ids.length;k++){
say('Procurando a rede '+(band===5?'5.8':'2.4')+' GHz ('+(k+1)+'/'+ids.length+')...');
var t=WL+'.'+ids[k];await open(t,'SSID');
var q=row(t+'.'+FQ),fv=q?q.v.trim():'',c=row(t+'.Channel'),n=c?parseInt(c.v,10):0;
var bb=/^5/.test(fv)?5:/^2/.test(fv)?2:fv?0:n>14?5:n>0?2:0;
if(bb===band){node=t;break;}seen.push(ids[k]+': '+(fv||bb||'?'));}
if(!node)throw Error('N\u00e3o achei a rede de '+(band===5?'5.8':'2.4')+' GHz ('+seen.join(', ')+').');
return node;}
function stepIgd(band,o){return async function(){
var node=await findWl(band),l=[];
if(o.s)l.push([node+'.SSID',o.s]);if(o.p)l.push([node+'.KeyPassphrase',o.p]);
if(o.c)l.push([node+'.AutoChannelEnable',o.c==='auto'?'1':'0']);if(o.c&&o.c!=='auto')l.push([node+'.Channel',o.c]);
l.forEach(function(x){if(!row(x[0]))throw Error('N\u00e3o existe '+x[0]);});
return l;};}
var root=document.createElement('div');
root.style.cssText='position:fixed;top:70px;right:12px;width:290px;max-height:85vh;overflow:auto;z-index:2147483647;background:#16202b;color:#fff;font:13px/1.4 Arial,sans-serif;padding:14px;border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.45);text-align:left;box-sizing:border-box';
['keydown','keyup','keypress'].forEach(function(t){root.addEventListener(t,function(e){e.stopPropagation();});});
function el(t,txt,css,p){var x=document.createElement(t);if(txt)x.textContent=txt;x.style.cssText=css||'';(p||root).appendChild(x);return x;}
function btn(t,c,p,f){var b=el('button',t,'display:inline-block;margin:8px 6px 0 0;padding:8px 12px;border:0;border-radius:5px;color:#fff;font:bold 13px Arial,sans-serif;cursor:pointer;background:'+c,p);b.type='button';b.onclick=f;return b;}
var I='display:block;width:100%;box-sizing:border-box;margin:2px 0 8px;padding:6px 8px;border:1px solid #5a6c80;border-radius:4px;background:#fff;color:#111;font:14px Arial,sans-serif;height:32px';
var head=el('div','Configurar Wi-Fi 1.7','font-weight:bold;font-size:15px');
var dev=el('div','','color:#b9c6d3;margin:2px 0 10px;word-break:break-all');
var form=el('div'),run=el('div');run.style.display='none';
var sec=form,menus=[];
function menu(t){
var b=el('button','','display:block;width:100%;box-sizing:border-box;margin:0 0 6px;padding:9px 10px;border:0;border-radius:5px;background:#34465a;color:#fff;font:bold 13px Arial,sans-serif;text-align:left;cursor:pointer',form);b.type='button';
var d=el('div','','padding:2px 10px 4px;margin:0 0 6px;border-left:2px solid #1769c2',form),m={d:d,open:false};
var fs=function(){return Array.prototype.slice.call(d.querySelectorAll('input,select'));};
m.draw=function(){var n=fs().filter(function(x){return x.value&&x.w.style.display!=='none';}).length;
b.textContent=(m.open?'\u25be ':'\u25b8 ')+t+(n?'  \u2022 '+n+(n>1?' altera\u00e7\u00f5es':' altera\u00e7\u00e3o'):'');b.style.background=n?'#1f7a4d':'#34465a';d.style.display=m.open?'block':'none';b.setAttribute('aria-expanded',m.open);};
m.close=function(){fs().forEach(function(x){x.value='';});m.open=false;m.draw();};
b.onclick=function(){if(m.open)m.close();else{m.open=true;m.draw();}mode.onchange();};
d.addEventListener('input',function(){menus.forEach(function(x){x.draw();});});d.addEventListener('change',function(){menus.forEach(function(x){x.draw();});});
menus.push(m);sec=d;return m;}
function field(l,opts){
var w=el('label',l,'display:block;color:#fff',sec),x=el(opts?'select':'input','',I,w);
if(opts)opts.forEach(function(o){var q=el('option',o[1],'',x);q.value=o[0];});else{x.type='text';x.autocomplete='off';x.spellcheck=false;}
x.w=w;return x;}
function chans(a){return [['','N\u00e3o mudar'],['auto','Autom\u00e1tico']].concat(a.map(function(c){return [String(c),String(c)];}));}
var st=el('div','','background:#22303e;border-radius:5px;padding:8px 10px;margin-bottom:10px',form),stL=el('div','','white-space:pre-wrap;word-break:break-word',st);
var bU=btn('Atualizar da CPE','#34465a',st,function(){if(reading){abort=true;return;}read(true);});
var reading=false,readSn='';
menu('Separar / unificar redes');
var mode=field('Redes',[['','N\u00e3o mudar'],['0','Separar 2.4 e 5.8'],['1','Unificar']]);
menu('Nome da rede (SSID)');var s1=field('SSID 2.4 GHz'),s3=field('SSID 5.8 GHz');
menu('Senha');var p1=field('Senha 2.4 GHz'),p3=field('Senha 5.8 GHz');
menu('Canais');var c1=field('Canal 2.4 GHz',chans([1,2,3,4,5,6,7,8,9,10,11,12,13])),c3=field('Canal 5.8 GHz',chans([36,40,44,48,149,153,157,161]));
el('div','M\u00ednimo 8 caracteres, com letra mai\u00fascula, min\u00fascula e caractere especial.','color:#b9c6d3;margin-bottom:4px',menus[2].d);
el('div','S\u00f3 altera o que voc\u00ea abrir e preencher. Fechar um menu limpa os campos dele.','color:#b9c6d3',form);
mode.onchange=function(){
var u=mode.value==='1';s3.w.style.display=p3.w.style.display=u?'none':'block';if(u)s3.value=p3.value='';menus.forEach(function(m){m.draw();});
s1.w.firstChild.nodeValue=u?'SSID (rede unificada)':'SSID 2.4 GHz';p1.w.firstChild.nodeValue=u?'Senha (rede unificada)':'Senha 2.4 GHz';};
var msg=el('div','','margin-top:10px;white-space:pre-wrap;word-break:break-word');
function say(t,c){msg.textContent=t;msg.style.color=c||'#ffd479';}
var steps=[],cur=0,sn='',busy=false;
var bC=btn('Come\u00e7ar','#1769c2',form,function(){
var u=mode.value==='1',e=[];
var S=function(v,l){if(v&&(new TextEncoder().encode(v).length>32||v!==v.trim()))e.push(l+': at\u00e9 32 caracteres, sem espa\u00e7o no in\u00edcio ou fim.');};
var P=function(v,l){if(!v)return;var f=[];
if(v.length<8)f.push('no m\u00ednimo 8 caracteres');if(v.length>63)f.push('no m\u00e1ximo 63 caracteres');
if(!/[A-Z]/.test(v))f.push('uma letra mai\u00fascula');if(!/[a-z]/.test(v))f.push('uma letra min\u00fascula');if(!/[!-\/:-@\[-`{-~]/.test(v))f.push('um caractere especial (ex.: @ # ! *)');
if(/[^\x20-\x7e]/.test(v))f.push('sem acento nem \u00e7');if(v!==v.trim())f.push('sem espa\u00e7o no in\u00edcio ou fim');
if(f.length)e.push(l+' precisa ter: '+f.join(', ')+'.');};
S(s1.value,'SSID 2.4');P(p1.value,u?'Senha':'Senha 2.4');if(!u){S(s3.value,'SSID 5.8');P(p3.value,'Senha 5.8');}
if(e.length)return say(e.join('\n'),'#ff9b9b');
var d=device();if(!d.sn)return say('N\u00e3o identifiquei a CPE (ESN). Abra a tela de par\u00e2metros dela.','#ff9b9b');
sn=d.sn;showDev();steps=[];
var add=function(t,f){steps.push({t:t,f:f});};
var g=igd();
if(mode.value&&g)add(u?'Unificar redes':'Separar redes',function(){return bandIgd(mode.value);});
if(g){
var T=function(b,o){return 'Rede '+b+': '+[o.s&&'SSID',o.p&&'senha',o.c&&'canal'].filter(Boolean).join(', ');};
var a2={s:s1.value,p:p1.value,c:c1.value},a5={s:u?'':s3.value,p:u?'':p3.value,c:c3.value};
if(a2.s||a2.p||a2.c)add(T('2.4 GHz',a2),stepIgd(2,a2));
if(a5.s||a5.p||a5.c)add(T('5.8 GHz',a5),stepIgd(5,a5));
}else{
if(mode.value)add(u?'Unificar redes':'Separar redes',function(){return stepBand(mode.value);});
if(s1.value)add(u?'SSID':'SSID 2.4 GHz',simple('Device.WiFi.SSID.1','SSID',s1.value));
if(p1.value)add(u?'Senha':'Senha 2.4 GHz',simple('Device.WiFi.AccessPoint.1.Security','KeyPassphrase',p1.value));
if(!u&&s3.value)add('SSID 5.8 GHz',simple('Device.WiFi.SSID.3','SSID',s3.value));
if(!u&&p3.value)add('Senha 5.8 GHz',simple('Device.WiFi.AccessPoint.3.Security','KeyPassphrase',p3.value));
if(c1.value)add('Canal 2.4 GHz',function(){return stepRadio(2,c1.value);});
if(c3.value)add('Canal 5.8 GHz',function(){return stepRadio(5,c3.value);});
}
if(!steps.length)return say('Abra um menu e preencha o que quer alterar.','#ff9b9b');
cur=0;form.style.display='none';run.style.display='block';go();});
btn('Fechar','#34465a',form,function(){abort=reading;root.style.display='none';});
var list=el('div','','margin-bottom:4px',run);
var bA=btn('Aplicar','#1f7a4d',run,apply),bN=btn('Pr\u00f3ximo','#1769c2',run,function(){steps[cur].s='\u2713';next();}),bR=btn('Tentar de novo','#1769c2',run,go),bS=btn('Pular','#34465a',run,function(){steps[cur].s='pulado';next();}),bB=btn('Voltar','#34465a',run,back);
function show(){var a=Array.prototype.slice.call(arguments);[bA,bN,bR,bS,bB].forEach(function(b){b.style.display=a.indexOf(b)<0?'none':'inline-block';});}
function draw(){list.textContent='';steps.forEach(function(s,i){el('div',(s.s?s.s+' ':i===cur?'\u25b6 ':'\u2022 ')+s.t,i===cur?'font-weight:bold':'color:#b9c6d3',list);});}
function showDev(){var d=device();dev.textContent=d.sn?d.hw+' | ESN '+d.sn:'Abra uma CPE';}
function mark(x,l,v){x.w.firstChild.nodeValue=l+(v&&!/^(lendo|n\u00e3o|a CPE)/.test(v)?' - atual: '+v:'');}
function marks(a,b){mark(c1,'Canal 2.4 GHz',a);mark(c3,'Canal 5.8 GHz',b);}
function chTxt(node){
var c=row(node+'.Channel'),a=row(node+'.AutoChannelEnable'),t=c&&c.v.trim()?c.v.trim():'n\u00e3o informado';
if(a&&a.v.trim())t+=/^(1|true|enabled?)$/i.test(a.v.trim())?' (autom\u00e1tico)':' (fixo)';return t;}
async function read(f){
if(busy||reading)return;
var d=device();if(!d.sn){stL.textContent='Abra os par\u00e2metros de uma CPE.';return;}
reading=busy=true;abort=false;fresh=f;maxGet=15000;readSn=d.sn;bC.disabled=true;bC.style.opacity='.5';bU.textContent='Parar leitura';showDev();
var o={n:'lendo...',a:'lendo...',b:'lendo...'};
var pr=function(){stL.textContent='Estado atual'+(f?' (lido da CPE)':'')+'\nRedes: '+o.n+'\nCanal 2.4 GHz: '+o.a+'\nCanal 5.8 GHz: '+o.b;marks(o.a,o.b);};
var same=function(){if(device().sn!==readSn)throw Error('A CPE aberta mudou.');};
var off=function(v){return /^(0|false|disabled?)$/i.test(v)?'Separadas':/^(1|true|enabled?)$/i.test(v)?'Unificada':'';};
var g=igd(),s2='',s5='';pr();
try{
try{var l=g?await bandIgd('0'):await stepBand('0');same();var v=row(l[0][0]).v.trim();o.n=off(v)||'valor desconhecido ('+v+')';}catch(e){if(abort)throw e;o.n='n\u00e3o identificado';}
pr();
try{var n=g?await findWl(2):await findRadio(2);same();o.a=chTxt(n);if(g)s2=row(n+'.SSID').v;}catch(e){if(abort)throw e;o.a='n\u00e3o consegui ler';}
pr();
try{n=g?await findWl(5):await findRadio(5);same();o.b=chTxt(n);if(g)s5=row(n+'.SSID').v;}catch(e){if(abort)throw e;o.b='n\u00e3o consegui ler';}
if(g&&o.n==='n\u00e3o identificado'&&s2&&s5)o.n=s2===s5?'Unificada (mesmo nome nas duas)':'Separadas (nomes diferentes)';
same();
}catch(e){['n','a','b'].forEach(function(k){if(o[k]==='lendo...')o[k]='n\u00e3o lido';});if(device().sn!==readSn)o.n=o.a=o.b='a CPE mudou, leia de novo';}
pr();say('');reading=busy=abort=fresh=false;maxGet=45000;bC.disabled=false;bC.style.opacity='1';bU.textContent='Atualizar da CPE';}
function back(){if(steps.some(function(x){return x.s==='\u2713';})){marks();menus.forEach(function(m){m.close();});mode.onchange();stL.textContent='Estado atual: mudou. Espere a CPE aplicar e clique em Atualizar da CPE.';}run.style.display='none';form.style.display='block';say('');}
function next(){cur++;if(cur<steps.length)return go();draw();show(bB);say('Terminou. Confira os itens pulados, se houver.','#8ee6b4');}
function check(){if(device().sn!==sn)throw Error('A CPE aberta mudou. Parei por seguran\u00e7a: volte e comece de novo.');}
async function go(){
if(busy)return;busy=true;draw();show();say('Abrindo o par\u00e2metro...');
try{check();var l=await steps[cur].f();check();
steps[cur].done=l.map(function(x){return setVal(x[0],x[1]);});await sleep(300);
steps[cur].done.forEach(function(x){if(!row(x.p)||row(x.p).v!==x.v)throw Error('O sistema n\u00e3o aceitou o valor em '+x.p);});
say('Confira e aplique:\n'+steps[cur].done.map(function(x){return x.p+'\n'+(x.old||'(vazio)')+' \u2192 '+x.v;}).join('\n'));show(bA,bS,bB);
}catch(e){say(e.message,'#ff9b9b');show(bR,bS,bB);}
busy=false;}
async function apply(){
if(busy)return;busy=true;
try{check();steps[cur].done.forEach(function(x){if(!row(x.p)||row(x.p).v!==x.v)throw Error('O valor na tela mudou. Clique em Tentar de novo.');});
var b=$('#applyButton').filter(vis)[0];if(!b||b.disabled)throw Error('O bot\u00e3o Apply n\u00e3o est\u00e1 dispon\u00edvel.');
show();say('Aplicando...');b.click();await sleep(1200);
var m=function(){return $('#resultMsg').filter(vis).map(function(x){return x.textContent.trim();}).join(' ');};
await until(function(){return !/processing/i.test(m());},60000);
var r=m();say((r?'Resposta do sistema: '+r+'\n':'')+'Veja na tela se o sistema confirmou (e responda, se ele perguntar algo). Depois clique em Pr\u00f3ximo.');show(bN,bR,bB);
}catch(e){say(e.message,'#ff9b9b');show(bR,bS,bB);}
busy=false;}
document.body.appendChild(root);showDev();mode.onchange();
window.__cfgWifi=function(){root.style.display='block';if(form.style.display!=='none'){showDev();if(device().sn!==readSn){menus.forEach(function(m){m.close();});mode.onchange();read(false);}}};
read(false);
})();
