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
const VEHICLE_ART={
 'Volkswagen|Gol':'volkswagen-gol-g4','Volkswagen|Fox':'volkswagen-gol-g4','Volkswagen|Polo':'volkswagen-polo','Volkswagen|Voyage':'volkswagen-voyage','Volkswagen|T-Cross':'volkswagen-t-cross',
 'Chevrolet|Onix':'chevrolet-onix','Chevrolet|Prisma':'chevrolet-cruze','Chevrolet|Cruze':'chevrolet-cruze','Chevrolet|Tracker':'chevrolet-tracker',
 'Fiat|Uno':'fiat-uno','Fiat|Argo':'fiat-argo','Fiat|Strada':'fiat-strada','Fiat|Toro':'fiat-toro',
 'Ford|Ka':'ford-ka','Ford|Ranger':'ford-ranger',
 'Toyota|Corolla':'toyota-corolla','Toyota|Hilux':'toyota-hilux',
 'Honda|Civic':'honda-civic','Honda|Fit':'honda-fit',
 'Hyundai|HB20':'hyundai-hb20','BMW|Série 3':'bmw-serie-3','BMW|320i':'bmw-serie-3','Mercedes-Benz|GLA':'mercedes-gla'
};
function vehicleArtMarkup(make,model){
  const key=Object.keys(VEHICLE_ART).find(k=>k.toLowerCase()===`${make}|${model}`.toLowerCase());
  if(!key)return '';
  return `<div class="car-placeholder-card car-art"><img class="car-illustration-img" src="./vehicles/${VEHICLE_ART[key]}.webp" alt="Ilustração de ${esc(make+' '+model)}" loading="lazy"></div>`;
}
function carPlaceholder(color,make='',model=''){
  const art=vehicleArtMarkup(make,model);if(art)return art;
  const paint=carColorHex(color);
  const key=String(model||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  let body='',glass='',details='',wheels=[88,278],category='hatch';
  if(make==='Volkswagen' && key.includes('gol')){
    // Proporções do Gol G4: teto alto e quase reto, coluna traseira vertical, balanços curtos.
    body='M27 113 L35 86 Q39 77 55 73 L101 67 L119 42 Q126 32 143 30 L224 30 Q242 31 253 48 L274 72 L314 82 Q331 87 336 108 L339 132 L22 132 Z';
    glass='M112 66 L131 39 Q136 35 146 35 H219 Q234 36 243 51 L257 68 Z';
    details='<path d="M143 35 L140 66 M207 36 L213 68 M264 74 L264 112 M110 70 L106 111" class="car-detail"/><path d="M27 113 L48 111 M309 111 L337 114" class="car-light"/><path d="M148 120 H251" class="car-trim"/>';
    wheels=[85,277];category='hatch';
  }else if(make==='Chevrolet' && key.includes('onix')){
    // Onix: capô baixo e comprido, para-brisa bem inclinado e traseira arredondada.
    body='M24 114 Q31 94 48 87 L92 79 L130 45 Q143 34 163 32 L222 35 Q244 38 259 58 L281 82 L319 91 Q335 96 339 114 L341 132 H20 Z';
    glass='M105 77 L139 48 Q149 39 166 38 L216 41 Q235 43 247 62 L260 79 Z';
    details='<path d="M160 39 L154 78 M216 42 L225 82 M270 84 L269 115 M99 82 L95 115" class="car-detail"/><path d="M25 111 L53 107 M312 108 L338 115" class="car-light"/><path d="M151 121 H252" class="car-trim"/>';
    wheels=[83,278];category='hatch';
  }else if(/s10|ranger|hilux|strada|montana|toro|frontier|l200|saveiro|courier/.test(key)){
    category='pickup';wheels=[91,278];
    body='M22 112 L35 91 H155 L179 62 H255 L278 87 L319 94 Q337 98 340 116 L342 132 H19 Z';
    glass='M187 86 L201 68 H248 L265 86 Z';
    details='<path d="M158 63 V111 M181 91 H268 M277 89 V113" class="car-detail"/><path d="M24 111 H48 M312 112 H339" class="car-light"/><path d="M30 94 H151" class="car-trim"/>';
  }else if(/t-cross|nivus|tiguan|tracker|creta|hr-v|cr-v|renegade|compass|duster|kicks|sw4|rav4|tiggo|eclipse|outlander|pajero|commander|wrangler|jimny|vitara|s-cross/.test(key)){
    category='suv';wheels=[88,278];
    body='M24 112 L36 80 Q42 69 62 67 H111 L137 39 Q145 30 163 29 H239 Q258 30 270 49 L291 77 L322 87 Q338 92 341 113 L343 132 H19 Z';
    glass='M120 65 L145 39 Q151 34 166 34 H235 Q250 35 261 53 L272 68 Z';
    details='<path d="M143 36 L140 67 M207 34 L213 68 M280 78 L280 113 M115 68 L111 112" class="car-detail"/><path d="M25 108 L49 105 M313 108 L339 114" class="car-light"/><path d="M38 82 H111" class="car-trim"/>';
  }else if(/corolla|civic|cruze|fusion|jetta|virtus|prisma|versa|sentra|flu ence|azera|classe|a[3456]|logan|siena|grand siena/.test(key)){
    category='sedan';wheels=[87,280];
    body='M23 113 L36 89 Q43 79 66 76 L122 68 L160 42 Q170 35 190 35 H246 Q264 36 276 54 L294 81 L323 90 Q338 95 341 114 L343 132 H19 Z';
    glass='M134 66 L166 44 Q173 40 190 40 H240 Q254 41 266 58 L276 72 Z';
    details='<path d="M163 42 L158 70 M218 40 L224 74 M283 82 L283 114 M122 70 L117 114" class="car-detail"/><path d="M24 110 L50 107 M314 108 L339 114" class="car-light"/><path d="M158 121 H264" class="car-trim"/>';
  }else{
    category='hatch';wheels=[87,278];
    body='M24 113 L36 83 Q42 72 63 69 L111 64 L140 38 Q149 30 166 30 H234 Q253 31 265 50 L285 77 L322 87 Q338 92 341 113 L343 132 H19 Z';
    glass='M122 63 L149 39 Q155 35 168 35 H229 Q244 36 255 53 L269 70 Z';
    details='<path d="M151 36 L146 66 M210 35 L217 71 M277 79 L277 114 M115 67 L111 114" class="car-detail"/><path d="M25 109 L50 106 M313 108 L339 114" class="car-light"/><path d="M153 121 H254" class="car-trim"/>';
  }
  const [wx1,wx2]=wheels;
  return `<div class="car-placeholder-card ${category}" style="--vehicle-color:${paint}">
  <svg viewBox="0 0 360 158" role="img" aria-label="Desenho vetorial de ${esc(make+' '+model)}" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="body-${category}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".42" stop-color="var(--vehicle-color)"/><stop offset="1" stop-color="#090f16" stop-opacity=".28"/></linearGradient></defs>
    <ellipse cx="180" cy="139" rx="151" ry="8" fill="#000" opacity=".24"/>
    <path d="${body}" fill="url(#body-${category})" stroke="#dce5eb" stroke-opacity=".45" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="${glass}" fill="#172b3a" stroke="#aebdc8" stroke-opacity=".68" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="${details.replaceAll('class="car-detail"','fill="none" stroke="#101820" stroke-opacity=".55" stroke-width="1.7"').replaceAll('class="car-light"','fill="none" stroke="#f2c36b" stroke-width="3.5" stroke-linecap="round"').replaceAll('class="car-trim"','fill="none" stroke="#e8edf0" stroke-opacity=".22" stroke-width="2"') }"/>
    <path d="M22 131 H340" stroke="#101820" stroke-width="2" opacity=".65"/>
    <g><circle cx="${wx1}" cy="129" r="24" fill="#0c1219" stroke="#8998a4" stroke-width="5"/><circle cx="${wx1}" cy="129" r="12" fill="#b8c3ca"/><circle cx="${wx1}" cy="129" r="5" fill="#596875"/></g>
    <g><circle cx="${wx2}" cy="129" r="24" fill="#0c1219" stroke="#8998a4" stroke-width="5"/><circle cx="${wx2}" cy="129" r="12" fill="#b8c3ca"/><circle cx="${wx2}" cy="129" r="5" fill="#596875"/></g>
  </svg></div>`;
}
function render(){
 $('#vehicleCount').textContent=vehicles.length;$('#maintenanceCount').textContent=maintenance.length;$('#totalSpent').textContent=money(maintenance.reduce((a,m)=>a+Number(m.cost||0),0));
 $('#maintenanceOnlyCount').textContent=maintenance.filter(m=>(m.kind||'maintenance')==='maintenance').length;$('#upgradeCount').textContent=maintenance.filter(m=>m.kind==='upgrade').length;$('#emptyGarage').hidden=vehicles.length>0;
 $('#vehicleGrid').innerHTML=vehicles.map(v=>`<article class="vehicle-card" data-id="${v.id}"><div class="car-top"><div class="car-brand">${esc(v.make)}</div>${logoMarkup(v.make,'car-logo')}</div><div class="car-model">${esc(v.model)}</div><div class="car-year">${esc(v.year)}</div>${v.photo?`<img class="car-photo" src="${v.photo}" alt="Foto do ${esc(v.make+' '+v.model)}">`:carPlaceholder(v.color,v.make,v.model)}<div class="car-meta"><span>${v.plate?esc(v.plate):'SEM PLACA'}</span><span>${v.km?Number(v.km).toLocaleString('pt-BR')+' KM':'KM NÃO INFORMADA'}</span></div></article>`).join('');
 const filteredRecords=maintenance.filter(m=>(m.kind||'maintenance')===activeRecordTab).slice().reverse();$('#emptyMaintenance').hidden=filteredRecords.length>0;$('#recordHint').textContent=activeRecordTab==='maintenance'?'Acompanhe o que precisa de revisão, troca ou reparo.':'Planeje melhorias de estética, peças, acessórios e conforto.';
 $('#maintenanceList').innerHTML=filteredRecords.map(m=>{let v=vehicles.find(x=>x.id===m.vehicleId);const meta=[v?esc(v.make+' '+v.model):'Veículo removido',dateBR(m.date),m.category?esc(m.category):'',m.km?Number(m.km).toLocaleString('pt-BR')+' km':''].filter(Boolean).join(' · ');return `<article class="maintenance-item"><div><b>${esc(m.service)}</b><small>${meta}</small></div><strong>${money(m.cost||0)}</strong></article>`}).join('');
 const open=pending.filter(x=>!x.done),done=pending.filter(x=>x.done);$('#pendingOpenCount').textContent=open.length;$('#pendingDoneCount').textContent=done.length;$('#pendingEstimate').textContent=money(open.reduce((a,x)=>a+Number(x.cost||0),0));
 const shown=pending.filter(x=>pendingFilter==='all'||(pendingFilter==='done'?x.done:!x.done)).slice().sort((a,b)=>{const rank={high:0,medium:1,low:2};return Number(a.done)-Number(b.done)||(rank[a.priority]??1)-(rank[b.priority]??1)});
 $('#emptyPending').hidden=shown.length>0;$('#pendingList').innerHTML=shown.map(x=>{const v=vehicles.find(z=>z.id===x.vehicleId);const priority={high:'Alta',medium:'Média',low:'Baixa'}[x.priority]||'Média';return `<article class="pending-item ${x.done?'is-done':''}"><div class="pending-item-main"><div class="pending-title-row"><b>${esc(x.title)}</b><span class="priority priority-${x.priority||'medium'}">${priority}</span></div><small>${esc(v?v.make+' '+v.model:'Veículo removido')} · ${esc(x.category||'Outros')}${x.due?' · Prazo: '+dateBR(x.due):''}</small>${x.notes?`<p>${esc(x.notes)}</p>`:''}<div class="pending-bottom">${x.cost?`<span>Estimativa: <b>${money(x.cost)}</b></span>`:'<span>Sem estimativa de custo</span>'}<span>${x.done?'Resolvida':'Em aberto'}</span></div></div><div class="pending-actions">${x.done?'':`<button class="secondary" data-pending-done="${x.id}">Concluir</button>`}<button class="icon-action" aria-label="Excluir pendência" data-pending-delete="${x.id}">×</button></div></article>`}).join('');
}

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
$$('[data-close]').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).close());$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(x=>x.classList.toggle('active',x===b));$('#garagePanel').hidden=b.dataset.tab!=='garage';$('#maintenancePanel').hidden=b.dataset.tab!=='maintenance';$('#pendingPanel').hidden=b.dataset.tab!=='pending';if(b.dataset.tab==='maintenance'||b.dataset.tab==='pending')render()});
$('#vehicleGrid').addEventListener('click',e=>{let card=e.target.closest('.vehicle-card');if(!card)return;let v=vehicles.find(x=>x.id===card.dataset.id);if(!v)return;let maintenanceCount=maintenance.filter(m=>m.vehicleId===v.id&&(m.kind||'maintenance')==='maintenance').length;let upgradeCount=maintenance.filter(m=>m.vehicleId===v.id&&m.kind==='upgrade').length;$('#detailContent').innerHTML=`<div class="dialog-head"><p class="eyebrow">DETALHES DO VEÍCULO</p><button class="close" id="detailClose">×</button></div>${v.photo?`<img class="detail-photo" src="${v.photo}" alt="Foto do veículo">`:''}<div class="detail-brand">${logoMarkup(v.make,'detail-brand-logo')}<h2>${esc(v.model)}</h2><p>${esc(v.year)} · ${esc(v.color||'Cor não informada')}</p></div><div class="detail-row"><span>Placa</span><b>${esc(v.plate||'Não informada')}</b></div><div class="detail-row"><span>Quilometragem</span><b>${v.km?Number(v.km).toLocaleString('pt-BR')+' km':'Não informada'}</b></div><div class="detail-row"><span>Manutenções registradas</span><b>${maintenanceCount}</b></div><div class="detail-row"><span>Aprimoramentos registrados</span><b>${upgradeCount}</b></div><div class="detail-actions detail-actions-records"><button class="primary" id="detailMaintenance">＋ Manutenção</button><button class="secondary" id="detailUpgrade">＋ Aprimoramento</button></div><button class="danger detail-delete" id="deleteVehicle">Excluir veículo</button>`;$('#detailDialog').showModal();$('#detailClose').onclick=()=>$('#detailDialog').close();$('#detailMaintenance').onclick=()=>{activeRecordTab='maintenance';setRecordTab('maintenance');$('#detailDialog').close();openMaintenance();$('#maintenanceVehicle').value=v.id};$('#detailUpgrade').onclick=()=>{activeRecordTab='upgrade';setRecordTab('upgrade');$('#detailDialog').close();openMaintenance();$('#maintenanceVehicle').value=v.id};$('#deleteVehicle').onclick=()=>{if(confirm('Excluir este veículo e os registros relacionados?')){vehicles=vehicles.filter(x=>x.id!==v.id);maintenance=maintenance.filter(x=>x.vehicleId!==v.id);$('#detailDialog').close();save()}}});
function openPending(){if(!vehicles.length){alert('Cadastre um veículo primeiro.');return}$('#pendingVehicle').innerHTML=vehicles.map(v=>`<option value="${v.id}">${esc(v.make+' '+v.model+' '+v.year)}</option>`).join('');$('#pendingTitle').value='';$('#pendingCategory').value='Mecânica';$('#pendingPriority').value='medium';$('#pendingDue').value='';$('#pendingCost').value='';$('#pendingNotes').value='';$('#pendingDialog').showModal()}
$('#newPendingBtn').onclick=openPending;$('#emptyPendingAdd').onclick=openPending;
$('#pendingForm').addEventListener('submit',e=>{e.preventDefault();pending.push({id:crypto.randomUUID(),vehicleId:$('#pendingVehicle').value,title:$('#pendingTitle').value.trim(),category:$('#pendingCategory').value,priority:$('#pendingPriority').value,due:$('#pendingDue').value,cost:$('#pendingCost').value,notes:$('#pendingNotes').value.trim(),createdAt:new Date().toISOString(),done:false});$('#pendingDialog').close();save()});
$$('.pending-filter').forEach(b=>b.onclick=()=>{pendingFilter=b.dataset.pendingFilter;$$('.pending-filter').forEach(x=>x.classList.toggle('active',x===b));render()});
$('#pendingList').addEventListener('click',e=>{const done=e.target.closest('[data-pending-done]'),del=e.target.closest('[data-pending-delete]');if(done){const item=pending.find(x=>x.id===done.dataset.pendingDone);if(item){item.done=true;item.resolvedAt=new Date().toISOString();save()}}if(del&&confirm('Excluir esta pendência?')){pending=pending.filter(x=>x.id!==del.dataset.pendingDelete);save()}});
$('#exportBtn').onclick=()=>{let blob=new Blob([JSON.stringify({vehicles,maintenance,pending,version:2},null,2)],{type:'application/json'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='backup-minha-garagem.json';a.click();URL.revokeObjectURL(a.href)};
$('#importFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let d=JSON.parse(await f.text());if(!Array.isArray(d.vehicles)||!Array.isArray(d.maintenance))throw Error();if(confirm('Importar backup? Isso substituirá os dados atuais.')){vehicles=d.vehicles;maintenance=d.maintenance;pending=Array.isArray(d.pending)?d.pending:[];save()}}catch{alert('Não foi possível ler esse backup.')}e.target.value=''};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('#installBtn').hidden=false});$('#installBtn').onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('#installBtn').hidden=true};

// Assistente de voz v22: reconhecimento local no navegador + interpretação por regras.
let voiceAction=null;
const voiceDialog=$('#voiceDialog');
function normalizeVoice(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()}
function moneyBR(n){return Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function matchVehicle(text){const t=normalizeVoice(text);return vehicles.find(v=>t.includes(normalizeVoice(v.model))||t.includes(normalizeVoice(v.make+' '+v.model)))|| (vehicles.length===1?vehicles[0]:null)}
function showVoiceResult(html,action=null){$('#voiceResult').innerHTML=html;$('#voiceResult').hidden=false;voiceAction=action;$('#confirmVoiceBtn').disabled=!action;}
function openVoiceAssistant(){ $('#voiceTranscript').value='';$('#voiceResult').hidden=true;$('#voiceStatus').textContent='Pronto para ouvir.';voiceAction=null;$('#confirmVoiceBtn').disabled=true;voiceDialog.showModal(); }
$('#voiceAssistantBtn')?.addEventListener('click',openVoiceAssistant);
$('#startVoiceBtn')?.addEventListener('click',()=>{
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){$('#voiceStatus').textContent='Este navegador não oferece reconhecimento de voz. Digite seu comando no campo abaixo.';$('#voiceTranscript').focus();return;}
 const rec=new SR();rec.lang='pt-BR';rec.interimResults=false;rec.maxAlternatives=1;
 $('#voiceStatus').textContent='Ouvindo...';$('#startVoiceBtn').disabled=true;
 rec.onresult=e=>{$('#voiceTranscript').value=e.results[0][0].transcript;$('#voiceStatus').textContent='Comando reconhecido. Revise o texto e toque em Interpretar comando.'};
 rec.onerror=e=>{$('#voiceStatus').textContent=e.error==='not-allowed'?'Permita o acesso ao microfone nas configurações do navegador.':'Não consegui reconhecer. Tente novamente ou digite o comando.'};
 rec.onend=()=>{$('#startVoiceBtn').disabled=false};rec.start();
});
function interpretVoiceCommand(){
 const raw=$('#voiceTranscript').value.trim(),t=normalizeVoice(raw);if(!t){showVoiceResult('Fale ou digite um comando primeiro.');return}
 const v=matchVehicle(raw);let m;
 if(/quanto gastei|gastos|despesas|total gasto/.test(t)){
   const list=v?maintenance.filter(x=>x.vehicleId===v.id):maintenance;const total=list.reduce((s,x)=>s+Number(x.cost||0),0);const label=v?`${v.make} ${v.model}`:'todos os veículos';showVoiceResult(`<b>Resumo de gastos</b><br>Veículo: ${esc(label)}<br>Registros com valor: ${list.filter(x=>Number(x.cost)>0).length}<br>Total registrado: <b>${moneyBR(total)}</b><br><small>Considera os valores salvos nos registros de manutenção e aprimoramentos.</small>`);return;
 }
 if(/pendencias|pendencia|o que falta|problemas/.test(t)){
   const list=pending.filter(x=>!x.done&&(!v||x.vehicleId===v.id));showVoiceResult(`<b>Pendências em aberto: ${list.length}</b>${list.length?'<ul>'+list.map(x=>`<li>${esc(x.title)}</li>`).join('')+'</ul>':'<br>Nenhuma pendência em aberto encontrada.'}`);return;
 }
 if(/ultima troca|ultima manutenc|quando fiz|historico/.test(t)){
   const list=maintenance.filter(x=>(x.kind||'maintenance')==='maintenance'&&(!v||x.vehicleId===v.id)).sort((x,y)=>(y.date||'').localeCompare(x.date||''));const last=list[0];showVoiceResult(last?`<b>Última manutenção registrada</b><br>${esc(last.service)}<br>Data: ${esc(last.date||'Não informada')}<br>Valor: ${moneyBR(last.cost)}${v?'':'<br><small>Todos os veículos.</small>'}`:'Não encontrei manutenções registradas.');return;
 }
 if(/quilometragem| km\b|atualize.*km/.test(t)){
   const num=raw.match(/([0-9][0-9. ]{2,})\s*(?:km|quilometros)?/i);if(!v){showVoiceResult(vehicles.length?'Não consegui identificar o veículo. Mencione o modelo.':'Cadastre um veículo antes de atualizar a quilometragem.');return}if(!num){showVoiceResult('Não identifiquei o número da quilometragem. Exemplo: “Meu Gol está com 130 mil km”.');return}let km=Number(num[1].replace(/[. ]/g,''));if(/mil/.test(t)&&km<1000)km*=1000;showVoiceResult(`<b>Atualizar quilometragem?</b><br>Veículo: ${esc(v.make+' '+v.model)}<br>Nova quilometragem: ${km.toLocaleString('pt-BR')} km`,{type:'km',vehicleId:v.id,km});return;
 }
 if(/adicion|crie|registr|anote/.test(t)&&/pendencia|problema/.test(t)){
   if(!v){showVoiceResult(vehicles.length?'Não consegui identificar o veículo. Mencione o modelo.':'Cadastre um veículo primeiro.');return}let title=raw.replace(/^(adicion(e|a)|crie|registr(e|a)|anot(e|a))\s+(uma?\s+)?(pendencia|problema)(\s+(de|na|no))?\s*/i,'').trim();if(!title)title='Pendência identificada por comando de voz';showVoiceResult(`<b>Criar pendência?</b><br>Veículo: ${esc(v.make+' '+v.model)}<br>Descrição: ${esc(title)}`,{type:'pending',vehicleId:v.id,title});return;
 }
 if(/troca de oleo|revisao|manutenc|registr(e|a).*servico/.test(t)){
   if(!v){showVoiceResult(vehicles.length?'Não consegui identificar o veículo. Mencione o modelo.':'Cadastre um veículo primeiro.');return}let service=raw.replace(/^(registr(e|a)|anot(e|a))\s+/i,'').trim();showVoiceResult(`<b>Registrar manutenção?</b><br>Veículo: ${esc(v.make+' '+v.model)}<br>Serviço: ${esc(service)}`,{type:'maintenance',vehicleId:v.id,service});return;
 }
 showVoiceResult('Ainda não reconheço esse tipo de comando. Posso consultar gastos, manutenções e pendências, ou atualizar quilometragem e criar registros de manutenção e pendências.');
}
$('#interpretVoiceBtn')?.addEventListener('click',interpretVoiceCommand);
$('#confirmVoiceBtn')?.addEventListener('click',()=>{
 if(!voiceAction)return;const act=voiceAction,v=vehicles.find(x=>x.id===act.vehicleId);if(!v)return;
 if(act.type==='km'){v.km=String(act.km)}
 if(act.type==='pending'){pending.push({id:crypto.randomUUID(),vehicleId:v.id,title:act.title,category:'Outros',priority:'medium',due:'',cost:'',notes:'Criada pelo assistente de voz.',createdAt:new Date().toISOString(),done:false})}
 if(act.type==='maintenance'){maintenance.push({id:crypto.randomUUID(),kind:'maintenance',vehicleId:v.id,service:act.service,date:new Date().toISOString().slice(0,10),cost:'',km:v.km||'',notes:'Registrada pelo assistente de voz.'})}
 save();showVoiceResult('<b>Registro salvo!</b><br>Os dados foram atualizados na sua garagem.');voiceAction=null;$('#confirmVoiceBtn').disabled=true;
});

if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.error));render();


// Boas-vindas: aparece na primeira visita e pode ser desativada pelo usuário.
const introScreen=$('#introScreen');
if(introScreen && localStorage.getItem('mg_intro_seen')==='1') introScreen.classList.add('is-hidden');
$('#enterGarageBtn')?.addEventListener('click',()=>{
  if($('#dontShowIntro')?.checked) localStorage.setItem('mg_intro_seen','1');
  introScreen?.classList.add('is-hidden');
});
