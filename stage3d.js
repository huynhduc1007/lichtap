/* ================= HÌNH CƠ CHUYỂN ĐỘNG (WebGL2) =================
   anat/model.bin.gz: mô hình Écorché đã rút gọn, kèm trọng số theo 25 đoạn xương. CC BY-SA 4.0, xem img/anat/LICENSE.txt
   anat/motion.json.gz: góc của 28 khớp ở 21 mốc cho từng bài, vẽ nội suy liên tục giữa các mốc. */
const Stage3D=(()=>{
const VS=`#version 300 es
precision highp float;precision highp int;
in vec3 aP;in vec2 aN;in uvec4 aI;in vec4 aW;in uvec4 aA;in uvec4 aC;
uniform vec3 uLo,uSz;uniform uint uM[28];uniform vec3 uV[28];uniform vec4 uR[28];uniform mat4 uG,uVP,uSM;uniform vec4 uPal[64];uniform bool uSh;
out vec3 vN,vC;out vec4 vS;out float vY;
vec3 rt(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}
void main(){
 vec4 pl=uPal[aC.z];if(pl.a<.1){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 p=uLo+aP*uSz,n=vec3(aN,1.-abs(aN.x)-abs(aN.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);n=normalize(n);
 float w5=float(aA.y)/255.;
 for(int j=0;j<28;j++){float a=uR[j].w;if(a==0.)continue;float c;
  int t=j<22?j%11:99;bool ft=aC.w>=2u;if(t==4||t==0)c=ft==(t==0)?float(j<11?aA.z:aA.w)/255.:0.;else{uint m=uM[j];c=float((m>>aI.x)&1u)*aW.x+float((m>>aI.y)&1u)*aW.y+float((m>>aI.z)&1u)*aW.z+float((m>>aI.w)&1u)*aW.w+float((m>>aA.x)&1u)*w5;}
  if(c<.002)continue;vec3 k=uR[j].xyz,q=p-uV[j];
  if((aC.w&1u)==1u&&(t==6||t==7))p=mix(p,uV[j]+rt(q,k,a),c);else p=uV[j]+rt(q,k,a*c);n=rt(n,k,a*c);}
 vec4 wp=uG*vec4(p,1.);vN=mat3(uG)*n;float mu=float(aC.x)/255.,ao=float(aC.y)/255.;
 if(pl.a<.4)vC=vec3(ao,ao,ao*.97);else if(pl.a<.7){ao*=1.12;vC=mix(vec3(.74,.74,.72),pl.rgb*(mu>.5?ao:1.),mu);}else{ao*=1.12;vC=mix(vec3(.80,.70,.64),pl.rgb*ao,mu);}
 vY=wp.y;vS=uSM*wp;gl_Position=uSh?uSM*wp:uVP*wp;if(uSh)gl_Position.xyz=gl_Position.xyz*2.-1.;
}`;
const VE=`#version 300 es
precision highp float;in vec3 aP,aN;uniform mat4 uG,uVP,uSM;uniform vec3 uCol;uniform bool uSh;out vec3 vN,vC;out vec4 vS;out float vY;out vec2 vG;
void main(){vec4 wp=uG*vec4(aP,1.);vN=mat3(uG)*(aN/vec3(dot(uG[0],uG[0]),dot(uG[1],uG[1]),dot(uG[2],uG[2])));vC=uCol;vY=wp.y;vG=wp.xz;vS=uSM*wp;gl_Position=uSh?uSM*wp:uVP*wp;if(uSh)gl_Position.xyz=gl_Position.xyz*2.-1.;}`;
const SHD=`uniform highp sampler2DShadow uD;float shd(vec4 s,float b){vec3 q=s.xyz;q.z-=b;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;float r=0.,e=1.3/1536.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)r+=texture(uD,q+vec3(float(x)*e,float(y)*e,0.));return r/9.;}`;
const FS=`#version 300 es
precision highp float;in vec3 vN,vC;in vec4 vS;in float vY;uniform vec3 uEye,uKey,uFill;uniform float uSpec,uAl;uniform vec4 uFade;uniform float uTop;out vec4 o;${SHD}
void main(){vec3 n=normalize(vN);if(dot(n,uEye)<0.)n=-n;float k=max(dot(n,uKey),0.),s=k>0.?shd(vS,.0016+.0035*(1.-k)):0.,f=max(dot(n,uFill),0.);
 vec3 h=mix(vec3(.479,.503,.539),vec3(1.),n.y*.5+.5)*.398;vec3 c=vC*(h+.796*k*s+.223*f);
 float sp=pow(max(dot(n,normalize(uKey+uEye)),0.),26.)*uSpec*s;c+=sp;
 c=mix(1.055*pow(clamp(c,0.,1.),vec3(1./2.4))-.055,c*12.92,lessThan(c,vec3(.0031308)));
 float a=uAl;if(uFade.w>0.)a*=smoothstep(0.,1.,(gl_FragCoord.y/uFade.w-uFade.x)/uFade.y);if(uTop>0.)a*=smoothstep(0.,1.,(1.-gl_FragCoord.y/uFade.z)/uTop);o=vec4(c*a,a);}`;
const FG=`#version 300 es
precision highp float;in vec3 vN,vC;in vec4 vS;in float vY;in vec2 vG;out vec4 o;uniform vec3 uFt;uniform float uGA;uniform vec2 uWH;${SHD}
void main(){float a=(1.-shd(vS,.0012))*uGA*(1.-smoothstep(uFt.z*.35,uFt.z,distance(vG,uFt.xy)));vec2 e=min(gl_FragCoord.xy,uWH-gl_FragCoord.xy)/uWH;a*=smoothstep(0.,.14,e.x)*smoothstep(0.,.03,e.y);o=vec4(vec3(.05,.07,.09)*a,a);}`;
const lin=h=>[16,8,0].map(s=>{const v=((h>>s)&255)/255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);});
const MAT={g:lin(0xaeb4b9),d:lin(0x33383d),p:lin(0x565d64),m:lin(0xc9cdd1),t:lin(0x33383d)};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nz=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];};
const ortho=(r,u,d,l,R,b,t,n,f,o,half)=>{/* nhìn theo -d, gốc o */const sx=2/(R-l),sy=2/(t-b),sz=-2/(f-n),m=[r[0]*sx,u[0]*sy,d[0]*sz,0,r[1]*sx,u[1]*sy,d[1]*sz,0,r[2]*sx,u[2]*sy,d[2]*sz,0,0,0,0,1];
 m[12]=-(dot(r,o)*sx)-(R+l)/(R-l);m[13]=-(dot(u,o)*sy)-(t+b)/(t-b);m[14]=-dot(d,o)*sz-(f+n)/(f-n);if(half)for(let c=0;c<4;c++)for(let i=0;i<3;i++)m[c*4+i]=m[c*4+i]*.5+(c===3?.5:0);return new Float32Array(m);};
