(() => {
  const palettes={pigment:['#33222a','#714644','#e6ae89'],vav:['#19332c','#3b6853','#d3c597'],mert:['#102b35','#3d6777','#ccba8e'],zehra:['#392840','#775775','#e8b9af']};
  function paint(canvas,theme,state) {
    const b=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
    const w=Math.max(1,Math.round(b.width*dpr)),h=Math.max(1,Math.round(b.height*dpr));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const c=canvas.getContext('2d'); if(!c)return false;
    c.setTransform(w/840,0,0,h/560,0,0);
    const [dark,mid,light]=palettes[theme];
    const bg=c.createLinearGradient(35,20,780,590);
    bg.addColorStop(0,dark);bg.addColorStop(.61,mid);bg.addColorStop(1,dark);
    c.fillStyle=bg;c.fillRect(0,0,840,560);
    const glow=c.createRadialGradient(380,195,22,388,224,470);
    glow.addColorStop(0,'#ffffff2d');glow.addColorStop(1,'#00000019');
    c.fillStyle=glow;c.fillRect(0,0,840,560);
    function poly(vertices,color,border){
      c.beginPath(); for(const [k,point] of vertices.entries()) (k?c.lineTo:c.moveTo).apply(c,point);
      c.closePath();c.fillStyle=color;c.fill();
      if(border){c.strokeStyle=border;c.lineWidth=1.2;c.stroke();}
    }
    function line(a,b,col,weight=1){
      c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=col;c.lineWidth=weight;c.stroke();
    }
    function rectangle(x,y,w,h,r,fill) {
      c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    }
    for(let j=0;j<29;j++)for(let k=0;k<48;k++){
      const alpha=.018+.035*Math.abs(Math.sin(j*78.72+k*13.81));
      c.fillStyle='rgba(245,239,220,'+alpha+')';
      c.fillRect(k*18+Math.sin(j*k)*4,j*20+Math.cos(k*j)*4,1.4,1.4);
    }
    if(theme==='pigment'){
      const palette=['#c7506b','#f1b24a','#599cc1','#293342'];
      const shape=state.format==='a3'?278:state.format==='panel'?361:332;
      for(let i=0;i<6;i++){
        c.save();c.translate(370+i*12,266-i*9);c.rotate(-.17+i*.035);
        c.shadowColor='#110b166d';c.shadowBlur=24;c.shadowOffsetY=15;
        rectangle(-shape/2,-123,shape,249,5,i===5?'#f2debd':palette[(i+2)%4]);
        c.shadowColor='transparent';
        if(i===5){
          for(let y=-100;y<100;y+=6)line([-shape/2+13,y],[shape/2-13,y],'#3020290a');
          c.globalCompositeOperation='multiply';
          for(let j=0;j<state.layer;j++){
            c.fillStyle=palette[j];c.beginPath();c.ellipse(-68+j*43,-12+(j%2?34:0),74,47,j*.23,0,Math.PI*2);c.fill();
          }
          c.globalCompositeOperation='source-over';
          for(const x of [-shape/2+18,shape/2-18]){
            line([x-6,-95],[x+6,-95],'#7d6958',1.5);line([x,-101],[x,-89],'#7d6958',1.5);
          }
          for(let j=0;j<state.layer;j++)rectangle(-shape/2+19+j*31,80,25,10,2,palette[j]);
        }
        c.restore();
      }
      const n=Math.max(2,Math.min(9,Math.round(state.copies/180)));
      c.save();c.translate(648,185);c.rotate(.14);
      for(let i=0;i<n;i++)rectangle(-11-i*5,i*19,85+(i%3)*9,13,2,palette[i%state.layer]);
      c.restore();
    }else if(theme==='vav'){
      const fabric=state.fabric, step=state.weight>370?5:state.weight>200?7:10;
      function textile(i, tone) {
        const off=i*40;
        c.save();
        c.translate(82+off,109+off*.9);
        c.rotate(-.19+i*.11);
        c.beginPath();c.moveTo(0,44);c.bezierCurveTo(90,-38,196,78,295,31);c.bezierCurveTo(380,-5,464,47,529,100);
        c.lineTo(501,288);c.bezierCurveTo(438,248,349,196,259,243);c.bezierCurveTo(156,298,68,183,0,255);c.closePath();
        c.shadowColor='#0c1716a3';c.shadowBlur=30;c.shadowOffsetY=15;c.fillStyle=tone;c.fill();
        c.shadowColor='transparent';c.clip();
        const shade=c.createLinearGradient(0,0,529,240);
        shade.addColorStop(0,'#faf1c85a');shade.addColorStop(.39,'#0f31275c');shade.addColorStop(.65,'#fff6d34b');shade.addColorStop(1,'#183f28ab');
        c.fillStyle=shade;c.fillRect(0,-10,530,310);
        for(let y=0;y<=297;y+=step){
          c.beginPath();c.moveTo(-6,y);c.bezierCurveTo(86,y-62,181,y+51,289,y+5);
          c.bezierCurveTo(375,y-29,450,y+21,533,y+67);
          c.strokeStyle=y%(step*3)===0?'#fff7da63':'#f4e1b832';c.lineWidth=fabric==='kanvas'?2.1:1.13;c.stroke();
        }
        for(let x=-40;x<540;x+=step){
          line([x,0],[x+(fabric==='dim'?67:12),310],'#21362442',fabric==='kanvas'?2.1:1);
        }
        c.restore();
      }
      textile(0,'#beaa82');textile(1,'#abb488');textile(2,'#57745e');
      for(let i=0;i<36;i++)line([174+i*10,438+Math.sin(i*.16)*12],[179+i*10,448+Math.sin(i*.16)*12],'#d6d3ae79',1.5);
    }else{
      const perspective=(x,z,y=0)=>[421+(x-z)*30,323+(x+z)*15-y*47];
      function face(corners,fill,border){poly(corners.map(v=>perspective(...v)),fill,border);}
      function cube(x,z,y,a,b,H,colors){
        const p=[x,z,y],q=[x+a,z,y],r=[x+a,z+b,y],s=[x,z+b,y];
        const P=[x,z,y+H],Q=[x+a,z,y+H],R=[x+a,z+b,y+H],S=[x,z+b,y+H];
        face([s,r,R,S],colors[1]);face([q,r,R,Q],colors[2]);face([P,Q,R,S],colors[0],'#dbf6f43a');
      }
      face([[-7,-5,0],[6,-5,0],[6,6,0],[-7,6,0]],theme==='mert'?'#749ea381':'#a089ab9d','#d6e8e87e');
      for(let i=-7;i<=6;i++){
        line(perspective(i,-5),perspective(i,6),'#e7ebe53f',1);
        if(i>=-5)line(perspective(-7,i),perspective(6,i),'#e7ebe53f',1);
      }
      if(theme==='mert'){
        const chassis=['#bdd0c7','#50777b','#2f5663'],bronze=['#e2bd83','#b58a5c','#926343']; 
        const footprint=state.unit==='cabin'?2.26:state.unit==='planter'?1.78:1.63;
        const rows=Number(state.rows), items=[];
        for(let i=0;i<state.units;i++){
          const row=i%rows, id=Math.floor(i/rows);
          items.push({x:-5.8+id*2.4,z:-2.4+row*(state.walk+.8)});
        }
        face([[-6.6,.15,0],[5.8,.15,0],[5.8,1.15,0],[-6.6,1.15,0]],'#a7daca87');
        for(let i=-6;i<6;i++)line(perspective(i,.65,.01),perspective(i+.38,.65,.01),'#d9f2dbb2',2);
        for(const o of items.sort((a,b)=>a.x+a.z-b.x-b.z)){
          const {x,z}=o;face([[x+.2,z+.27,.01],[x+footprint+.68,z+.27,.01],[x+footprint+.67,z+1.38,.01],[x+.2,z+1.38,.01]],'#152e3d64');
          if(state.unit==='cabin'){
            cube(x,z,.05,2.22,1.54,2.1,chassis);
            cube(x+.37,z+1.54,.18,1.45,.031,1.25,['#a1c4c3','#264552','#3f6580']);
            cube(x-.18,z-.14,2.14,2.57,1.82,.14,['#5e81a3','#314f6b','#36536d']);
            for(let k=1;k<=5;k++)line(perspective(x-.15+k*.41,z-.12,2.29),perspective(x-.15+k*.41,z+1.65,2.29),'#aac1cf77');
          }else{
            cube(x,z,.04,.29,.82,.42,chassis);cube(x+footprint-.27,z,.04,.29,.82,.42,chassis);
            for(let k=0;k<4;k++)cube(x,z+k*.225,.47,footprint,.16,.105,bronze);
            if(state.unit==='planter'){
              cube(x+footprint*.56,z+.53,.59,.84,.62,.47,chassis);
              for(let k=0;k<4;k++)cube(x+footprint*.58+k*.14,z+.68,1,.13,.14,.4+.13*(k%2),['#c3d69a','#75976d','#638061']);
            } else cube(x,z+.66,.60,footprint,.14,.32,bronze);
          }
        }
        cube(4.3,-3.3,.02,.12,.14,2.15,chassis);cube(4.32,-3.7,1.31,.14,1.06,.54,['#e7ddbb','#ba946a','#8e725a']);
      }else{
        const color=state.surface==='night'?['#77658e','#423b63','#55496e']:state.surface==='linen'?['#eadac2','#b7a78c','#948679']:['#edae99','#b27670','#99666e'];
        const n=state.repeat,h=state.height,bar=.39-state.aperture*.0031;
        const panels=[];
        for(let k=0;k<n;k++){
          const a=k/(n-1);
          panels.push({x:-5+8*a,z:-2.8+4.9*a+Math.sin(a*Math.PI*2)*.25});
        }
        for(const p of panels){
          face([[p.x,p.z,.01],[p.x+1.83,p.z+.3,.01],[p.x+1.83,p.z+1.34,.01],[p.x,p.z+.81,.01]],'#291e4149');
          cube(p.x,p.z,0,.72,.69,.15,color);
          cube(p.x,p.z,.13,bar,.52,h,color);cube(p.x+.67-bar,p.z,.13,bar,.52,h,color);
          cube(p.x,p.z,h,.67,.52,.14,color);cube(p.x,p.z,.21,.67,.52,.13,color);
        }
      }
    }
    c.font='600 16px system-ui';c.letterSpacing='2px';
    c.fillStyle='#f5efe1ab';
    c.fillText(theme==='mert'?'ÖRNEK SAHA DİZİLİMİ':theme==='vav'?'KUMAŞ ÖRNEĞİ':theme==='pigment'?'BASKI NUMUNESİ':'PANEL PROTOTİPİ',35,515);
    line([35,530],[805,530],light+'50');
    return true;
  }
  window.toijiScene={paint};
})();