// BETH v48. Flat-shaded castings, looms and machinery. Metres, Y up.
// Geometry is grouped by location or moving part. Baked vertex light avoids per-prop lights.
(function () {
 const tau=2*Math.PI, sides=[-1,1], F=-55.6;
 const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,k)=>a.map(v=>v*k);
 const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d], norm=a=>mul(a,1/(Math.hypot(...a)||1));
 // One profile for the apertures, metalwork, phosphor and reflection.
 // Coordinates in metres on the chapel front. Use the same strokes for the
 // luminous inlays, the cast dial and the small raster images on the tubes.
 const pi=Math.PI;
 const line=(x,y,Y)=>({x,y,Y});
 const curve=(x,y,r,a=0,b=2*pi)=>({x,y,r,a,b});
 const dot=(y,r=.68)=>({x:0,y,r,solid:true});
 const arch=(y,r,end)=>[curve(0,y,r,0,pi),line(-r,y,end),line(r,y,end)];
 const symbols={
  vault:[...arch(15.75,3.89,10.6),...arch(15.75,2.47,9.05),...arch(15.75,1.05,7.5)],
  signal:[curve(0,14,4.35,-1.25,pi+1.25),dot(14,.92),line(0,11.87,7.4)],
  choir:[...arch(15.5,4.3,11.4),...arch(15.5,2.7,9.5),dot(15.5),line(0,13.4,7.4)],
  well:[curve(0,15.55,4.3,-.907,pi+.907),curve(0,15.55,2.77,-1.155,pi+1.155),
        line(-1.12,13.05,7.45),line(1.12,13.05,7.45),dot(15.55,.58)],
  offering:[curve(0,14.5,4.1,pi,2*pi),curve(0,14.5,2.55,pi,2*pi),
            line(-4.1,14.5,18.6),line(4.1,14.5,18.6),line(-2.55,14.5,16.95),
            line(2.55,14.5,16.95),dot(17.4,.95),line(0,10.4,7.3)]
 };
 // Nine-pixel lettering for the terminal badge and 32 × 24 receivers.
 // Leave a full dark pixel between adjacent uprights at this size.
 const tiny={
  vault:["...#####...","..#.....#..",".#.#####.#.","#.#.....#.#","#.#.###.#.#","#.#.#.#.#.#","#.#.#.#.#.#","..#.#.#.#..","....#.#...."],
  signal:["...###...","..#...#..",".#.....#.",".#..#..#.",".#.....#.","..#.#.#..","....#....","....#....","....#...."],
  choir:["...###...","..#...#..",".#.###.#.","#.#...#.#","#.#.#.#.#","#.#...#.#","..#.#.#..","....#....","....#...."],
  well:["...###...","..#...#..",".#.###.#.","#.#...#.#","#.#.#.#.#",".#.#.#.#.","..##.##..","...#.#...","...#.#..."],
  offering:["....#....","#.......#","#.#...#.#","#.#...#.#","#..###..#",".#.....#.","..#####..","....#....","....#...."]
 };
 const profiles=['slits','blades','cross','diamonds'];
 const defaultStyle=profiles[0];
 const styles=[...profiles,...Object.keys(symbols)];
 const stroke=style=>style==='vault'||style==='signal' ? .39 : .44;
 function emblem(style,quad){
  const w=stroke(style)/2;
  for(const {x,y,Y,r,a,b,solid} of symbols[style]){
   if(!r){quad([x-w,y],[x+w,y],[x+w,Y],[x-w,Y]);continue;}
   const at=(angle,R)=>[x+Math.cos(angle)*R,y+Math.sin(angle)*R];
   if(solid){
    for(let i=0;i<12;i++){
     const u=pi*i/12,v=pi*(i+1)/12;
     quad(at(u,r),at(v,r),at(-v,r),at(-u,r));
    }
   }else{
    const n=Math.ceil((b-a)*9);
    for(let i=0;i<n;i++){
     const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;
     quad(at(u,r-w),at(u,r+w),at(v,r+w),at(v,r-w));
    }
   }
  }
 }
 const taper=style=>style==='diamonds' ? .5:3.85/13.08;
 const halfWidth=style=>style==='slits' ? .24 : style==='diamonds' ? .48 : .37;
 function bands(style, low, high, radius, emit){
  if(style==='slits')return emit(low,high,radius,radius);
  const end=(high-low)*taper(style);
  emit(low,low+end,0,radius);
  if(style!=='diamonds')emit(low+end,high-end,radius,radius);
  emit(high-end,high,radius,0);
 }
 function forge(emit, separateSeven=false, pierFoot=null) {
  let seed=202643;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  let sheet=false,positions=[],indices=[],colors=[],uvs=[],normals=[];
  function finish(name,room,origin=[0,0,0],stone=false) {
   if(stone && (room===0 || name==='Choir • corbels')){
    for(let i=0;i<colors.length;i+=4){
     const z=positions[i/4*3+2],y=positions[i/4*3+1];
     let light=room===0?1.32:2.44;
     if(name.startsWith('North') && Math.abs(z-depth(y))<.01 && y>=5.56)
       light*=.87+.13*(y-5.56)/16;
     for(let c=0;c<3;c++)colors[i+c]=Math.min(1,colors[i+c]*light);
    }
    for(let i=0;i<positions.length;i+=3){
     let [x,y,z]=positions.slice(i,i+3), j=i/3*2;
     if(Math.abs(normals[i+1])>.8){uvs[j]=x/6;uvs[j+1]=z/6;}
     else{
      const pitch=room===2?4:name.startsWith('Vestibule')?2.78:6;
      uvs[j]=(Math.abs(normals[i])>.7?z:x)/pitch;
      uvs[j+1]=y/pitch;
      // Three full formwork repeats between the porch and the coping.
      if(name.startsWith('North') && y<=21.65)
       uvs[j+1]=y<=5.56?y/5.56:1+3*(y-5.56)/(21.65-5.56);
     }
    }
   }
   const obj=emit(name,room,origin,stone,{positions,indices,colors,uvs,normals});
   positions=[]; indices=[]; colors=[]; uvs=[]; normals=[]; return obj;
  }
  // Grey values are specified in display space. Shade the bevels as separate facets.
  function q(a,b,c,d,L) {
   const n=norm(cross(sub(b,a),sub(d,a))), i=positions.length/3;
   const rgb=Array.isArray(L)?L:[L*.84,L*.93,L*1.065], u=Math.hypot(...sub(a,b))/3.6,v=Math.hypot(...sub(a,d))/3.6;
   for(const p of [a,b,c,d]) { positions.push(...p); normals.push(...n); colors.push(...rgb.map(x=>x/255),1); }
   indices.push(i,i+1,i+2,i,i+2,i+3);if(sheet)for(let j=0;j<4;j++)uvs.push(.99,.016);else uvs.push(0,0,u,0,u,v,0,v);
  }
  function box(x,y,z,w,h,d,l,lean=0,rot=0) {
   const p=(a,b,c)=>[x+a*w*Math.cos(rot)-b*h*Math.sin(rot)+b*lean,y+b*h*Math.cos(rot)+a*w*Math.sin(rot),z+c*d];
   const ring=k=>[p(-.5,-.5,k),p(.5,-.5,k),p(.5,.5,k),p(-.5,.5,k)];
   const a=ring(-.5),b=ring(.5), tint=k=>Array.isArray(l)?mul(l,k):l*k;
   q(...a,l);q(...b,l);
   for(let i=0;i<4;i++){const j=(i+1)%4;q(a[i],a[j],b[j],b[i],tint([.34,.63,1.32,.48][i]));}
  }
  function tube(path,r,l=35,n=4) {
   let prev,U;
   path.forEach((p,i)=>{
    const t=norm(sub(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]));
    const V=norm(cross(t,U|| (Math.abs(t[0])>.9?[0,1,0]:[1,0,0]))); U=norm(cross(V,t));
    const ring=Array.from({length:n},(_,j)=>add(p,add(mul(U,r*Math.cos(j*tau/n)),mul(V,r*Math.sin(j*tau/n)))));
    if(prev)for(let j=0;j<n;j++){
     const k=(j+1)%n;
     q(prev[j],prev[k],ring[k],ring[j],l*(.41+.93*Math.max(0,Math.cos(j*tau/n+.35))));
     if(sheet&&r>=.031){
      const v=1-(208.5+(l===182?15:l===170?30:0))/256;
      const a=(.5+255*(i-1)/(path.length-1))/512,b=(.5+255*i/(path.length-1))/512;
      uvs.splice(-8,8,a,v,a,v-.052,b,v-.052,b,v);
     }
    }
    prev=ring;
   });
  }
  function wire(path,r,l,steps=3){
   const pts=[];
   for(let k=0;k<path.length-1;k++){
    const a=path[Math.max(0,k-1)],b=path[k],c=path[k+1],d=path[Math.min(path.length-1,k+2)];
    for(let j=0;j<steps;j++){let t=j/steps;pts.push(b.map((v,i)=>v+.5*t*(c[i]-a[i]+t*(2*a[i]-5*v+4*c[i]-d[i]+t*(3*(v-c[i])+d[i]-a[i])))));}
   }
   tube([...pts,path[path.length-1]],r,l);
  }
  // Pairs of planes meeting at a narrow arris. Side faces stay in shadow.
  // Each bank is cast into a structural pier, never over a window.
  function flute(x,z,y0,y1,n,pitch,depth,L,side=0){
   const pt=(u,h,d)=>side?[x+side*d,h,z+u]:[x+u,h,z-d];
   for(let i=0;i<n;i++){
    const a=(i-n/2)*pitch;
    const lip=(u,d,v,e,k)=>face(pt(a+u*pitch,y0,d),pt(a+v*pitch,y0,e),
      pt(a+v*pitch,y1,e),pt(a+u*pitch,y1,d),L*k,.52);
    lip(0,0,.2,depth,.74);lip(.2,depth,.56,depth,1.12);
    lip(.56,depth,.8,0,.26);lip(.8,0,1,0,.38);
    q(pt(a,y1,0),pt(a+.2*pitch,y1,depth),pt(a+.56*pitch,y1,depth),pt(a+.8*pitch,y1,0),202);
   }
  }
  // North court. Symmetric portal, asymmetric silhouette. One structural bay is 6 m.
  // Exposed formwork uses a continuous world projection so adjacent pours line up.
  const cast=(x0,x1,y0,y1,z0,z1,L)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,L);
  function face(a,b,c,d,l,shade=1){
   q(a,b,c,d,l);
   for(let i=colors.length-16;i<colors.length-8;i++)if(i%4!==3)colors[i]*=shade;
  }
  // A solid section extruded across the street. Front and rear are real sloping planes.
  function section(x0,x1,profile,L){
   const v=(x,i)=>[x,profile[i][0],profile[i][1]];
   for(let i=0;i<4;i++){let j=(i+1)%4;face(v(x0,i),v(x1,i),v(x1,j),v(x0,j),L[i],1);}
   for(const x of [x0,x1])q(v(x,0),v(x,1),v(x,2),v(x,3),L[0]*(x===x0?.61:.39));
  }
  // The cut is open all the way back to the glass. A projecting sill shadows the entrance.
  const depth=y=>3.65+(y-5.56)*.158;
  function lintel(x0,x1,y0,y1,l){
   section(x0,x1,[[y0,depth(y0)],[y1,depth(y1)],[y1,10],[y0,10]],[l,186,69,23]);
  }
  for(const s of sides){
   const X=(a,b)=>s<0?[-b,-a]:[a,b];
   // A deep porch resting on two walls. No adhered columns.
   cast(...X(3,12),0,5.56,7.75,10,56);
   cast(...X(1.22,3),0,5.56,6.85,10,78);
   cast(...X(2.96,4.08),0,5.56,3.65,8.03,112);
   cast(...X(10.76,12),0,5.56,3.65,8.03,108);
   cast(...X(4.08,10.76),0,.42,4.1,7.84,101);
   cast(...X(4.08,10.76),.42,.50,4.09,7.83,209);
  }
  // Trapezoidal sections with real returns down both edges of the slot.
  function prism(a,b,c,d,y,Y,front,back,L){
   const p=[ [a,y,front(y)],[b,y,front(y)],[d,Y,front(Y)],[c,Y,front(Y)] ];
   const t=p.map(([x,h])=>[x,h,back]);
   q(...p,L);q(...t,L*.5);
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    if(p[i][0]!==p[j][0]||p[i][1]!==p[j][1])q(p[i],p[j],t[j],t[i],L*.54);
   }
  }
  lintel(-12,12,5.56,7.32,137);
  lintel(-12,12,20.4,21.65,137);
  cast(-12,12,21.65,21.74,6.12,10,222);
  // Depth behind the aperture, including side returns.
  cast(-2.65,2.65,7.2,20.55,6.66,6.9,17);
  // Two bays on each side. The recessed wall sits well behind the
  // bearing line, with a narrow band of shadow below the parapet.
  for(const s of sides){
   const X=(l,r)=>s<0?[-r,-l]:[l,r];
   const beam=(y,Y,z,Z,L)=>cast(...X(12,23.2),y,Y,z,Z,L);
   beam(0,4.65,9.1,12,44);
   beam(4.65,5.32,5.36,12,108);
   beam(5.32,6.22,7.55,12,23);
   // Set the joints over the bearing centres. The underside steps back
   // to expose the dark line between the edge beam and the floor.
   beam(6.22,6.46,5.22,12,58);
   beam(6.46,7.96,5.18,12,49);
   for(const [a,b] of [[12,13],[13.06,17.47],[17.53,21.97],[22.03,23.2]])
    cast(...X(a,b),6.46,7.96,4.88,5.24,143);
   beam(7.96,8.06,4.84,12,216);
   for(const u of [13,17.5,22]){
    // A split pier flares into a head under the projecting floor.
    cast(...X(u-.77,u+.77),0,3.48,6.54,9.27,73);
    for(const offset of [-.77,.14]){
     const span=X(u+offset,u+offset+.63);
     section(...span,[[0,5.94],[3.48,6.34],[3.48,6.65],[0,6.65]],[118,80,28,26]);
    }
    section(...X(u-.92,u+.92),[[3.48,6.28],[4.65,5.53],[4.65,9.24],[3.48,9.24]],[137,92,45,31]);
    cast(...X(u-.54,u+.54),5.32,6.22,6.23,7.7,69);
   }
   // Deep board-formed reveals between the piers.
   for(const u of [15.25,19.75])flute(s*u,9.07,.03,4.64,6,.42,.36,64);
  }
  // Sheltered returns. The main sloping plane stays unbroken.
  for(const side of sides){
   flute(side*3.52,3.64,.01,5.55,3,.34,.22,125);
   flute(side*8.1,7.72,.5,5.54,9,.51,.64,69);
  }
  finish('North • sanctuary',0,[0,0,0],true);
  const variants=typeof window==='undefined'?[defaultStyle]:profiles;
  for(const style of variants){
   if(style==='cross'){
    for(const s of sides){
     const X=(a,b)=>s<0?[-b,-a]:[a,b];
     lintel(...X(.24,12),10.05,20.4,137);
     lintel(...X(2.36,12),9.56,10.05,137);
     lintel(...X(.24,12),7.32,9.56,137);
    }
   }else bands(style,7.32,20.4,halfWidth(style),(y,Y,r,R)=>{
    const c=style==='diamonds' ? .85:.83;
    prism(-12,-c-r,-12,-c-R,y,Y,depth,10,137);
    prism(-c+r,c-r,-c+R,c-R,y,Y,depth,10,137);
    prism(c+r,12,c+R,12,y,Y,depth,10,137);
   });
   finish('North • opening '+style,0,[0,0,0],true);
  }
  if(typeof window!=='undefined'){
   lintel(-12,12,7.32,20.4,137);
   finish('North • inlay backing',0,[0,0,0],true);
  }
  for(const s of sides){
   // A narrow joint borrows light from the nave, even before the leaves part.
   box(s*.68,2.78,6.36,1.22,5.56,.27,85);
   finish('Vestibule '+s,0,[0,0,0],true);
  }

  // MOYAMOYA district towers, recast for the Mill's raised court.
  // Local depth faces the street. The blind plinth replaces the service bays.
  function tower(x,z,side,width,height,facing=1){
   const w=width/2;
   function slab(l,r,b,f,y,Y,tone=1,retreat=0){
    const pt=(u,d,h)=>side?[x+side*d,h,z-side*u]:[x+facing*u,h,z+facing*d];
    const ring=(h,t)=>[pt(l,b-t,h),pt(r,b-t,h),pt(r,f-t,h),pt(l,f-t,h)];
    const foot=ring(y,0),head=ring(Y,retreat);
    q(...foot,26*tone);q(...head,196*tone);
    for(let i=0;i<4;i++){
     const j=(i+1)%4;
     face(foot[i],foot[j],head[j],head[i],[54,71,136,89][i]*tone,.58);
    }
   }
   const flank=side!==0 || facing<0;
   const tiers=3, crown=height-3*(tiers+1);
   slab(-w,w,-12,0,-2.1,crown,flank ? .15 : .54);
   for(const l of [-w,w-2.4]){
     slab(l,l+2.4,-3,5.9,-1.9,6,1,4.4);
     if(flank){
       // Raked pier heads carry the projecting top storey. A recessed
       // joint divides each pair of cheeks and continues down the shaft.
       for(const edge of [l,l+1.52]){
         slab(edge,edge+.88,-.2,5.87,-1.89,6,1.09,3.92);
         slab(edge,edge+.88,1.4,1.95,6,crown-5,.94);
         slab(edge,edge+.88,-2.8,1.95,crown-5,crown,1.08,-2.95);
       }
       slab(l-.18,l+2.58,-1,5.08,crown,crown+1.42,.89);
     }else slab(l-.14,l+2.54,-1,1.5,crown-3,crown,1,-1.65);
     slab(l,l+2.4,-1,1.5,6,height-3);
   }
   // A deep transfer beam spans the two battered feet. The pockets
   // between the ribs stay open down to its recessed bearing course.
   if(flank){
     slab(2.4-w,w-2.4,-.25,2.48,4.35,5.48,.91);
     slab(2.4-w,w-2.4,-.25,1.96,5.48,5.8,.38);
     slab(2.4-w,w-2.4,-.12,.16,-2.08,1.05,.35);
   }else slab(-w+2.4,w-2.4,0,1,3.6,5.8);
   const bays=side?8:Math.round((width-4.8)/2);
   for(let i=1;i<bays;i++){
     const u=(i/bays-.5)*(width-4.8);
     if(flank && i%2===0){
       // A continuous pier bears the flared head directly under the rib.
       slab(u-.56,u+.56,-.2,1.65,-2.1,3.16,.84);
       slab(u-.68,u+.68,-.25,1.82,-2.1,.48,.68);
       slab(u-.56,u+.56,-1,1.65,3.16,4.35,1,-.65);
       if(side && pierFoot) pierFoot(x+side*1.82,z-side*u,.68);
       slab(u-.5,u+.5,-.1,1.94,5.8,crown-4,1.05);
       slab(u-.5,u+.5,-2,1.94,crown-4,crown,1,-1.66);
     }else{
       slab(u-.46,u+.46,0,1.22,5.8,crown-1.8);
       slab(u-.46,u+.46,-1.2,1.22,crown-1.8,crown,1,-1.13);
     }
   }
   for(let h=9;h<crown-1;h+=4)slab(2.4-w,w-2.4,0,.32,h,h+.48,flank ? .32 : .69);
   for(let i=0;i<tiers;i++){
     const y=crown+3*i,d=flank?3.6-.94*i:2.35-.52*i;
     slab(-w,w,-12,d,y,y+2.05);
     slab(-w,w,-12,-.55,y+2.05,y+3,flank ? .12 : .42);
   }
   slab(-w,w,-12,.6,height-3,height);
   slab(1.6-w,w-1.6,-11,-1,height,height+4.5,.91);
  }
  for(const side of sides){
   tower(-23*side,-30,side,22,side===1?34:37);
   tower(-23*side,-8,side,22,side===1?43:40);
   const X=(l,r)=>side===1?[-r,-l]:[l,r];
   // Carry the end wall from the gallery to the side tower's roof.
   // The inner fins grow from the parapet so the arcade stays walkable.
   const roof=side===1?43:40;
   cast(...X(23,35),-2,roof,3,10,75);
   for(const z of [3.06,5.18,7.3]){
    cast(...X(21.48,23.08),9.12,roof-3,z,z+1.36,107);
    flute(-side*21.47,z+.68,9.12,roof-3,3,.43,.42,136,side);
   }
   cast(...X(20.45,23.1),8.06,9.12,3.02,9.3,127);
   cast(...X(20.86,23.1),roof-3,roof-1.55,3.01,9.36,132);
   cast(...X(22.36,23.1),roof-1.55,roof,3.01,9.36,93);
   cast(...X(27,35),-2,27,-47,-41,70);
   cast(...X(32,47),-2,48,-47,-13,76);
   finish(side===1?'West • spiral':'East • terraces',0,[0,0,0],true);
  }
  for(const [x,h] of [[-20,36],[0,44],[20,32]])tower(x,-46,0,20,h);
  finish('South • bridge',0,[0,0,0],true);

  // Fallen wall panels from the district. Each carries a broken row of bars.
  for(const [x,z,w,y,angle] of [[-16,-40,6,1,.26],[-11,-39.5,5,.45,.52],
    [-5,-38.8,4,.12,-.67],[0,-39.7,6,1,.44],[4,-38.4,3,-.44,-.36],
    [10,-39.5,6,.53,-.48],[16,-40,5,.95,.72]]){
   const c=Math.cos(angle),s=Math.sin(angle);
   const local=(u,h,d)=>[x+u*c-h*s,y+u*s+h*c,z+d];
   const layer=h=>[[-w/2,-1],[w/2,-1],[w/2,1],[-w/2,1]].map(([u,d])=>local(u,h,d));
   const bottom=layer(-.82),top=layer(.56),cap=layer(.68);
   q(...bottom,52);q(...cap,231);
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    face(bottom[i],bottom[j],top[j],top[i],[69,105,136,84][i],.45);
    q(top[i],top[j],cap[j],cap[i],198);
   }
   const end=Math.sign(angle);
   for(const [d,h,length,bend] of [[-.72,.31,.93,.19],[-.29,-.22,.65,-.16],
     [.18,.28,1.16,-.29],[.69,.06,.77,.24]]){
    const bar=(u,v,t)=>local(end*(w/2+u),v,t);
    tube([bar(-.06,h,d),bar(length*.55,h,d),bar(length,h+bend,d+.16*Math.sin(x+4*d))],.032,44);
   }
  }
  finish('Fallen panels',0,[0,0,0],true);
  // Carry the court walls above the frame. The inner pair leaves a
  // 24 m opening over the chapel, with the far roofs fading into fog.
  for(const s of sides){
   tower(26*s,16,0,18,s<0?43:41,-1);
   tower(22*s,38,0,20,s<0?46:48,-1);
   tower(41*s,36,0,18,s<0?44:42,-1);
   tower(39*s,62,0,24,s<0?46:45,-1);
  }
  finish('Skyline',0,[0,0,0],true);
  // A single span bears on two haunches under each exposed roof beam.
  // Leave the first and last bays clear for the organ and altar.
  for(let z=18.3;z<42;z+=4){
   box(0,14.78,z,12.24,1.04,1.18,68);
   for(const s of sides){
    box(s*5.21,10.08,z,.84,7.92,1.06,58,s*1.12);
    box(s*5.16,6.17,z,1.86,.48,1.34,33);
    box(s*5.8,14.05,z,.62,.46,1.32,38);
    box(s*4.55,6.17,z-.685,.12,.32,.05,147);
   }
  }
  finish('Nave • corbels',0,[0,0,0],true);
  // Restrict the equipment atlas to fronts. Plain faces sample the white corner.
  
  function paint(x,y,z,w,h,rect,reverse=false){
   const [a,b,u,v]=rect,dx=(reverse?-1:1)*w/2,dy=h/2;
   q([x-dx,y-dy,z],[x+dx,y-dy,z],[x+dx,y+dy,z],[x-dx,y+dy,z],[255,255,255]);
   const l=(a+.5)/512,r=(a+u-.5)/512,t=1-(b+.5)/256,bt=1-(b+v-.5)/256;
   uvs.splice(-8,8,l,bt,r,bt,r,t,l,t);
  }
  function skin([x,y,w,h]){
   const u=(x+.5)/512,U=(x+w-.5)/512,v=1-(y+h-.5)/256,V=1-(y+.5)/256;
   uvs.splice(-8,8,u,v,U,v,U,V,u,V);
  }
  // Wrap the existing box faces. A vented lid faces up on the floor feeds.
  function junction(x,y,z,w,h,d,light,strip=false){
   const start=uvs.length;
   box(x,y,z,w,h,d,light);
   for(let i=0;i<6;i++){
    // A shelf edge, a side cheek and a tray need different projections.
    const end=i<2, horizontal=i===2||i===4;
    const width=end?w:horizontal?w:d, height=horizontal?d:h;
    const ratio=width/height;
    const [u,v,r,t]=ratio<.2?[120,36,14,108]:
      ratio<.56?[260,148,40,60]:ratio<1.75?[348,148,48,48]:
      ratio<4?[348,148,156,48]:strip?[136,132,118,12]:[136,36,118,18];
    const a=(u+.5)/512,b=(u+r-.5)/512,c=1-(v+t-.5)/256,e=1-(v+.5)/256;
    // Both end caps run horizontally. The narrow sides run up the box.
    const rect=i===3?[a,c,a,e,b,e,b,c]:i===5?[b,e,b,c,a,c,a,e]:[a,c,b,c,b,e,a,e];
    uvs.splice(start+8*i,8,...rect);
   }
  }
  sheet=true;
  // Folded concrete returns support the high gallery behind the shrine.
  for(const s of sides){
   for(const z of [27.6,38.4]){
    flute(s*6.05,z-.46,F+.52,-46,4,.211,.243,102);
    section(s*6.05-.49,s*6.05+.49,[[-47,z-.45],[-46,z-1.45],[-46,z+1.45],[-47,z+.45]],[81,101,67,30]);
   }
  }
  finish('Choir • corbels',2,[0,0,0],true);
  // Drum wells behind the suspended monitors. Rotor origins are local shaft axes.
  for(const s of sides){
   const pt=(a,r,d)=>[s*d,r*Math.sin(a),r*Math.cos(a)];
   function ring(R,r,front,back,l){
    for(let i=0;i<36;i++){
     const a=tau*i/36,b=tau*(i+1)/36;
     q(pt(a,r,front),pt(b,r,front),pt(b,R,front),pt(a,R,front),l);
     skin([348+(i%6)*26,198,26,39]);
     q(pt(a,r,front),pt(a,r,back),pt(b,r,back),pt(b,r,front),31);
     q(pt(a,R,front),pt(a,R,back),pt(b,R,back),pt(b,R,front),55);
    }
   }
   ring(7.89,7.33,0,.98,180);ring(2.46,1.76,-.23,1,208);
   // Pitched paddles. The leading lip catches light, the trailing edge recedes.
   for(let i=0;i<9;i++){
    const a=i*tau/9;
    const blade=(r,angle,d)=>pt(a+angle,r,d);
    const A=blade(2.24,-.30,.04), B=blade(7.46,.06,.04);
    const C=blade(7.46,.39,.76), D=blade(2.24,.24,.76);
    q(A,B,C,D,i===0?[237,170,86]:[175,186,195]);skin([348,148,156,48]);
    q(A,B,add(B,[s*.16,0,0]),add(A,[s*.16,0,0]),105);
    q(D,C,add(C,[s*.16,0,0]),add(D,[s*.16,0,0]),28);
   }
   finish('Rotor '+s,1,[s*13.35,-39,-12.75]);
   const X=(a,b)=>s>0?[a,b]:[-b,-a];
   // Close the well outside the arc. Thick returns mask the rim at oblique angles.
   for(const z of [-21.85,-4.04])cast(...X(12.91,16.05),-48,-30,z,z+.34,32);
   for(const y of [-48.16,-30.18])cast(...X(12.92,16.05),y,y+.24,-21.91,-3.6,27);
   for(const z of [-21.53,-5.12]){
    cast(...X(11.86,12.27),-47.88,-30.14,z,z+1.17,56);
    cast(...X(11.78,12.3),-47.88,-30.14,z+.49,z+.64,103);
   }
   cast(...X(16,16.4),-49,-30,-22,-3.5,15);
   for(let j=0;j<14;j++)cast(...X(15.92,16),-48,-30,-21+j*1.28,-20.78+j*1.28,54);
   for(let j=0;j<32;j++){
    const p=(i,r,d)=>[s*d,-39+r*Math.sin(i*tau/32),-12.75+r*Math.cos(i*tau/32)];
    // Fixed stepped shaft cap inside the rotating collar.
    for(const [r,R,d,D,l] of [[0,.72,11.99,11.99,74],[.72,.88,11.99,12.18,135],
      [.88,1.34,12.18,12.18,186],[1.34,1.48,12.18,12.42,54],
      [1.48,1.71,12.42,12.42,121],[1.71,1.71,12.42,16,39]]){
     q(p(j,r,d),p(j+1,r,d),p(j+1,R,D),p(j,R,D),l);
     if(r===.88)skin([348+(j%4)*39,198,39,39]);
    }
    q(p(j,8.2,12.28),p(j,8.58,12.28),p(j+1,8.58,12.28),p(j+1,8.2,12.28),87);
   }
   finish('Bearing '+s,1);
  }

  // Hall service jackets. Leave the original concrete and its collision intact.
  const water=-55.9;
  for(let j=0;j<7;j++)for(const side of sides){
   const x=side*1.9,z=64.5+13*j,top=water+((j+(side>0?1:0))%3===0?1.2:1.02);
   const bottom=water+.143;
   for(const sign of sides){
    const face=z+sign*.367,edge=x+sign*.407;
    q([x-.4,bottom,face],[x+.4,bottom,face],[x+.4,top,face],[x-.4,top,face],184);
    skin([256,210,44,44]);
    q([edge,bottom,z-.36],[edge,bottom,z+.36],[edge,top,z+.36],[edge,top,z-.36],134);
    skin([300,210,44,44]);
   }
   box(x,top-.024,z,.86,.055,.77,76);
   box(x,water+.11,z,1.01,.059,1.01,45);
  }
  // Water marks wrap around the plinth feet and the piers at the sides of
  // the flooded aisle. Batch them with the jackets, clear of the water plane.
  function tide(x,z,w,d,h,light) {
   const b=water-.06,t=water+h;
   for(const side of sides){
    const face=z+side*d/2,edge=x+side*w/2;
    q([x-w/2,b,face],[x+w/2,b,face],[x+w/2,t,face],[x-w/2,t,face],light);
    skin([348,238,156,17]);
    q([edge,b,z-d/2],[edge,b,z+d/2],[edge,t,z+d/2],[edge,t,z-d/2],light*.75);
    skin([348,238,156,17]);
   }
  }
  for(const side of sides){
   for(let j=0;j<7;j++)tide(side*1.9,64.5+13*j,1.026,1.026,.136,149);
   for(let j=0;j<9;j++)tide(side*(19.5-1.3*j),58+13*j,1.84,2.04,.49,94);
  }
  finish('Hall • service jackets',3);

  // Sealed broadcast head. A lower return folds back into the building.
  const Y=-35.3,Z=-21.9;
  function rim(w,h,r,z){
   return [[w-r,h],[w,h-r],[w,-h+r],[w-r,-h],[-w+r,-h],[-w,-h+r],[-w,h-r],[-w+r,h]].map(([x,y])=>[x,Y+y,Z+z]);
  }
  const rings=[[4.89,3.52,.46,-.03],[4.98,3.62,.51,.09],[5.13,3.78,.54,.28],[5.22,3.88,.54,.31],[5.41,4.04,.48,.19],[5.63,4.23,.39,.22],[5.8,4.37,.32,.08],[5.8,4.37,.32,-1.8]].map(a=>rim(...a));
  // Folded zinc around the bowed glass. Keep the inner gasket dark.
  // Divide the long fascias so the atlas grain stays at equipment scale.
  const finishBand=[null,null,[348,148,156,48],null,[348,198,156,39],
    [348,148,156,48],[136,132,118,12],[348,148,156,48]];
  for(let i=1;i<rings.length;i++)for(let j=0;j<8;j++){
   const k=(j+1)%8, count=finishBand[i] && j%2 ? (j===3||j===7 ? 4 : 3) : 1;
   const at=(r,t)=>add(rings[r][j],mul(sub(rings[r][k],rings[r][j]),t/count));
   const l=[0,24,86,152,81,148,144,62][i]*[.63,.91,1.27,1.44,1.25,.77,.47,.54][j];
   for(let n=0;n<count;n++){
    q(at(i-1,n),at(i-1,n+1),at(i,n+1),at(i,n),l);
    if(finishBand[i] && j%2)skin(finishBand[i]);
   }
  }
  // Saddle plates seat the four existing hanger rods. The faceplate sits
  // behind the live status lamp and inside its existing pick target.
  for(const s of sides){
   for(const x of [1.9,4.2]) junction(s*x,Y+4.42,Z-.7,.58,.24,.69,127,true);
   junction(s*6.13,Y,Z-.94,.82,8.21,2.15,98);
   for(const h of [-1.92,1.92]){
    paint(s*6.13,Y+h,Z+.147,.67,3.66,[0,24,16,104],true);
   }
   junction(s*6.13,Y,Z+.15,.85,.23,.14,178,true);
   // A recessed pair of speaker grilles below the screen.
   paint(s*1.48,Y-4.115,Z+.232,2.79,.216,[136,36,118,18],true);
   for(let j=0;j<3;j++){
    const x=s*(6.9+j*.19);
    wire([[s*6.15,Y+1.2-j*.66,Z-1],[x,Y-j*.66,Z-.3],[x+s*.82,Y-4.83-j*.52,Z+1],[s*10,Y-6.6-j*.5,Z+1.31],[s*12.15,Y-4.4-j*.55,Z+.1]],.079+.022*j,55);
   }
  }
  paint(4.38,Y-4.115,Z+.232,1.42,.22,[120,0,128,22],true);
  paint(-4.38,Y-4.115,Z+.232,1.42,.22,[348,198,156,39],true);
  // Six folded access pans cover the soffit right back to the wall.
  // Each face samples its own strip so vents keep their pitch from below.
  for(let j=0;j<6;j++){
   const a=-5.8+j*11.6/6,b=-5.8+(j+1)*11.6/6;
   const pan=(y,z,h,d,l,rect)=>{
    q([a,Y+y,Z+z],[b,Y+y,Z+z],[b,Y+h,Z+d],[a,Y+h,Z+d],l);
    skin(rect);
   };
   pan(-4.32,.06,-4.64,-.33,122,[348,198,156,39]);
   pan(-4.64,-.33,-4.64,-.94,117,[348,148,156,48]);
   pan(-4.64,-.94,-4.64,-1.27,149,[136,36,118,18]);
   pan(-4.64,-1.27,-4.64,-2.1,84,[348,148,156,48]);
   pan(-4.64,-2.1,-4.32,-2.1,73,[136,132,118,12]);
  }
  for(const x of [-5.8,5.8]){
   q([x,Y-4.32,Z+.06],[x,Y-4.64,Z-.33],[x,Y-4.64,Z-2.1],[x,Y-4.32,Z-2.1],92);
   skin([136,132,118,12]);
  }
  finish('Receiver • chassis',1);
  // Ovoid storage vessels with recessed hot-swap trays, armour ribs and coolant roots.
  const rows=[6.2,10,13.8];
  rows.forEach((z,i)=>{
   for(const [c,x] of [-7.6,-4.7,4.7,7.6].entries()){
    const h=2.1+((i*5+c*3)%4)*.22,y=F+.14, s=Math.sign(x);
    const profile=[[0,.44],[.09,.59],[.29,.74],[.53,.71],[.7,.59],[.86,.45],[.97,.27],[1.04,.19]];
    function point(a,j,o=0){
     const [b,r]=profile[j];return [x+Math.sin(a)*(r+o),y+h*b,z+Math.cos(a)*(r+o)*.81+.1*b*b];
    }
    for(let j=0;j<12;j++){
     const a=tau*j/12,b=tau*(j+1)/12;
     // The long axis of each gore runs from the collar down to the sump.
     const panel=(j+2*i+c)%3, u=256+panel*64;
     const level=[38,57,78,107,137,153,94,62];
     for(let k=0;k<7;k++){
      const light=(.68+.32*Math.cos(a+2.1))*(1-.055*i);
      face(point(a,k),point(b,k),point(b,k+1),point(a,k+1),
           level[k+1]*light,level[k]/level[k+1]);
      const v=n=>1-(1+(1-profile[n][0]/1.04)*141)/256;
      const l=(u+.5)/512,r=(u+63.5)/512;
      uvs.splice(-8,8,r,v(k),l,v(k),l,v(k+1),r,v(k+1));
     }
     if(j===3||j===9)tube([1,2,3,4,5,6,7].map(k=>point(a,k,.015)),.033,91);
    }
    for(let j of [1,5])for(let k=0;k<12;k++)tube([point(k*tau/12,j,.018),point((k+1)*tau/12,j,.018)],.016,84);
    const cy=y+h-.41;
    junction(x,cy,z-.385,.89,.59,.44,93);
    for(const dy of [-.303,.302])box(x,cy+dy,z-.624,1.28,.04,.12,68);
    box(x,cy,z-.613,.722,.50,.05,16);
    paint(x,cy,z-.641,.704,.485,[448,0,64,44]);
    junction(x,y+.85,z-.55,.60,1.06,.18,104);
    // Rotate spare slots between cabinets, retaining the same rail pitch.
    for(let bay=0;bay<6;bay++){
     const src=(bay+2*c+3*i)%6;
     paint(x,y+.775+(2.5-bay)*.142,z-.655,.568,.142,[448,51+src*15,64,15]);
    }
    paint(x,y+1.272,z-.655,.568,.142,[64*c,148+i*18,64,16]);
    // The foot gland faces the centre of its pair. Feeds land in the common trench.
    const sign=Math.sign(s*6.15-x);
    for(let j=0;j<2;j++){
     const dz=.17*j;
     wire([[x+sign*.51,y+.62,z+dz],[x+sign*.81,y+.26,z+dz],[x+sign*1.01,F+.088,z+.36+dz],[s*6.15,F+.077,z+.69+dz]],.065,j?117:162,4);
    }
    junction(x,y+h+.085,z+.1,.406,.18,.36,147);
    for(let j=0;j<2;j++){
     const dz=j*.165;
     wire([[x,y+h+.12,z+dz],[x,y+h+.54,z+dz],[x+s*.39,y+h+1.01,z+dz],[x+s*1.23,F+4.52+dz,z+dz],[s*10.77,F+6.03+dz,z+dz],[s*11.82,F+6.3+dz,z+dz]],j?.053:.071,j?182:146,4);
    }
   }
   for(const s of sides){
    junction(s*11.8,F+6.34,z+.08,.42,.86,.8,176);
    junction(s*6.15,F+.071,z+.77,.56,.14,.6,164);
    if(i===0){
     for(let j=-1;j<=1;j++){
      const x=s*6.15+j*.14;
      wire([[x,F+.079,6.95],[x,F+.079,13.8],[x,F+.079,17.59],[s*5.55+j*.14,F+.125,18.96],[s*5.4+j*.14,F+.91,19.5],[s*5.4+j*.14,F+4.4,19.5]],.063,142,4);
     }
     junction(s*5.4,F+4.5,19.5,1,.8,.34,155);
     paint(s*5.4,F+4.5,19.32,.94,.68,[136,56,118,74]);
    }
   }
   finish('Brood • row '+i,1);
   for(const s of sides){
    function leaf(c,x){
     const h=2.1+((i*5+c*3)%4)*.22,y=F+.14+h;
     box(x+s*.188,y-.41,z-.68,.368,.54,.08,59);
     paint(x+s*.188,y-.41,z-.723,.362,.53,[s<0?260:302,148,40,60]);
    }
    const split=separateSeven && i===1;
    if(split){leaf(2,4.7);finish('Lid 07 '+s,1);}
    for(const [c,x] of [-7.6,-4.7,4.7,7.6].entries())if(!split||c!==2)leaf(c,x);
    finish('Lid '+i+' '+s,1);
   }
  });

  // Mains cabinet sunk into a chamfered enamel pan. Live face sits proud.
  function oct(w,h,d){
   const r=.123;
   return [[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r],[-w,-h+r]].map(([u,v])=>[d,F+1.48+v,32.4-u]);
  }
  const front=oct(.718,1.128,8.827), back=oct(.765,1.175,8.948);
  for(let j=0;j<8;j++){
   const k=(j+1)%8;
   q(back[j],back[k],front[k],front[j],[32,42,67,106,151,118,61,43][j]);
   q(back[j],back[k],[9.02,...back[k].slice(1)],[9.02,...back[j].slice(1)],32);
   if(j%2)continue;
   q([8.827,F+1.48,32.4],front[j],front[k],front[(j+2)%8],232);
   for(let i=0;i<4;i++){
    const n=positions.length-12+i*3;
    uvs.splice(uvs.length-8+2*i,2,(61+(32.4-positions[n+2])*59)/512,1-(72-(positions[n+1]-F-1.48)*63)/256);
   }
  }
  for(const s of sides){
   const z=32.4+s*.12;
   wire([[8.87,F+2.5,z],[8.87,-51,z],[8.87,-46,z],[8.87,-41,z]],.052,127,3);
  }
  for(let y of [-52.66,-49.3,-45.94,-42.58])junction(8.86,y,32.4,.21,.088,.47,169,true);
  wire([[8.8,F+.68,32.4],[8.62,F+.28,32.45],[8.14,F+.099,32.95],[7.45,F+.1,34.44],[7,F+.1,35.6],[5.26,F+.103,35.95],[3.35,F+.102,36.7],[3.12,F+.16,37.63],[2.82,F+.24,38.3]],.088,173,4);
  for(const s of sides){
   const x=s*1.72;
   // Cranked steel cheeks climb past the patch field to meet the dial.
   for(let j of [-1,1]){
    const u=x+j*.653;
    junction(u,F+2.024,37.27,.115,2.65,.28,162,true);
    section(u-.056,u+.056,[[F+3.33,37.13],[F+3.63,37.53],[F+3.63,37.87],[F+3.33,37.45]],[109,112,32,34]);
   }
   // Real tray depths follow the monitor feet. A recessed jack field fills the empty bay.
   // Shuttered backs, cable entry and straps face the return aisle.
   junction(x,F+2.11,38.13,1.32,2.96,.27,112,true);
   // Backplane banks are centred on the same pitch as the patch leads.
   paint(x,F+2.08,38.277,1.16,.73,[136,56,118,74],true);
   for(const j of sides)paint(x+j*.615,F+2.11,38.28,.08,2.79,[120,36,14,108],true);
   for(const y of [1.05,1.37,2.79,3.11])
    paint(x,F+y,38.274,1.16,.214,[136,36,118,18],true);
   for(const y of [.7,1.5,2.045,2.69,3.405]){
    junction(x,F+y-.03,37.617,1.41,.06,1,136,true);
   }
   junction(x,F+2.311,37.63,1.18,.53,.6,98);
   paint(x,F+2.311,37.319,1.174,.454,[136,56,118,48]);
   paint(x,F+3.51,37.58,1.22,.188,[136,36,118,18]);
   junction(x,F+3.51,37.77,1.24,.202,.36,102);
   // Two diagonal bearing struts instead of hanging rails across the displays.
   wire([[x+s*.42,F+3.47,37.67],[s*1.85,-51.72,37.42],[s*1.61,-51.11,37.23]],.083,158);
   for(let j=0;j<4;j++){
    const d=j*.136;
    wire([[s*(2.12+d),-41.2,35.6],[s*(2.12+d),-46.1,35.6],[s*(2.73+d),-48.28,36.1],[s*(2.93+d),-50.38-d,37.12],[s*(2.43+d),-51.36-d,38.1],[x+s*d,-52.46,38.2]],j===0?.084:.052,j===1?182:116,4);
   }
   for(let j=0;j<3;j++){
    const d=j*.14;
    wire([[s*5.49,-52.32,38.4+d],[s*4.9,-52.92-d,38.48+d],[s*3.37,-53.49-d,38.49+d],[s*2.57,-53.33-d,38.33],[x,-53.17-d,38.11]],.057,129,4);
   }
   for(const y of [-42.67,-44.17,-45.67])junction(s*2.325,y,35.6,.66,.087,.21,178,true);
   for(const z of [27.6,38.4]){
    junction(s*5.52,-52.31,z,.26,.67,.81,203);
    wire([[s*5.52,-52.12,z],[s*5.52,-45.6,z]],.057,134);
    if(z<30)for(let j=0;j<2;j++){
     const d=.16*j;
     wire([[s*5.48,-52.55,z+d],[s*5.38,F+.54,z+d],[s*5.13,F+.097,z+.58+d],[s*4.35,F+.084,31+d],[s*(3.62+d),F+.082,35.34],[s*(3.29+d),F+.086,37.32],[s*2.88,F+.18,38.02]],.062,140,4);
    }
   }
   for(let j=0;j<2;j++){
    const d=.104*j;
    wire([[x+s*.42,F+2.47-d,37.315],[x+s*.7,F+2.4-d,36.94],[x+s*.95,F+1.96-d,37.1],[x+s*.88,F+1.41-d,37.8],[x,F+1.19,38.06]],.032,170,4);
   }
  }
  paint(0,F+.915,36.991,2.12,.316,[136,36,118,18]);
  // Centre set on an instrument carriage. The projecting lip follows the glass aperture.
  for(const s of sides){
   junction(.752*s,-53.89,37.46,.126,1.22,.147,146,true);
   box(.78*s,-53.89,37.373,.018,1.19,.038,159);
   junction(0,-53.89+.552*s,37.47,1.45,.105,.155,126,true);
   paint(.751*s,-53.89,37.37,.114,.91,[105,24,12,64]);
  }
  paint(0,-54.45,37.375,1.28,.079,[120,24,128,9]);
  // Recessed rear I/O plate sits on the flat of the tapered centre set.
  junction(0,-53.84,38.724,.776,.54,.04,148,true);
  paint(0,-53.685,38.751,.71,.126,[136,36,118,18],true);
  paint(0,-53.925,38.751,.71,.293,[136,56,118,74],true);
  for(const side of sides){
   wire([[side*.24,-53.95,38.75],[side*.26,-54.04,38.94],[side*.67,-54.28,38.95],
    [side*1.16,-54.22,38.61],[side*1.41,F+1.84,38.39],[side*1.41,F+1.84,38.262]],.036,170,3);
  }
  // The segmented aureole is mounted behind the working screen.
  function arc(r,z,w,l,rect=null,n=32){
   for(let j=0;j<n;j++){
    const a=tau*j/n,b=tau*(j+1)/n, p=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r,z];
    q(p(a,r),p(a,r+w),p(b,r+w),p(b,r),l);
    if(rect){
     const [x,y,width,height]=rect,u=(x+.5)/512,v=1-(y+.5)/256;
     const U=u+(width-1)/512,V=v-(height-1)/256;
     uvs.splice(-8,8,u,V,u,v,U,v,U,V);
    }
   }
  }
  finish('Reliquary • umbilicals',2);
  // Eight short flags show the motor turning without a gear-shaped silhouette.
  for(let i=0;i<8;i++){
   const a=tau*i/8;
   box(1.76*Math.cos(a),1.76*Math.sin(a),0,.29,.065,.12,i%2?156:224,0,a);
   const start=uvs.length-48;
   for(let face=0;face<6;face++)uvs.splice(start+8*face,8,.68,.42,.98,.42,.98,.26,.68,.26);
  }
  // Dark steel diaphragm behind the luminous cross. Map in XY so the
  // centre stays legible. The outer rings carry separate repeating strips.
  const discStart=positions.length;
  for(let j=0;j<32;j++){
   const a=tau*j/32,b=tau*(j+1)/32,i=positions.length/3;
   for(const [x,y] of [[0,0],[1.58*Math.cos(a),1.58*Math.sin(a)],[1.58*Math.cos(b),1.58*Math.sin(b)]]){
    positions.push(x,y,.068); normals.push(0,0,-1); colors.push(.16,.18,.21,1); uvs.push(0,0);
   }
   indices.push(i,i+1,i+2);
  }
  for(let i=discStart;i<positions.length;i+=3){
   uvs[i/3*2]=(425+positions[i]*48)/512;
   uvs[i/3*2+1]=1-(172-positions[i+1]*14)/256;
  }
  // Vented steel return around the rim, visible at grazing angles.
  for(let j=0;j<32;j++){
   const point=(k,z)=>[1.71*Math.cos(tau*k/32),1.71*Math.sin(tau*k/32),z];
   q(point(j,0),point(j,.14),point(j+1,.14),point(j+1,0),164);
   skin([136,36,46,18]);
  }
  arc(1.34,.039,.026,128,[136,132,30,12]);
  arc(1.58,0,.13,214,[348,198,156,39]);
  arc(1.73,.01,.06,156,[136,36,46,18]);
  arc(1.46,-.02,.025,184);
  finish('Dial',2,[0,-51.11,37.1]);sheet=false;
  for(const style of (typeof window==='undefined'?variants:styles)){
   arc(1.51,-.03,.052,227);
   if(symbols[style]){
    emblem(style,(...points)=>{
     const face=z=>points.map(([x,y])=>[x*.19,(y-13.86)*.19,z]);
     const front=face(-.05),rear=face(.05);
     q(...front,228);
     for(let i=0;i<4;i+=2)q(front[i],front[i+1],rear[i+1],rear[i],145);
    });
   }else if(style==='cross'){
    box(0,.05,0,.109,2.56,.1,228);box(0,-.45,0,1.19,.102,.1,228);
   }else bands(style,-1.28,1.28,style==='slits' ? .109/2 : halfWidth(style)*.24,(y,Y,r,R)=>{
    for(const x of [-.21,.21])prism(x-r,x+r,x-R,x+R,y,Y,()=>-.05,.05,228);
   });
   finish(style===defaultStyle?'Icon':'Icon '+style,2,[0,-51.11,37.1]);
  }
  // Deep suspended coffers and cable combs on the processional axis.
  for(let j=0;j<9;j++){
   const z=58+13*j,x=19-1.3*j;
   for(let s of sides){
    box(s*(x+1.33),-41.8,z-.95,2.18,27.3,.7,57);
    box(s*(x*.71),-30,z,1.25,17.7,2.06,72,s*(x*.58));
    if(j<8)wire([[s*x,-34,z],[s*(x-1.8),-38,z+3],[s*(x-2.4),-39,z+7],[s*(x-1.3),-34,z+13]],.095,32);
   }
   if(j!==7)for(const s of sides){
    box(s*(x+2)/2,-21.6,z,x-2,2.1,2.4,56);
    box(s*(x+2)/2,-22.86,z,x-2,.38,1.56,103);
   }
  }
  finish('Hall • rib vault',3,[0,0,0],true);
 }
 if(typeof window==='undefined'){module.exports=forge;return;}
 function hardware(){
  const canvas=TEX.canvas(512,256),g=canvas.getContext('2d'),r=TEX.rng(913);
  const fill=(x,y,w,h,c)=>{g.fillStyle=typeof c==='number'?'rgb('+Math.floor(c*.84)+','+Math.floor(c*.93)+','+c+')':c;g.fillRect(x,y,w,h);};
  fill(0,0,512,256,14);
  const rim=(x,y,w,h,c)=>{fill(x,y,w,h,9);fill(x,y,w-1,h-1,c);fill(x,y,w-1,1,c+37);fill(x,y,1,h-1,c+17);};
  rim(0,24,16,104,46);
  for(let j=0;j<24;j++){fill(2,28+j*4,11,3,9);fill(2,30+j*4,11,1,90);}
  // Shrine speaker and frequency strip.
  rim(105,24,12,64,94);
  for(let i=0;i<15;i++)fill(107,26+i*4,7,2,14);
  rim(120,24,128,9,75);fill(121,25,125,6,12);
  for(let i=0;i<26;i++)fill(123+3*i,26,1,i%5?2:4,105);
  for(let i=0;i<6;i++)rim(210+5*i,26,4,4,i===5?186:79);
  // Porcelain enamel over steel. Chipped flange, salt blooms at the lower seal,
  // coolant tracks from the two top fasteners, silk-screened maintenance stripe.
  for(let p=0;p<3;p++){
   const x=256+64*p;
   for(let i=0;i<64;i++){
    const grime=r()*19;
    for(let j=0;j<144;j++){
     const grey=213-9*p+12*Math.sin(i*.082)-grime*(.25+Math.pow(j/144,3)*2)
      -Math.max(0,j-102)*1.5+16*r();
     fill(x+i,j,1,1,'rgb('+[grey+8,grey+4,grey-9].map(Math.floor)+')');
    }
   }
   for(let j of [17,18,25,99,101,125]){
    fill(x,j,64,1,j===17||j===99?99:237);
   }
   for(let j of [1,60]) {
    fill(x+j,0,2,144,65);fill(x+j+2,0,1,144,251);
    for(let a=0;a<26;a++)fill(x+j+(r()*4|0)-1,r()*144|0,2,2,r()<.45?113:245);
   }
   for(let j of [21,95,116])for(let i of [8,53]){
    for(let k=0;k<5;k++)fill(x+i+(r()*4|0),j,1,5+(r()*20|0),'rgba(77,52,36,.15)');
    fill(x+i,j,4,4,239);fill(x+i,j,4,3,83);fill(x+i+1,j+1,2,1,23);
   }
   fill(x+4,32,56,p===2?5:3,p===2?'#ad8255':'#777879');
   if(p===0)for(let j=0;j<9;j++){
    fill(x+17,58+3*j,30,2,64);fill(x+17,60+3*j,30,1,247);
   }
   if(p===1){
    fill(x+14,70,34,16,73);fill(x+16,72,5,12,'#c4945a');
    for(let j=0;j<4;j++)fill(x+23,73+3*j,9+(r()*14|0),1,209);
   }
   for(let j=0;j<330;j++)fill(x+2+(r()*58|0),r()*143|0,1+(r()*3|0),1,r()<.6?'rgba(70,46,32,.24)':'rgba(254,255,254,.43)');
  }
  // Numbered field-replaceable units. A missing tray has a dark perforated blank.
  const digits=[0x75557,0x26227,0x71747,0x71717,0x55711,0x74717,0x74757,0x71111,0x75757,0x75717];
  for(let i=0;i<12;i++){
   const x=64*(i%4),y=148+18*Math.floor(i/4);
   rim(x,y,64,16,53);fill(x+2,y+2,24,12,'#c8c0a3');
   for(let k=0;k<2;k++)for(let j=0;j<5;j++)for(let l=0;l<3;l++)
    if(digits[Number(String(i+1).padStart(2,'0')[k])] & (1<<((4-j)*4+2-l))) fill(x+6+10*k+2*l,y+3+2*j,2,2,22);
   for(let j=0;j<28;j++)if(r()<.54)fill(x+30+j,y+4,1,6,189);
   fill(x+30,y+12,19,1,138);
  }
  rim(448,0,64,44,46);fill(451,3,58,37,12);
  for(let j=0;j<5;j++)fill(455,6+2*j,18+j%2*9,1,74);
  rim(448,48,64,96,68);
  for(let j=0;j<6;j++){
   const y=51+15*j;
   rim(451,y,58,14,37);fill(454,y+3,44,8,12);
   if(j!==4){
    fill(456,y+4,32,2,83);fill(456,y+6,4,4,53);
    fill(494,y+4,3,6,j===1?'#b69467':106);
    fill(502,y+5,3,2,153);
   }else for(let i=0;i<18;i++)fill(456+2*i,y+4,1,6,54);
  }
  for(const x of [260,302]){
   rim(x,148,40,60,96);
   for(let j=0;j<12;j++){
    fill(x+6,155+3*j,27,2,18);fill(x+6,157+3*j,27,1,125);
   }
   fill(x+4,197,31,2,49);
   for(let y of [151,202])for(let a of [3,34])fill(x+a,y,2,2,14);
  }
  // Recessed switchboard. The meter itself is still the live panel.
  function stud(x,y){
   fill(x-2,y-2,5,5,27);fill(x-1,y-1,3,3,143);fill(x-1,y,3,1,49);
  }
  function steel(x,y,w,h,l){
   rim(x,y,w,h,l);
   for(let i=0;i<w-3;i++){
    fill(x+i+1,y+2,1,h-4,'rgba(32,26,22,'+r()*.28+')');
    if(r()<.26)fill(x+i+1,y+2,1,3+(r()*h*.5|0),'rgba(155,103,60,.25)');
   }
   for(let i=0;i<w*h/16;i++)
    fill(x+(r()*w|0),y+(r()*h|0),1+r()*2,1,r()<.54?'rgba(255,235,206,.23)':'rgba(8,12,17,.35)');
  }
  steel(18,0,86,144,92);
  rim(22,4,78,136,50);steel(24,6,74,132,110);
  for(const x of [29,93]){
   for(const y of [12,132])stud(x,y);
   for(let j=0;j<23;j++){fill(x-3,25+j*4,6,2,23);fill(x-3,27+j*4,6,1,133);}
  }
  rim(34,16,54,108,33);
  for(const y of [9,128]){
   fill(39,y,44,6,22);
   for(let j=0;j<19;j++)fill(42+j*2,y+1,1,4,j%5?89:147);
  }
  fill(35,125,52,2,'#b07e49');
  // Perforated upright, duct, shielded patch field and stepped sill.
  steel(120,36,14,108,125);
  for(let i=0;i<13;i++){fill(124,40+8*i,5,5,23);fill(124,45+8*i,5,1,158);}
  steel(136,36,118,18,85);
  for(let i=0;i<31;i++){fill(146+3*i,41,2,7,22);fill(146+3*i,48,2,1,140);}
  stud(141,44);stud(248,44);
  steel(136,56,118,74,65);
  for(let j=0;j<3;j++){
   const y=60+j*22;
   rim(141,y,108,21,79);
   fill(145,y+4,16,12,'#b7b6a5');
   for(let a=0;a<3;a++)fill(147,y+6+a*3,8+(r()*5|0),1,37);
   for(let i=0;i<8;i++){
    const x=166+i*10;
    fill(x,y+5,8,10,18);fill(x+1,y+6,6,6,91);fill(x+2,y+7,4,4,21);
    fill(x+2,y+16,3,1,(i+j)%5===1?'#e1a05c':'#777570');
   }
  }
  steel(136,132,118,12,109);
  fill(138,140,113,2,23);
  for(let i=0;i<7;i++)stud(144+i*17,137);
  // Braided sleeve and pale ferrules. U follows the cable centre line.
  for(let j=0;j<3;j++){
   const y=208+j*15;
   fill(0,y,256,15,['#888995','#a28560','#678880'][j]);
   for(let x=0;x<256;x++)for(let t=0;t<15;t++)
    if((x+t)%4===0)fill(x,y+t,1,1,'#494a4b');
   for(let x of [0,65,136,214,251]){
    fill(x,y,5,15,51);fill(x+1,y,3,15,212);fill(x+2,y,1,15,142);
   }
  }
  // Broad wear along the airflow, with a folded leading edge and greasy root.
  steel(348,148,156,48,163);
  for(let j=0;j<48;j++){
   fill(348,148+j,156,1,'rgba(8,14,20,'+(.58*j/48)+')');
   fill(349,148+j,12+r()*26,1,'rgba(10,16,21,.34)');
  }
  for(let j=0;j<180;j++)fill(355+r()*124,149+r()*45,2+r()*21,1,
   j%3?'rgba(39,31,24,.16)':'rgba(235,224,201,.19)');
  fill(349,192,154,2,207);fill(483,149,3,43,83);fill(487,149,6,43,194);
  for(let x of [357,372,497])for(let y of [154,188])stud(x,y);
  steel(348,198,156,39,122);
  for(const [y,h,l] of [[200,3,184],[205,2,32],[209,14,58],[224,2,170],[232,3,35]])fill(348,y,156,h,l);
  for(let i=0;i<4;i++)stud(367+39*i,216);
  // Hall monitor lip and identification plate.
  steel(120,0,128,22,78);
  fill(121,3,126,2,20);fill(122,18,124,1,144);
  for(let i=0;i<16;i++)fill(127+3*i,8,2,7,16);
  fill(199,7,40,9,'#b2a88c');
  g.fillStyle='#252934';g.font='bold 8px monospace';g.fillText('MILL 04',202,14);
  // Pitted concrete, tide marks and the recessed service door.
  for(let x of [256,300]){
   steel(x,210,44,44,113);
   for(let j=0;j<44;j++)fill(x+j,244+(r()*6|0),1,10,'rgba(13,20,23,.52)');
   fill(x,210,44,4,42);fill(x+2,215,40,1,147);
   for(let j=0;j<8;j++)fill(x+3+(r()*37|0),216,1,5+r()*24,'rgba(63,44,29,.28)');
  }
  rim(262,219,32,23,32);rim(264,221,28,19,82);
  for(let j=0;j<4;j++)fill(268,224+2*j,19,1,16);
  fill(267,235,9,2,'#c29662');fill(284,233,4,5,21);
  fill(306,220,4,22,52);fill(311,220,1,22,155);
  // Cable braid wears through at clamps. Keep ferrules and stains continuous
  // across the four faces of each sleeve.
  const age=TEX.rng(4804);
  for(let j=0;j<3;j++){
   const y=208+15*j;
   for(let x=0;x<256;x++){
    if((x%37)<9)fill(x,y,1,15,'rgba(20,18,16,.17)');
    for(let t=0;t<15;t++)if((x-t+16)%8===0)
     fill(x,y+t,1,1,'rgba(213,203,172,.3)');
   }
   for(const x of [5,70,141,219]){
    fill(x,y,3,15,33);
    fill(x+3,y,2,15,'#655143');
    for(let t=0;t<15;t++)fill(x+5,y+t,age()*11,1,'rgba(26,23,22,.42)');
   }
   for(let i=0;i<32;i++)fill(10+age()*227,y+age()*13,2+age()*6,1,'rgba(220,209,175,.3)');
  }
  // Oil tracks below the crown seal, tempered vent edges and faded inspection stamps.
  for(let j=0;j<3;j++){
   const x=256+64*j;
   for(let i=0;i<22;i++){
    const u=x+6+(age()*50|0);
    fill(u,26,1,3+age()*25,'rgba(80,52,25,.26)');
    fill(u,103,1,4+age()*30,'rgba(61,47,37,.23)');
   }
   for(let i=0;i<9;i++){
    fill(x+16+i*3,52,2,1+age()*5,'rgba(90,62,41,.27)');
    fill(x+16+i*3,88,2,1+age()*4,'rgba(57,67,80,.3)');
   }
   g.fillStyle='rgba(50,51,52,.68)';g.font='bold 8px monospace';
   g.fillText('M-'+(40+j),x+23,48);
   for(let i=0;i<9;i++)fill(x+22+age()*19,42+age()*5,2,1,'rgba(218,216,194,.6)');
  }
  // Waterlogged base, pale mineral shelf and iron deposits. Two metres wide.
  for(let x=0;x<156;x++){
   const y=243+Math.round(1.1*Math.sin(x*.13)+age()*1.6);
   fill(348+x,238,1,17,82+(age()*30|0));
   fill(348+x,y,1,255-y,41+(age()*19|0));
   fill(348+x,y-1,1,1,117+(age()*54|0));
   if(x%39<5)fill(348+x,238,1,6+age()*10,'rgba(113,71,37,.55)');
   if(age()<.56)fill(348+x,y+1,1,age()*7,'rgba(148,119,80,.32)');
  }
  fill(504,248,8,8,'white');
  return canvas;
 }
 const listeners=[];
 window.MARK={
  styles, profiles, bands, halfWidth, style:defaultStyle,
  // Each surface supplies its projection of the same flat light strips.
  inlays(scene,name,material,project){
   return Object.keys(symbols).map(style=>{
    const m=new BABYLON.Mesh(name+' '+style,scene),vd=new BABYLON.VertexData();
    vd.positions=[];vd.indices=[];
    emblem(style,(...points)=>{
     const i=vd.positions.length/3;
     for(const [x,y] of points)vd.positions.push(...project(x,y));
     vd.indices.push(i,i+1,i+2,i,i+2,i+3);
    });
    vd.applyToMesh(m);m.createNormals();m.material=material;m.isPickable=false;
    this.only(style,m);
    return m;
   });
  },
  get curved(){return !!symbols[this.style];},
  select(value){
   this.masks.clear();
   this.style=styles.includes(value)?value:defaultStyle;
   for(const fn of listeners)fn(this.style);
  },
  watch(fn){listeners.push(fn);fn(this.style);},
  only(style,...meshes){this.watch(value=>meshes.forEach(m=>m.setEnabled(value===style)));},
  // Pixel centres keep the gap open even on the smallest tube.
  radius(t,width){
   if(this.style==='slits')return width/2;
   return Math.max(.5,width*halfWidth(this.style)/.74*Math.min(1,t/taper(this.style),(1-t)/taper(this.style)));
  },
  // Cache one monochrome mask per resolution for the current symbol.
  // Scanline runs also drive the static particles and the water reflection.
  masks:new Map(),
  mask(h){
   if(this.masks.has(h))return this.masks.get(h);
   const c=document.createElement('canvas');c.width=c.height=h;
   const g=c.getContext('2d'),scale=h/13.6;
   g.translate(h/2,h/2);g.scale(scale,-scale);g.translate(0,-13.86);
   g.lineWidth=Math.max(stroke(this.style),.94/scale);
   for(const {x,y,Y,r,a,b,solid} of symbols[this.style]){
    g.beginPath();
    if(r)g.arc(x,y,solid?Math.max(r,.7/scale):r,a||0,b||2*pi);
    else{g.moveTo(x,y);g.lineTo(x,Y);}
    if(solid)g.fill();else g.stroke();
   }
   const pixels=g.getImageData(0,0,h,h).data,runs=[],points=[];
   for(let y=0;y<h;y++){
    let start=-1;
    for(let x=0;x<=h;x++){
     if(x<h && pixels[4*(y*h+x)+3]>75){
      if(start<0)start=x;
      points.push([x-h/2,y]);
     }else if(start>=0){runs.push([start-h/2,y,x-start]);start=-1;}
    }
   }
   const mask={runs,points};this.masks.set(h,mask);return mask;
  },
  rows(cx,y,h,width,paint){
   if(this.curved && h<=13){
    const letters=tiny[this.style];
    for(let j=0;j<h;j++){
     const row=letters[Math.floor(j*letters.length/h)];
     for(let i=0;i<row.length;i++)if(row[i]==='#')paint(Math.round(cx)-(row.length>>1)+i,y+j,1);
    }
    return;
   }
   if(this.curved){
    for(const [x,j,w] of this.mask(h).runs)paint(Math.round(cx+x),y+j,w);
    return;
   }
   const gap=Math.max(1.5,width*1.18);
   for(let i=0;i<h;i++){
    const radius=this.radius((i+.5)/h,width);
    for(const x of [cx-gap,cx+gap]){
     const w=Math.max(1,Math.round(radius*2));
     paint(Math.round(x-w/2),y+i,w);
    }
   }
  },
  draw(g,cx,y,h,width,armY,armWidth,armHeight=width){
   if(this.style==='cross'){
    g.fillRect(cx-width/2,y,width,h);
    g.fillRect(cx-armWidth/2,armY,armWidth,armHeight);
   }else this.rows(cx,y,h,width,(x,j,w)=>g.fillRect(x,j,w,1));
  }
 };
 window.bethEquipmentAtlas=hardware;
 window.installFoundry=function(K){
  const {scene,C3}=K, pieces={}, mats={};
  // Keep exported row overrides intact. Only the returning procedural row
  // needs two independent leaves, parented to the ordinary opening stroke.
  const separateSeven=K.opts.returning && !sides.some(s=>window.BETH_CASTS?.['Lid 1 '+s]);
  forge((name,room,o,stone,data)=>{
   const edit=window.BETH_CASTS && window.BETH_CASTS[name];
   if(edit)data=edit;
   const m=new BABYLON.Mesh(name,scene);
   const vd=Object.assign(new BABYLON.VertexData(),data);
   if(room===2 && !edit && (name==='Choir • corbels'||name==='Dial'||name.startsWith('Icon')||name==='Reliquary • umbilicals')){
    BABYLON.VertexData.ComputeNormals(vd.positions,vd.indices,vd.normals);
   }
   vd.applyToMesh(m);
   m.isPickable=false;m.position.set(...o);
   const equipment=/^(Dial$|Hall • service|Rotor|Bearing|Receiver|Brood|Lid |Reliquary)/.test(name);
   const key=equipment?'hardware':name.startsWith('Icon')?'icon':stone?'cast':'enamel';
   if(!mats[key]){
    const a=mats[key]=K.glow(key,C3.White());a.backFaceCulling=false;
    if(equipment){
     a.diffuseTexture=K.equipment;
    }
    if(stone){a._dwNoWarp=true;a.diffuseTexture=K.dyn(K.panels(93,{bands:3,streaks:21}),true);}
   }
   m.layerMask=1<<room;
   m._dwDistrict=name==='Skyline'||name==='West • spiral'||name==='East • terraces';
   m.material=mats[key];pieces[name]=m;
  },separateSeven,(x,z,halfWidth)=>{
   const edge=Math.abs(x)-.3;
   K.blocker((px,pz,py)=>py>=-1.8 && py<=0 && Math.sign(x)*px>edge &&
     Math.abs(pz-z)<halfWidth+.3);
  });
  if(separateSeven){
   for(const s of sides)pieces['Lid 07 '+s].parent=pieces['Lid 1 '+s];
   K.answerSeven=k=>{for(const s of sides)pieces['Lid 07 '+s].position.x=s*.082*k;};
  }
  const icon=pieces.Icon,dial=pieces.Dial;
  MARK.watch(()=>pieces['North • inlay backing'].setEnabled(MARK.curved));
  for(const style of styles){
   if(!symbols[style])MARK.only(style,pieces['North • opening '+style]);
   MARK.only(style,style===defaultStyle?icon:pieces['Icon '+style]);
  }
  // Snap to the mechanical stop on a restored save as well as on the first power-up.
  icon.material.emissiveColor.set(.16,.21,.29);
  dial.rotation.z=-.31;
  K.wakeDial=instant=>{
   const step=k=>{
    dial.rotation.z=-.31+1.881*K.ease(k);
    icon.material.emissiveColor.set(.16+.19*k,.21+.79*k,.29+.39*k);
   };
   if(instant)step(1);else K.tween(3.4,step,()=>K.sfx('relay'));
  };
  function doors(k){for(const s of sides)pieces['Vestibule '+s].position.x=s*k*1.71;}
  function lids(i,k){
   for(const s of sides){
    // Two short pneumatic strokes, the return leaf a fraction behind.
    const u=Math.max(0,Math.min(1,(k-(s===1?.16:0))/.84));
    pieces['Lid '+i+' '+s].position.x=s*.287*K.ease(u);
   }
  }
  // Rows lose power behind the player. The spring return is slower and silent.
  K.closeBrood=i=>{
   const start=sides.map(s=>pieces['Lid '+i+' '+s].position.x);
   K.tween(1.85,k=>sides.forEach((s,j)=>{
    pieces['Lid '+i+' '+s].position.x=start[j]*(1-K.ease(k));
   }));
  };
  K.rotorPhase=0;
  return ({room,eye:e},dt)=>{
   if(room===1&&e.z<4){
    K.rotorPhase+=dt*.135;
    for(const s of sides)pieces['Rotor '+s].rotation.x=K.rotorPhase*s+(s>0?0:.18);
    K.once('rotor',e.y<-31&&e.y>-48&&e.z<-4,()=>K.sfx('mill'));
   }
   K.once('intake',room===0 && e.y>-4 && e.z>-15,()=>{
    if(e.z>0){doors(1);return;}
    K.sfx('stone');
    K.tween(2.25,k=>doors(K.ease(k)),()=>{
     K.sfx('clank');K.dustFall(0,5.91,5.9,21,1.44,-.5);
    });
   });
   if(room===1 && e.y<-51){
    [6.2,10,13.8].forEach((z,i)=>{
     K.once('lid'+i,e.z>z-5.2,()=>{
      if(e.z>z+1.4)return;
      K.sfx('relay');K.tween(.93,k=>{if(!K.did('row'+i))lids(i,k);});
     });
    });
   }
  };
 };
 // Preserve the feed's UV orientation while bowing the glass toward the camera.
 window.bethGlass=function(scene,mat,y,z){
  const m=new BABYLON.Mesh('bigGlass',scene),v=new BABYLON.VertexData();
  v.positions=[];v.indices=[];v.uvs=[];v.normals=[];
  for(let i=0;i<=12;i++)for(let j=0;j<=16;j++){
   const x=j/8-1,b=i/6-1,k=i*17+j;
   v.positions.push(5.17*x*(1-.037*b*b),y+3.86*b*(1-.052*x*x),z-.08+.51*(1-x*x)*(1-b*b));
   v.uvs.push(1-j/16,i/12);v.normals.push(0,0,1);
   if(i*j)v.indices.push(k-18,k-17,k,k-18,k,k-1);
  }
  v.applyToMesh(m);m.material=mat;m.isPickable=false;
 };
})();
