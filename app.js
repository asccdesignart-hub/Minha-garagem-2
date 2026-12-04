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
let vehicles=JSON.parse(localStorage.getItem('mg_vehicles')||'[]');let maintenance=JSON.parse(localStorage.getItem('mg_maintenance')||'[]');let deferredPrompt=null;let activeRecordTab='maintenance';
function save(){localStorage.setItem('mg_vehicles',JSON.stringify(vehicles));localStorage.setItem('mg_maintenance',JSON.stringify(maintenance));render()}
function logoUrl(make){
  const slug=CATALOG[make]?.slug;
  return slug ? `https://cdn.jsdelivr.net/gh/diegojasso/car-logos-SVG@main/logos/${slug}.svg` : '';
}
function logoMarkup(make,cls='car-logo'){
  const brand=CATALOG[make],url=logoUrl(make),abbr=brand?.abbr||make.slice(0,3).toUpperCase();
  return `<div class="${cls}">${url?`<img src="${url}" alt="Símbolo ${make}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">`:''}<span class="fallback" style="display:${url?'none':'grid'}">${abbr}</span></div>`;
}
function carColorHex(color){return ({Prata:'#aeb8c0',Preto:'#343941',Branco:'#e7e9e8'})[color]||'#aeb8c0'}
function carPlaceholder(color,make='',model=''){
  const paint=carColorHex(color);
  const key=String(model||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  let body,glass,front='M322 104 Q340 108 342 123 L344 132 H18 L22 117 Q25 108 42 104 Z';
  if(make==='Volkswagen' && key.includes('gol')){
    // Gol G4: hatch curto, teto mais reto e traseira vertical.
    body='M34 105 L43 78 Q48 69 68 66 L111 61 L130 34 Q136 26 151 25 L232 25 Q247 26 257 41 L282 68 L318 78 Q331 82 336 101 L340 128 H23 L27 114 Q29 108 34 105 Z';
    glass='M119 61 L139 35 Q144 31 154 31 H226 Q237 32 245 44 L263 67 Z';
  }else if(make==='Chevrolet' && key.includes('onix')){
    // Onix moderno: capô baixo, para-brisa inclinado e linha de teto fluida.
    body='M30 108 Q39 91 58 85 L105 75 L137 43 Q148 31 169 30 L220 32 Q242 34 254 53 L278 78 L321 88 Q336 92 340 111 L343 130 H18 L22 116 Q24 110 30 108 Z';
    glass='M116 73 L145 43 Q152 37 169 37 L215 39 Q231 40 241 56 L258 76 Z';
  }else if(/s10|ranger|hilux|strada|montana|toro|frontier|l200|saveiro|courier/.test(key)){
    body='M25 99 L45 78 H171 L193 55 H250 L275 81 L320 88 Q337 91 341 109 L344 130 H18 L21 112 Z';
    glass='M181 77 L201 61 H243 L260 79 Z';
  }else if(/t-cross|nivus|tiguan|tracker|creta|hr-v|cr-v|renegade|compass|duster|kicks|sw4|rav4|suv|tiggo|eclipse|outlander|pajero|commander|wrangler/.test(key)){
    body='M28 105 L43 75 Q50 65 72 64 H117 L143 35 Q150 27 166 27 H243 Q260 28 270 45 L291 72 L324 82 Q338 87 341 108 L344 130 H18 L21 115 Z';
    glass='M125 63 L151 37 Q156 33 168 33 H238 Q251 34 259 49 L271 65 Z';
  }else if(/corolla|civic|cruze|fusion|jetta|virtus|prisma|versa|sentra|flu ence|azera|classe|a[3456]/.test(key)){
    body='M27 107 L43 82 Q51 73 75 70 L126 63 L157 39 Q166 31 184 31 H244 Q259 32 271 48 L293 76 L325 85 Q338 89 341 108 L344 130 H18 L21 115 Z';
    glass='M137 61 L165 39 Q171 35 184 35 H239 Q251 36 261 51 L273 66 Z';
  }else{
    // Hatchback compacto neutro para os demais modelos.
    body='M31 106 L45 78 Q52 68 73 65 L117 60 L145 34 Q153 27 169 27 H235 Q251 28 263 46 L286 72 L322 82 Q337 87 341 107 L344 130 H18 L22 115 Z';
    glass='M126 60 L151 36 Q157 32 170 32 H231 Q244 33 253 48 L270 67 Z';
  }
  return `<div class="car-placeholder-card" style="--vehicle-color:${paint}"><svg viewBox="0 0 360 155" role="img" aria-label="Ilustração simplificada de ${esc(make+' '+model)}" xmlns="http://www.w3.org/2000/svg"><ellipse cx="180" cy="132" rx="145" ry="9" fill="#000" opacity=".18"/><path d="${body}" fill="var(--vehicle-color)" stroke="#ffffff" stroke-opacity=".18" stroke-width="2"/><path d="${glass}" fill="#172431" stroke="#b9c7d1" stroke-opacity=".28" stroke-width="2"/><path d="M28 112 H332" stroke="#ffffff" stroke-opacity=".16" stroke-width="2"/><path d="M44 91 L70 88 M292 89 L319 96" stroke="#f5c66d" stroke-width="4" stroke-linecap="round" opacity=".8"/><circle cx="88" cy="128" r="24" fill="#111923" stroke="#83909b" stroke-width="6"/><circle cx="88" cy="128" r="10" fill="#c1c9ce"/><circle cx="278" cy="128" r="24" fill="#111923" stroke="#83909b" stroke-width="6"/><circle cx="278" cy="128" r="10" fill="#c1c9ce"/></svg></div>`;
}
function render(){ $('#vehicleCount').textContent=vehicles.length;$('#maintenanceCount').textContent=maintenance.length;$('#totalSpent').textContent=money(maintenance.reduce((a,m)=>a+Number(m.cost||0),0));$('#maintenanceOnlyCount').textContent=maintenance.filter(m=>(m.kind||'maintenance')==='maintenance').length;$('#upgradeCount').textContent=maintenance.filter(m=>m.kind==='upgrade').length;$('#emptyGarage').hidden=vehicles.length>0;$('#vehicleGrid').innerHTML=vehicles.map(v=>`<article class="vehicle-card" data-id="${v.id}"><div class="car-top"><div class="car-brand">${esc(v.make)}</div>${logoMarkup(v.make,'car-logo')}</div><div class="car-model">${esc(v.model)}</div><div class="car-year">${esc(v.year)}</div>${v.photo?`<img class="car-photo" src="${v.photo}" alt="Foto do ${esc(v.make+' '+v.model)}">`:carPlaceholder(v.color,v.make,v.model)}<div class="car-color-label">${esc(v.color||'Prata')}</div><div class="car-meta"><span>${v.plate?esc(v.plate):'SEM PLACA'}</span><span>${v.km?Number(v.km).toLocaleString('pt-BR')+' KM':'KM NÃO INFORMADA'}</span></div></article>`).join('');const filteredRecords=maintenance.filter(m=>(m.kind||'maintenance')===activeRecordTab).slice().reverse();$('#emptyMaintenance').hidden=filteredRecords.length>0;$('#recordHint').textContent=activeRecordTab==='maintenance'?'Acompanhe o que precisa de revisão, troca ou reparo.':'Planeje melhorias de estética, peças, acessórios e conforto.';$('#maintenanceList').innerHTML=filteredRecords.map(m=>{let v=vehicles.find(x=>x.id===m.vehicleId);const meta=[v?esc(v.make+' '+v.model):'Veículo removido',dateBR(m.date),m.category?esc(m.category):'',m.km?Number(m.km).toLocaleString('pt-BR')+' km':''].filter(Boolean).join(' · ');return `<article class="maintenance-item"><div><b>${esc(m.service)}</b><small>${meta}</small></div><strong>${money(m.cost||0)}</strong></article>`}).join('')}
function money(n){return Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function dateBR(s){if(!s)return '';return new Date(s+'T12:00:00').toLocaleDateString('pt-BR')}
let selectedPhoto='';
function selectedColor(){return document.querySelector('input[name="carColor"]:checked')?.value||'Prata'}
function setPreviewColor(){let hex=carColorHex(selectedColor());$('#previewCarPlaceholder').style.color=hex}
function updatePreview(){let make=$('#makeSelect').value,customMake=make==='__custom__',model=$('#modelSelect').value==='__custom__'?($('#customModelInput').value||'Novo modelo'):$('#modelSelect').value,year=$('#yearInput').value;$('#previewBrand').textContent=(customMake?($('#customMakeInput').value||'MONTADORA'):make).toUpperCase();$('#previewModel').textContent=model||'Modelo';$('#previewYear').textContent=year||'Ano';$('#previewCarLogo').innerHTML=customMake?'':logoMarkup(make,'preview-logo-inner');setPreviewColor()}
function populateModels(){let make=$('#makeSelect').value;let models=CATALOG[make]?.models||[];$('#modelSelect').innerHTML=models.map(m=>`<option value="${esc(m)}">${esc(m.trim())}</option>`).join('')+'<option value="__custom__">＋ Adicionar modelo...</option>';$('#customModelWrap').hidden=true;$('#customModelInput').required=false;updatePreview()}
function openVehicle(){let s=$('#makeSelect');s.innerHTML=Object.keys(CATALOG).map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join('')+'<option value="__custom__">＋ Outra montadora...</option>';s.value='Volkswagen';populateModels();$('#yearInput').value=new Date().getFullYear();$('#plateInput').value='';$('#kmInput').value='';$('#customModelInput').value='';$('#customMakeInput').value='';$('#customMakeWrap').hidden=true;$('#customModelWrap').hidden=true;$('#photoInput').value='';selectedPhoto='';$('#previewPhoto').hidden=true;$('#previewCarPlaceholder').hidden=false;document.querySelector('input[name="carColor"][value="Prata"]').checked=true;updatePreview();$('#vehicleDialog').showModal()}
$('#makeSelect').addEventListener('change',()=>{let custom=$('#makeSelect').value==='__custom__';$('#customMakeWrap').hidden=!custom;$('#customMakeInput').required=custom;populateModels();updatePreview()});
$('#modelSelect').addEventListener('change',()=>{let custom=$('#modelSelect').value==='__custom__';$('#customModelWrap').hidden=!custom;$('#customModelInput').required=custom;updatePreview()});
$('#customModelInput').addEventListener('input',updatePreview);$('#customMakeInput').addEventListener('input',updatePreview);$('#yearInput').addEventListener('input',updatePreview);
document.querySelectorAll('input[name="carColor"]').forEach(x=>x.addEventListener('change',()=>{setPreviewColor()}));
$('#addModelBtn').onclick=()=>{$('#modelSelect').value='__custom__';$('#customModelWrap').hidden=false;$('#customModelInput').required=true;$('#customModelInput').focus();updatePreview()};
$('#photoInput').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')){alert('Escolha uma imagem.');return}try{selectedPhoto=await compressImage(file);$('#previewPhoto').src=selectedPhoto;$('#previewPhoto').hidden=false;$('#previewCarPlaceholder').hidden=true}catch{alert('Não consegui abrir essa foto. Tente outra imagem.')}});
function compressImage(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>{const img=new Image();img.onerror=reject;img.onload=()=>{const scale=Math.min(1,1000/Math.max(img.width,img.height));const canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',.78))};img.src=reader.result};reader.readAsDataURL(file)})}
$('#newVehicleBtn').onclick=openVehicle;$('#emptyAddBtn').onclick=openVehicle;
$('#vehicleForm').addEventListener('submit',e=>{e.preventDefault();let make=$('#makeSelect').value==='__custom__'?$('#customMakeInput').value.trim():$('#makeSelect').value;let model=$('#modelSelect').value==='__custom__'?$('#customModelInput').value.trim():$('#modelSelect').value;if(!make||!model){alert('Informe a montadora e o modelo.');return}vehicles.push({id:crypto.randomUUID(),make,model,year:$('#yearInput').value,plate:$('#plateInput').value.toUpperCase(),km:$('#kmInput').value,color:selectedColor(),photo:selectedPhoto});$('#vehicleDialog').close();save()});
function setRecordTab(kind){activeRecordTab=kind;$$('.record-tab').forEach(b=>b.classList.toggle('active',b.dataset.recordTab===kind));$('#newMaintenanceBtn').textContent=kind==='maintenance'?'＋ Registrar manutenção':'＋ Adicionar aprimoramento';render()}
function openMaintenance(){if(!vehicles.length){alert('Cadastre um veículo primeiro.');return}$('#maintenanceVehicle').innerHTML=vehicles.map(v=>`<option value="${v.id}">${esc(v.make+' '+v.model+' '+v.year)}</option>`).join('');$('#dateInput').value=new Date().toISOString().slice(0,10);$('#serviceInput').value='';$('#costInput').value='';$('#maintenanceKm').value='';$('#notesInput').value='';const upgrade=activeRecordTab==='upgrade';$('#recordDialogTitle').textContent=upgrade?'Adicionar aprimoramento':'Registrar manutenção';$('#recordEyebrow').textContent=upgrade?'MELHORIAS DO VEÍCULO':'HISTÓRICO DO VEÍCULO';$('#serviceInput').placeholder=upgrade?'Ex.: Rodas esportivas, multimídia, pintura...':'Ex.: Troca de óleo, revisão...';$('#upgradeCategoryWrap').hidden=!upgrade;$('#maintenanceKmWrap').hidden=upgrade;$('#maintenanceDialog').showModal()}
$('#newMaintenanceBtn').onclick=openMaintenance;$$('.record-tab').forEach(b=>b.onclick=()=>setRecordTab(b.dataset.recordTab));$('#maintenanceForm').addEventListener('submit',e=>{e.preventDefault();const kind=activeRecordTab;maintenance.push({id:crypto.randomUUID(),kind,category:kind==='upgrade'?$('#upgradeCategory').value:'',vehicleId:$('#maintenanceVehicle').value,service:$('#serviceInput').value,date:$('#dateInput').value,cost:$('#costInput').value,km:kind==='maintenance'?$('#maintenanceKm').value:'',notes:$('#notesInput').value});$('#maintenanceDialog').close();save()});
$$('[data-close]').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).close());$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(x=>x.classList.toggle('active',x===b));$('#garagePanel').hidden=b.dataset.tab!=='garage';$('#maintenancePanel').hidden=b.dataset.tab!=='maintenance';if(b.dataset.tab==='maintenance')render()});
$('#vehicleGrid').addEventListener('click',e=>{let card=e.target.closest('.vehicle-card');if(!card)return;let v=vehicles.find(x=>x.id===card.dataset.id);if(!v)return;let count=maintenance.filter(m=>m.vehicleId===v.id).length;$('#detailContent').innerHTML=`<div class="dialog-head"><p class="eyebrow">DETALHES DO VEÍCULO</p><button class="close" id="detailClose">×</button></div>${v.photo?`<img class="detail-photo" src="${v.photo}" alt="Foto do veículo">`:''}<div class="detail-logo"><div><p>${esc(v.make.toUpperCase())}</p><h2>${esc(v.model)}</h2><p>${esc(v.year)} · ${esc(v.color||'Prata')}</p></div><div class="detail-watermark">${logoMarkup(v.make,'car-logo')}</div></div><div class="detail-row"><span>Placa</span><b>${esc(v.plate||'Não informada')}</b></div><div class="detail-row"><span>Quilometragem</span><b>${v.km?Number(v.km).toLocaleString('pt-BR')+' km':'Não informada'}</b></div><div class="detail-row"><span>Manutenções registradas</span><b>${count}</b></div><div class="detail-actions"><button class="primary" id="detailMaintenance">＋ Manutenção</button><button class="danger" id="deleteVehicle">Excluir veículo</button></div>`;$('#detailDialog').showModal();$('#detailClose').onclick=()=>$('#detailDialog').close();$('#detailMaintenance').onclick=()=>{$('#detailDialog').close();openMaintenance();$('#maintenanceVehicle').value=v.id};$('#deleteVehicle').onclick=()=>{if(confirm('Excluir este veículo e os registros de manutenção relacionados?')){vehicles=vehicles.filter(x=>x.id!==v.id);maintenance=maintenance.filter(x=>x.vehicleId!==v.id);$('#detailDialog').close();save()}}});
$('#exportBtn').onclick=()=>{let blob=new Blob([JSON.stringify({vehicles,maintenance,version:1},null,2)],{type:'application/json'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='backup-minha-garagem.json';a.click();URL.revokeObjectURL(a.href)};
$('#importFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let d=JSON.parse(await f.text());if(!Array.isArray(d.vehicles)||!Array.isArray(d.maintenance))throw Error();if(confirm('Importar backup? Isso substituirá os dados atuais.')){vehicles=d.vehicles;maintenance=d.maintenance;save()}}catch{alert('Não foi possível ler esse backup.')}e.target.value=''};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('#installBtn').hidden=false});$('#installBtn').onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('#installBtn').hidden=true};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.error));render();


// Boas-vindas: aparece na primeira visita e pode ser desativada pelo usuário.
const introScreen=$('#introScreen');
if(introScreen && localStorage.getItem('mg_intro_seen')==='1') introScreen.classList.add('is-hidden');
$('#enterGarageBtn')?.addEventListener('click',()=>{
  if($('#dontShowIntro')?.checked) localStorage.setItem('mg_intro_seen','1');
  introScreen?.classList.add('is-hidden');
});
