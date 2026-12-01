(() => {
  const num=(n,p=1)=>Number(n).toLocaleString('tr-TR',{minimumFractionDigits:0,maximumFractionDigits:p});
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  function schema(theme) {
    if(!own(window.toiji.info,theme))throw new RangeError('Bilinmeyen üretim ailesi.');
    return window.toiji.info[theme].inputs;
  }
  function normalizeInput(def,value) {
    if(def[2]==='select') {
      if((typeof value==='string'||typeof value==='number')&&def[3].some(v=>v[0]===String(value)))return String(value);
      throw new RangeError(def[1]+': seçenek geçersiz.');
    }
    if(typeof value!=='number'&&(typeof value!=='string'||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim())))throw new TypeError(def[1]+': sayı gerekli.');
    const n=Number(value),[lo,hi,step]=def.slice(3,6);
    if(!Number.isFinite(n)||n<lo-1e-8||n>hi+1e-8)throw new RangeError(def[1]+': değer aralık dışında.');
    const ticks=Math.round((n-lo)/step),snapped=Number((lo+ticks*step).toFixed(6));
    if(Math.abs(snapped-n)>1e-7)throw new RangeError(def[1]+': adım aralığı geçersiz.');
    return snapped;
  }
  function normalizeState(theme,input) {
    const defs=schema(theme);
    if(!input||typeof input!=='object'||Array.isArray(input))throw new TypeError('Girdi nesnesi gerekli.');
    const keys=new Set(defs.map(d=>d[0]));
    if(Object.keys(input).some(k=>!keys.has(k)))throw new RangeError('Bilinmeyen üretim girdisi.');
    return Object.fromEntries(defs.map(def=>[def[0],normalizeInput(def,own(input,def[0])?input[def[0]]:def[2]==='select'?def[4]:def[6])]));
  }
  function parseScenario(search,initialMode,defaults) {
    schema(initialMode);
    const issues=[],params=new URLSearchParams(search);
    const requested=params.get('a');
    const mode=requested&&own(window.toiji.info,requested)?requested:initialMode;
    const base=normalizeState(mode,defaults[mode]);
    const allowed=new Set(['a','alan',...schema(mode).map(def=>'p_'+def[0])]);
    if(search.length>2048)issues.push('Senaryo bağlantısı çok uzun.');
    if(requested&&!own(window.toiji.info,requested))issues.push('Üretim ailesi geçersiz.');
    for(const key of new Set(params.keys())) {
      if(params.getAll(key).length!==1)issues.push('Senaryoda yinelenen girdi var.');
      if(!allowed.has(key))issues.push('Senaryoda tanınmayan girdi var.');
    }
    if(issues.length)return {mode,state:base,issues:[...new Set(issues)]};
    const candidate={...base};
    try {
      for(const def of schema(mode))if(params.has('p_'+def[0]))candidate[def[0]]=normalizeInput(def,params.get('p_'+def[0]));
      return {mode,state:normalizeState(mode,candidate),issues};
    } catch(error) {return {mode,state:base,issues:[error.message]};}
  }
  function calculate(theme,s) {
    s=normalizeState(theme,s);
    if(theme==='pigment') {
      const size={a3:[.297,.420],b2:[.5,.707],panel:[.7,1]}[s.format];
      const net=size[0]*size[1]*s.copies,gross=net*(1+s.waste/100);
      return {value:num(gross,2)+' m²',note:num(net,2)+' m² net baskı alanı · '+s.layer+' katman · %'+s.waste+' fire',details:{netM2:net,grossM2:gross,layerPasses:s.layer*s.copies}};
    }
    if(theme==='vav') {
      const area=s.width/100*s.length, kg=area*s.weight/1000;
      return {value:num(kg,2)+' kg',note:num(area,2)+' m² kumaş · '+s.weight+' g/m² · '+s.length+' m top',details:{areaM2:area,massKg:kg}};
    }
    if(theme==='mert') {
      const dimensions={bench:[1.65,.84],cabin:[2.25,1.56],planter:[1.8,1.12]}[s.unit];
      const rows=Math.min(s.units,Number(s.rows)), columns=Math.ceil(s.units/rows);
      const length=columns*dimensions[0]+(columns-1)*.35, width=rows*dimensions[1]+s.walk;
      return {value:num(length*width,2)+' m²',note:s.units+' modül · '+num(length)+' × '+num(width)+' m taslak · '+num(s.walk)+' m geçiş',details:{lengthM:length,widthM:width,areaM2:length*width}};
    }
    const panelWidth=.90;
    const area=panelWidth*s.height*s.repeat*s.aperture/100;
    return {value:num(area,2)+' m²',note:s.repeat+' panel · %'+s.aperture+' açıklık · '+num(s.height)+' m yükseklik',details:{openAreaM2:area,panelWidthM:panelWidth}};
  }
  window.toijiMotor={calculate,num,normalizeInput,normalizeState,parseScenario};
})();