const rotm=rv=>{const a=Math.hypot(...rv);if(a<1e-9)return[1,0,0,0,1,0,0,0,1];const[x,y,z]=[rv[0]/a,rv[1]/a,rv[2]/a],c=Math.cos(a),s=Math.sin(a),t=1-c;return[t*x*x+c,t*x*y+s*z,t*x*z-s*y,t*x*y-s*z,t*y*y+c,t*y*z+s*x,t*x*z+s*y,t*y*z-s*x,t*z*z+c];};
async function gunz(u){const r=await fetch(u);if(!r.ok)throw Error(r.status+' '+u);const b=new Uint8Array(await r.arrayBuffer());return unz(b);}
async function unz(b){if(b[0]!==31||b[1]!==139)return b;return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}
function decode(B){const dv=new DataView(B.buffer,B.byteOffset);const n=dv.getUint32(4,true),ni=dv.getUint32(8,true),f=i=>dv.getFloat32(16+i*4,true);let o=40;
 const V=new Uint8Array(n*24);const u16=new Uint16Array(V.buffer);
 for(let k=0;k<3;k++){let v=0;const a=o+k*n,b=o+(k+3)*n;for(let i=0;i<n;i++){v=(v+B[a+i]+(B[b+i]<<8))&65535;u16[i*12+k]=v;}}o+=6*n;
 for(let k=0;k<18;k++){let v=0;for(let i=0;i<n;i++){v=(v+B[o+i])&255;V[i*24+6+k]=v;}o+=n;}
 const I=new Uint32Array(ni);let hw=0;for(let i=0;i<ni;i++){const d=B[o+i]|(B[o+ni+i]<<8)|(B[o+2*ni+i]<<16),v=hw-d;I[i]=v;if(!d)hw++;}
 return{V,I,lo:[f(0),f(1),f(2)],sz:[f(3),f(4),f(5)]};}
