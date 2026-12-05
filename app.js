const CATALOG={
 'Volkswagen':{slug:'volkswagen',abbr:'VW',models:['Gol','Fox','Polo','Voyage','Saveiro','Golf','Jetta','T-Cross','Nivus','Virtus','Tiguan','Up!']},
 'Chevrolet':{slug:'chevrolet',abbr:'CHEV',models:['Celta','Corsa','Prisma','Onix','Spin','Cruze','Tracker','S10','Montana','Meriva','Astra']},
 'Fiat':{slug:'fiat',abbr:'FIAT',models:['Uno','Palio','Siena','Strada','Argo','Mobi','Cronos','Toro','Punto','Idea','Grand Siena']},
 'Ford':{slug:'ford',abbr:'FORD',models:['Ka','Fiesta','Focus','EcoSport','Ranger','Fusion','Territory','Courier','Fiesta Sedan']},
 'Honda':{slug:'honda',abbr:'HONDA',models:['Civic','City','Fit','HR-V','WR-V','CR-V','Accord']},
 'Toyota':{slug:'toyota',abbr:'TOYOTA',models:['Corolla','Etios','Yaris','Hilux','SW4','RAV4','Corolla Cross']},
 'Hyundai':{slug:'hyundai',abbr:'HYUNDAI',models:['HB20','HB20S','Creta','i30','Tucson',' ix35','Azera','Santa Fe']},
 'Jeep':{slug:'jeep',abbr:'JEEP',models:['Renegade','Compass','Commander','Wrangler','Cherokee']},
 'Nissan':{slug:'nissan',abbr:'NISSAN',models:['March','Versa','Kicks','Sentra','Frontier','Livina']},
 'Renault':{slug:'renault',abbr:'RENAULT',models:['Kwid','Sandero','Logan','Duster','Captur','Oroch','Fluence','Clio']},
 'BMW':{slug:'bmw',abbr:'BMW',models:['Série 1','Série 3','Série 5','X1','X3','X5','320i']},
 'Mercedes-Benz':{slug:'mercedes-benz',abbr:'MB',models:['Classe A','Classe C','Classe E','GLA','GLC','GLE','Sprinter']},
 'Audi':{slug:'audi',abbr:'AUDI',models:['A3','A4','A5','A6','Q3','Q5','Q7']},
 'Mitsubishi':{slug:'mitsubishi',abbr:'MITSU',models:['Lancer','ASX','Outlander','Pajero','L200 Triton','Eclipse Cross']},
 'Peugeot':{slug:'peugeot',abbr:'PEUGEOT',models:['206','207','208','2008','307','308','3008','Partner']},
 'Citroën':{slug:'citroen',abbr:'CITROËN',models:['C3','C4','C4 Cactus','Aircross','C4 Lounge','Berlingo']},
 'BYD':{slug:'byd',abbr:'BYD',models:['Dolphin','Dolphin Mini','Yuan Plus','Song Plus','Seal','King']},
 'Kia':{slug:'kia',abbr:'KIA',models:['Picanto','Cerato','Sportage','Sorento','Soul','Bongo']},
 'Chery':{slug:'chery',abbr:'CHERY',models:['Tiggo 2','Tiggo 5X','Tiggo 7','Tiggo 8','Arrizo 6']},
 'Suzuki':{slug:'suzuki',abbr:'SUZUKI',models:['Jimny','Vitara','S-Cross','Swift']}
};
const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
let vehicles=JSON.parse(localStorage.getItem('mg_vehicles')||'[]');let maintenance=JSON.parse(localStorage.getItem('mg_maintenance')||'[]');let pending=JSON.parse(localStorage.getItem('mg_pending')||'[]');let pendingFilter='open';let deferredPrompt=null;let activeRecordTab='maintenance';
function save(){localStorage.setItem('mg_vehicles',JSON.stringify(vehicles));localStorage.setItem('mg_maintenance',JSON.stringify(maintenance));localStorage.setItem('mg_pending',JSON.stringify(pending));render()}
function logoUrl(make){
  const slug=CATALOG[make]?.slug;
  return slug ? `https://cdn.jsdelivr.net/gh/diegojasso/car-logos-SVG@main/logos/${slug}.svg` : '';
}
function logoMarkup(make,cls='car-logo'){
  const brand=CATALOG[make],url=logoUrl(make),abbr=brand?.abbr||make.slice(0,3).toUpperCase();
  return `<div class="${cls}">${url?`<img src="${url}" alt="Símbolo ${make}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">`:''}<span class="fallback" style="display:${url?'none':'grid'}">${abbr}</span></div>`;
}
function carColorHex(color){return ({Prata:'#aeb8c0',Preto:'#343941',Branco:'#e7e9e8'})[color]||'#aeb8c0'}
function normalizeVoice(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()}
function moneyBR(n){return Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function matchVehicle(text){const t=normalizeVoice(text);return vehicles.find(v=>t.includes(normalizeVoice(v.model))||t.includes(normalizeVoice(v.make+' '+v.model)))|| (vehicles.length===1?vehicles[0]:null)}
function showVoiceResult(html,action=null){$('#voiceResult').innerHTML=html;$('#voiceResult').hidden=false;voiceAction=action;$('#confirmVoiceBtn').hidden=!action;$('#confirmVoiceBtn').disabled=!action;}
function interpretVoiceCommand(rawText){
 const raw=String(rawText||'').trim(),t=normalizeVoice(raw);if(!t){showVoiceResult('Não consegui identificar o comando. Toque no microfone e tente novamente.');return}
 const v=matchVehicle(raw);
 if(/quanto gastei|gastos|despesas|total gasto/.test(t)){const list=v?maintenance.filter(x=>x.vehicleId===v.id):maintenance;const total=list.reduce((s,x)=>s+Number(x.cost||0),0);const label=v?`${v.make} ${v.model}`:'todos os veículos';showVoiceResult(`<b>Resumo de gastos</b><br>Veículo: ${esc(label)}<br>Registros com valor: ${list.filter(x=>Number(x.cost)>0).length}<br>Total registrado: <b>${moneyBR(total)}</b><br><small>Considera valores salvos em manutenções e aprimoramentos.</small>`);return;}
 if(/pendencias|pendencia|o que falta|problemas/.test(t)){const list=pending.filter(x=>!x.done&&(!v||x.vehicleId===v.id));showVoiceResult(`<b>Pendências em aberto: ${list.length}</b>${list.length?'<ul>'+list.map(x=>`<li>${esc(x.title)}</li>`).join('')+'</ul>':'<br>Nenhuma pendência em aberto encontrada.'}`);return;}
 if(/ultima troca|ultima manutenc|quando fiz|historico/.test(t)){const list=maintenance.filter(x=>(x.kind||'maintenance')==='maintenance'&&(!v||x.vehicleId===v.id)).sort((x,y)=>(y.date||'').localeCompare(x.date||''));const last=list[0];showVoiceResult(last?`<b>Última manutenção registrada</b><br>${esc(last.service)}<br>Data: ${esc(last.date||'Não informada')}<br>Valor: ${moneyBR(last.cost)}`:'Não encontrei manutenções registradas.');return;}
 if(/quilometragem| km\b|atualize.*km/.test(t)){const num=raw.match(/([0-9][0-9. ]{2,})\s*(?:km|quilometros)?/i);if(!v){showVoiceResult(vehicles.length?'Não consegui identificar o veículo. Mencione o modelo.':'Cadastre um veículo antes de atualizar a quilometragem.');return;}if(!num){showVoiceResult('Não identifiquei a quilometragem. Exemplo: “Meu Gol está com 130 mil km”.');return;}let km=Number(num[1].replace(/[. ]/g,''));if(/mil/.test(t)&&km<1000)km*=1000;showVoiceResult(`<b>Atualizar quilometragem?</b><br>Veículo: ${esc(v.make+' '+v.model)}<br>Nova quilometragem: ${km.toLocaleString('pt-BR')} km`,{type:'km',vehicleId:v.id,km});return;}
 if(/adicion|crie|registr|anote/.test(t)&&/pendencia|problema/.test(t)){if(!v){showVoiceResult(vehicles.length?'Não consegui identificar o veículo. Mencione o modelo.':'Cadastre um veículo primeiro.');return;}let title=raw.replace(/^(adicion(e|a)|crie|registr(e|a)|anot(e|a))\s+(uma?\s+)?(pendencia|problema)(\s+(de|na|no))?\s*/i,'').trim();if(!title)title='Pendência identificada por comando de voz';showVoiceResult(`<b>Criar pendência?</b><br>Veículo: ${esc(v.make+' '+v.model)}<br>Descrição: ${esc(title)}`,{type:'pending',vehicleId:v.id,title});return;}
 if(/troca de oleo|revisao|manutenc|registr(e|a).*servico/.test(t)){if(!v){showVoiceResult(vehicles.length?'Não consegui identificar o veículo. Mencione o modelo.':'Cadastre um veículo primeiro.');return;}let service=raw.replace(/^(registr(e|a)|anot(e|a))\s+/i,'').trim();showVoiceResult(`<b>Registrar manutenção?</b><br>Veículo: ${esc(v.make+' '+v.model)}<br>Serviço: ${esc(service)}`,{type:'maintenance',vehicleId:v.id,service});return;}
 showVoiceResult('Ainda não reconheço esse comando. Posso consultar gastos, manutenções e pendências, atualizar quilometragem ou criar registros.');
}
function startVoiceCapture(){
 const box=$('#voiceInline'),status=$('#voiceStatus'),wrap=$('#voiceTranscriptWrap'),result=$('#voiceResult');box.hidden=false;wrap.hidden=true;result.hidden=true;$('#confirmVoiceBtn').hidden=true;voiceAction=null;
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){status.textContent='Este navegador não oferece reconhecimento de voz. Você pode digitar o comando abaixo.';wrap.hidden=false;$('#voiceTranscript').value='';$('#voiceTranscript').focus();return;}
 if(voiceRecognition){try{voiceRecognition.stop()}catch{}voiceRecognition=null;}
 const rec=new SR();voiceRecognition=rec;rec.lang='pt-BR';rec.interimResults=false;rec.maxAlternatives=1;status.textContent='Ouvindo... fale seu comando.';$('#voiceAssistantBtn').classList.add('is-listening');
 rec.onresult=e=>{const phrase=e.results?.[0]?.[0]?.transcript||'';$('#voiceTranscript').value=phrase;status.textContent='Comando reconhecido.';wrap.hidden=false;interpretVoiceCommand(phrase);};
 rec.onerror=e=>{status.textContent=e.error==='not-allowed'?'Permita o acesso ao microfone nas configurações do navegador.':'Não consegui reconhecer. Toque no microfone para tentar novamente.';};
 rec.onend=()=>{$('#voiceAssistantBtn').classList.remove('is-listening');if(status.textContent==='Ouvindo... fale seu comando.')status.textContent='Não ouvi um comando. Toque no microfone para tentar novamente.';};
 try{rec.start()}catch{status.textContent='Não foi possível iniciar o microfone. Tente novamente.';$('#voiceAssistantBtn').classList.remove('is-listening');}
}
$('#voiceAssistantBtn')?.addEventListener('click',startVoiceCapture);
$('#interpretVoiceBtn')?.addEventListener('click',()=>interpretVoiceCommand($('#voiceTranscript').value));
$('#confirmVoiceBtn')?.addEventListener('click',()=>{if(!voiceAction)return;const act=voiceAction,v=vehicles.find(x=>x.id===act.vehicleId);if(!v)return;if(act.type==='km')v.km=String(act.km);if(act.type==='pending')pending.push({id:crypto.randomUUID(),vehicleId:v.id,title:act.title,category:'Outros',priority:'medium',due:'',cost:'',notes:'Criada pelo assistente de voz.',createdAt:new Date().toISOString(),done:false});if(act.type==='maintenance')maintenance.push({id:crypto.randomUUID(),kind:'maintenance',vehicleId:v.id,service:act.service,date:new Date().toISOString().slice(0,10),cost:'',km:v.km||'',notes:'Registrada pelo assistente de voz.'});save();showVoiceResult('<b>Registro salvo!</b><br>Os dados foram atualizados na sua garagem.');voiceAction=null;$('#confirmVoiceBtn').hidden=true;});

if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.error));render();


// Boas-vindas: aparece na primeira visita e pode ser desativada pelo usuário.
const introScreen=$('#introScreen');
if(introScreen && localStorage.getItem('mg_intro_seen')==='1') introScreen.classList.add('is-hidden');
$('#enterGarageBtn')?.addEventListener('click',()=>{
  if($('#dontShowIntro')?.checked) localStorage.setItem('mg_intro_seen','1');
  introScreen?.classList.add('is-hidden');
});
