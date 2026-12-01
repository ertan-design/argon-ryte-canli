(() => {
  const $=id=>document.getElementById(id);
  const {domains, info, experiments}=window.toiji;
  const buttons=Array.from(document.querySelectorAll('[data-mode]'));
  const params=new URLSearchParams(location.search);
  const host=location.hostname.replace(/^www\./,'');
  const valid=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const selected=params.getAll('alan').length===1?params.get('alan'):null;
  const inDemo=location.pathname.includes('/toiji-toplanti/');
  const site=inDemo && valid(domains,selected)?selected:
    valid(domains,host)?host:valid(domains,document.body.dataset.domain)?document.body.dataset.domain:'';
  const config=site?domains[site]:null;
  const profile=(window.toijiProfiles||{})[site];
  const defaults=Object.fromEntries(Object.entries(info).map(([key,family])=>[key,Object.fromEntries(family.inputs.map(i=>[i[0],i[2]==='select'?i[4]:i[6]]))]));
  const presetFamily=profile?.family;
  if(presetFamily && valid(info,presetFamily)) {
    for(const def of info[presetFamily].inputs) {
      if(valid(profile.preset,def[0]))defaults[presetFamily][def[0]]=window.toijiMotor.normalizeInput(def,profile.preset[def[0]]);
    }
  }
  const initialMode=config?.[0]||document.body.dataset.brand||'vav';
  const initialDefaults=Object.fromEntries(Object.entries(defaults).map(([key,value])=>[key,{...value}]));
  const scenario=window.toijiMotor.parseScenario(location.search,initialMode,defaults);
  let mode=scenario.mode;
  defaults[mode]=scenario.state;
  if(scenario.issues.length){$('validation-status').hidden=false;$('validation-status').textContent=scenario.issues.join(' ')+' Alanın başlangıç değerleri gösteriliyor.';}
  let last=null, pending=0;
  const {calculate,num}=window.toijiMotor;
  const form=$('editors');
  function draw() {
    pending=0;
    const state=defaults[mode], loaded=window.toijiScene.paint($('scene'),mode,state);
    document.body.dataset.ready='1';
    document.body.dataset.canvas=loaded?'1':'0';
    last=calculate(mode,state);
    $('result').textContent=last.value;
    $('brief-result').textContent=last.value;
    if(!$('scenario-values').hidden) compare();
    $('result-detail').textContent=last.note;
  }
  function queue(){if(!pending) pending=requestAnimationFrame(draw);}
  function input(def) {
    const [id,label,control]=def, state=defaults[mode];
    const wrapper=document.createElement('label');wrapper.className='control';
    let node;
    if(control==='select') {
      const text=document.createElement('span');text.textContent=label;wrapper.append(text);
      node=document.createElement('select');
      for(const [value,title] of def[3]) {
        const option=document.createElement('option');option.value=value;option.textContent=title;node.append(option);
      }
    } else {
      node=document.createElement('input');node.type='range';
      [node.min,node.max,node.step]=def.slice(3,6);
      const row=document.createElement('span');row.className='row';
      const text=document.createElement('span');text.textContent=label;
      const number=document.createElement('output');
      const update=()=>{number.textContent=num(state[id])+' '+def[7];};
      update(); row.append(text,number);wrapper.append(row);
      node.addEventListener('input',()=>{state[id]=node.valueAsNumber;update();queue();});
    }
    node.id='f-'+id;node.value=state[id];wrapper.append(node);
    if(control==='select')node.addEventListener('change',()=>{state[id]=node.value;queue();});
    return wrapper;
  }
  function set(next,write){
    mode=next;const topic=info[mode], specific=config&&config[0]===mode?config:null;
    document.body.dataset.brand=mode;
    $('brand').textContent=topic.brand;
    $('scope').textContent=specific?specific[1]:topic.scope;
    const matching=profile&&profile.family===mode?profile:null;
    $('title').textContent=matching?.headline || (specific?specific[1]:topic.title);
    $('desc').textContent=matching?.description || (specific?topic.desc+' '+specific[2]:topic.desc);
    $('brief-label').textContent=matching?.label||topic.simulation;
    $('work-title').textContent=topic.simulation;
    $('work-note').textContent=topic.note;
    $('scene-label').textContent=topic.preview;
    $('footer-brand').textContent=topic.brand+' · ToiJi';
    $('legacy-lab').href=experiments[mode];
    document.title=topic.brand+' · '+(specific?specific[1]:topic.scope);
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
    form.replaceChildren(...topic.inputs.map(input));
    $('examples').replaceChildren(...topic.info.map(([name,desc])=>{
      const card=document.createElement('article');card.className='example';
      const h=document.createElement('h3');h.textContent=name;
      const p=document.createElement('p');p.textContent=desc;
      card.append(h,p);return card;
    }));
    const brief=$('site-brief');
    brief.textContent=profile&&profile.family===mode?profile.purpose+' · '+profile.prompt:topic.note;
    if(write && location.protocol!=='file:'){
      const url=scenarioUrl();history.replaceState(null,'',url);
    }
    queue();
  }
  const comparison={
    pigment:{input:'copies',metric:'grossM2',unit:'m²',label:'Tiraj',step:40},
    vav:{input:'length',metric:'massKg',unit:'kg',label:'Top boyu',step:10},
    mert:{input:'units',metric:'areaM2',unit:'m²',label:'Modül adedi',step:2},
    zehra:{input:'aperture',metric:'openAreaM2',unit:'m²',label:'Panel açıklığı',step:10}
  };
  function compare(){
    const cfg=comparison[mode],a=defaults[mode],def=info[mode].inputs.find(x=>x[0]===cfg.input);
    const n=a[cfg.input],candidate=n+cfg.step<=def[4]?n+cfg.step:n-cfg.step;
    const b={...a,[cfg.input]:candidate};
    const first=calculate(mode,a),second=calculate(mode,b);
    const delta=second.details[cfg.metric]-first.details[cfg.metric];
    $('scenario-values').hidden=false;
    $('case-current').textContent=first.value;
    $('case-next').textContent=second.value;
    $('case-delta').textContent=(delta>0?'+':'')+num(delta,2)+' '+cfg.unit;
    $('compare-note').textContent=cfg.label+' '+num(n)+' → '+num(candidate)+'. Diğer girdiler aynı.';
  }
  $('compare-scenario').addEventListener('click',compare);
  function scenarioUrl(){
    const url=new URL(location.href);
    url.search='';
    url.hash='';
    url.searchParams.set('a',mode);
    if(site&&inDemo)url.searchParams.set('alan',site);
    for(const [key,n] of Object.entries(defaults[mode]))url.searchParams.set('p_'+key,String(n));
    return url.href;
  }
  $('share-scenario').addEventListener('click',async()=>{
    const field=$('share-url');field.value=scenarioUrl();
    try{await navigator.clipboard.writeText(field.value);$('share-status').textContent='Senaryo bağlantısı kopyalandı.';}
    catch{field.hidden=false;field.focus();field.select();$('share-status').textContent='Seçili senaryo bağlantısını kopyala.';}
  });
  for(const button of buttons)button.addEventListener('click',()=>set(button.dataset.mode,true));
  $('reset-scenario').addEventListener('click',()=>{
    defaults[mode]={...initialDefaults[mode]};
    $('validation-status').hidden=true;
    $('share-status').textContent='Başlangıç değerlerine dönüldü.';
    set(mode,true);
  });
  $('download').addEventListener('click',()=>{
    if(!last)return;
    const payload={version:2,site,mode,sample:true,scenario:scenarioUrl(),inputs:defaults[mode],calculation:calculate(mode,defaults[mode]).details};
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
    const anchor=document.createElement('a');anchor.href=url;anchor.download='toiji-'+mode+'-taslak.json';anchor.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  new ResizeObserver(queue).observe($('scene'));
  set(mode,false);
})();