function cylG(N=48){const p=[],ix=[];const add=(a,b)=>{p.push(...a,...b);return p.length/6-1;};
 for(let i=0;i<=N;i++){const t=i/N*2*Math.PI,c=Math.cos(t),s=Math.sin(t);add([c,-.5,s],[c,0,s]);add([c,.5,s],[c,0,s]);}for(let i=0;i<N;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}
 for(const y of[-.5,.5]){const c0=add([0,y,0],[0,y*2,0]);let f=0;for(let i=0;i<=N;i++){const t=i/N*2*Math.PI,q=add([Math.cos(t),y,Math.sin(t)],[0,y*2,0]);if(!i)f=q;}for(let i=0;i<N;i++)ix.push(c0,f+i,f+i+1);}return[p,ix];}
function boxG(){const p=[],ix=[];for(let a=0;a<3;a++)for(const s of[-1,1]){const b=p.length/6;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q=[0,0,0],n=[0,0,0];q[a]=s*.5;q[(a+1)%3]=u*.5;q[(a+2)%3]=v*.5;n[a]=s;p.push(...q,...n);}ix.push(b,b+1,b+2,b,b+2,b+3);}return[p,ix];}
function create(cv,data,motion,META){
 const gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'low-power'});if(!gl)return null;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o;};
 const prog=(v,f,at)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));at.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const c={};return{p,u:n=>n in c?c[n]:c[n]=gl.getUniformLocation(p,n)};};
 const AB=['aP','aN','aI','aW','aA','aC'],F0='#version 300 es\nprecision lowp float;in vec3 vN,vC;in vec4 vS;in float vY;void main(){}';
 const PB=prog(VS,FS,AB),PE=prog(VE,FS,['aP','aN']),PG=prog(VE,FG,['aP','aN']),SB=prog(VS,F0,AB),SE=prog(VE,F0,['aP','aN']);
 const buf=(t,d)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b;};
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);buf(gl.ARRAY_BUFFER,data.V);buf(gl.ELEMENT_ARRAY_BUFFER,data.I);const S=24;for(let i=0;i<6;i++)gl.enableVertexAttribArray(i);
 gl.vertexAttribPointer(0,3,gl.UNSIGNED_SHORT,true,S,0);gl.vertexAttribPointer(1,2,gl.BYTE,true,S,6);gl.vertexAttribIPointer(2,4,gl.UNSIGNED_BYTE,S,8);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,S,12);gl.vertexAttribIPointer(4,4,gl.UNSIGNED_BYTE,S,16);gl.vertexAttribIPointer(5,4,gl.UNSIGNED_BYTE,S,20);
 const geo=g=>{const v=gl.createVertexArray();gl.bindVertexArray(v);buf(gl.ARRAY_BUFFER,new Float32Array(g[0]));buf(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(g[1]));gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);return{v,n:g[1].length};};
 const CY=geo(cylG()),BX=geo(boxG());gl.bindVertexArray(null);
 const SZ=1536,tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SZ,SZ);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tx,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 let M=null,key='',pal=null,da=0;const piv=new Float32Array(META.piv.flat()),msk=new Uint32Array(META.mask);
 for(const P of[PB,SB]){gl.useProgram(P.p);gl.uniform3fv(P.u('uLo'),data.lo);gl.uniform3fv(P.u('uSz'),data.sz);gl.uniform1uiv(P.u('uM[0]'),msk);gl.uniform3fv(P.u('uV[0]'),piv);}
 function set(k){const m=motion[k];if(!m)return false;key=k;M=m;if(!m.D){/* giải mã: hiệu theo mốc */const c=m.c,n=m.d.length/c,D=new Float32Array(m.d.length);for(let j=0;j<c;j++){let v=0;for(let i=0;i<n;i++){v+=m.d[j*n+i];D[i*c+j]=v/1e4;}}m.D=D;m.n=n;}
  pal=new Float32Array(256);META.cls.forEach((c,i)=>{const[mu,t,s]=c,hit=L=>L.some(x=>{const[g,sd]=x.split('.');return t.includes(g)&&(!sd||sd===s);});let v=mu?[.5,.515,.53,.5]:[0,0,0,.3];if(mu&&hit(m.s))v=[.80,.27,.20,1];if(mu&&hit(m.p))v=[.66,.030,.022,1];if((m.h||[]).some(x=>t.includes(x)))v=[0,0,0,0];pal.set(v,i*4);});return true;}
 const flip=o=>{for(let k=0;k<11;k++)for(let c=0;c<3;c++){const a=k*3+c,b=a+33,s=c?-1:1,t=o[a]*s;o[a]=o[b]*s;o[b]=t;}for(const a of[67,68,70,71,73,74,76,77,79,80,82,83,85,86,87])o[a]=-o[a];
  let q=90;const E=M.e;for(const[ty]of E){if(ty==='c'){o[q]=-o[q];o[q+3]=-o[q+3];q+=7;}else{o[q]=-o[q];o[q+7]=-o[q+7];o[q+8]=-o[q+8];q+=9;}}};
 const at=(p,out)=>{const c=M.c,n=M.n,D=M.D,x=Math.max(0,Math.min(1,p))*(n-1),i=Math.min(n-2,Math.floor(x)),t=x-i,a=Math.max(0,i-1),b=Math.min(n-1,i+2);const t2=t*t,t3=t2*t,w0=-.5*t3+t2-.5*t,w1=1.5*t3-2.5*t2+1,w2=-1.5*t3+2*t2+.5*t,w3=.5*t3-.5*t2;
  for(let j=0;j<c;j++){const p1=D[i*c+j],p2=D[(i+1)*c+j],p0=i?D[a*c+j]:2*p1-p2,p3=i<n-2?D[b*c+j]:2*p2-p1;out[j]=p0*w0+p1*w1+p2*w2+p3*w3;}return out;};
 let st=null;
 function draw(p,o={}){
  if(!M)return;if(!st||st.length!==M.c)st=new Float32Array(M.c);at(p,st);if(o.flip)flip(st);const W=cv.width,H=cv.height;
  const R=new Float32Array(112);for(let j=0;j<28;j++){const x=st[j*3],y=st[j*3+1],z=st[j*3+2],a=Math.hypot(x,y,z);if(a>1e-5){R[j*4]=x/a;R[j*4+1]=y/a;R[j*4+2]=z/a;R[j*4+3]=a;}}
  const g=rotm([st[84],st[85],st[86]]),G=new Float32Array([g[0],g[1],g[2],0,g[3],g[4],g[5],0,g[6],g[7],g[8],0,st[87],st[88],st[89],1]);
  const az=(M.az+(o.az||0))*Math.PI/180,el=(M.el+(o.el||0))*Math.PI/180,d=[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)],r=[Math.cos(az),0,-Math.sin(az)],u=cr(d,r);let[l,rr,b,t]=M.b;
  const cx=(l+rr)/2,cy=(b+t)/2;let hw=(rr-l)/2,hh=(t-b)/2;if(hw/hh>W/H)hh=hw*H/W;else hw=hh*W/H;
  const C0=M.o||[0,0,0];const ctr=[0,1,2].map(i=>C0[i]+r[i]*cx+u[i]*cy),VP=ortho(r,u,d,-hw,hw,-hh,hh,-4,4,ctr);
  const kd=nz([0,1,2].map(i=>d[i]*2.2-r[i]*2+(i===1?2.8:0))),kr=nz(cr([0,1,0],kd)),ku=cr(kd,kr),Q=M.q||1.5,SM=ortho(kr,ku,kd,-Q,Q,-Q,Q,-3,3,ctr,true),fd=nz([0,1,2].map(i=>d[i]*2+r[i]*3));
  const eq=[];let q=90;for(const e of M.e){const[ty,mt]=e;let m;if(ty==='c'){const A=[st[q],st[q+1],st[q+2]],B=[st[q+3],st[q+4],st[q+5]],rd=st[q+6];q+=7;const v=sub(B,A),L=Math.hypot(...v),y=nz(v),x=nz(Math.abs(y[1])<.9?cr([0,1,0],y):cr([1,0,0],y)),z=cr(x,y);m=[x[0]*rd,x[1]*rd,x[2]*rd,0,v[0],v[1],v[2],0,z[0]*rd,z[1]*rd,z[2]*rd,0,(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,1];if(!L)continue;}
   else{const c=[st[q],st[q+1],st[q+2]],s=[st[q+3],st[q+4],st[q+5]],k=rotm([st[q+6],st[q+7],st[q+8]]);q+=9;m=[k[0]*s[0],k[1]*s[0],k[2]*s[0],0,k[3]*s[1],k[4]*s[1],k[5]*s[1],0,k[6]*s[2],k[7]*s[2],k[8]*s[2],0,...c,1];}eq.push([ty,mt,new Float32Array(m)]);}
  const com=(P,s)=>{gl.useProgram(P.p);gl.uniformMatrix4fv(P.u('uSM'),false,SM);gl.uniformMatrix4fv(P.u('uVP'),false,VP);gl.uniform1i(P.u('uSh'),s?1:0);if(!s){gl.uniform1i(P.u('uD'),0);gl.uniform3fv(P.u('uEye'),d);gl.uniform3fv(P.u('uKey'),kd);gl.uniform3fv(P.u('uFill'),fd);gl.uniform4f(P.u('uFade'),0,M.f||0,H,M.f?H:0);gl.uniform1f(P.u('uTop'),M.fu||0);gl.uniform1f(P.u('uAl'),1);}};
  const body=P=>{gl.uniformMatrix4fv(P.u('uG'),false,G);gl.uniform4fv(P.u('uR[0]'),R);gl.uniform4fv(P.u('uPal[0]'),pal);gl.uniform1f(P.u('uSpec'),.07);gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,data.I.length,gl.UNSIGNED_INT,0);};
  const prim=(P,s,tr)=>{for(const[ty,mt,m]of eq){if((mt==='t')!==!!tr)continue;const g=ty==='c'?CY:BX;gl.uniformMatrix4fv(P.u('uG'),false,m);if(!s){gl.uniform3fv(P.u('uCol'),MAT[mt]);gl.uniform1f(P.u('uSpec'),mt==='g'?.16:mt==='d'?.05:.02);}gl.bindVertexArray(g.v);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0);}};
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);com(SB,1);body(SB);com(SE,1);prim(SE,1);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,tx);
  com(PB);body(PB);com(PE);prim(PE);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  if(M.g!==0){com(PG);gl.uniformMatrix4fv(PG.u('uG'),false,new Float32Array([8,0,0,0,0,.001,0,0,0,0,8,0,ctr[0],(M.gy||0)-.0006,ctr[2],1]));gl.uniform1f(PG.u('uGA'),.22);gl.uniform2f(PG.u('uWH'),W,H);gl.uniform3f(PG.u('uFt'),...(M.ft||[0,0,.6]));gl.bindVertexArray(BX.v);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,36);}
  if(eq.some(e=>e[1]==='t')){com(PE);gl.uniform1f(PE.u('uAl'),.28);prim(PE,0,1);}
  gl.depthMask(true);gl.bindVertexArray(null);}
 return{set,draw,get key(){return key;},get m(){return M;},gl,canvas:cv};}
return{create,decode,gunz,unz};
})();
