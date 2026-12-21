/* Centimetres. Positive X is the figure's left. Y is height, Z is anterior.
   Orthographic rasterisation with a depth buffer and a face-id buffer. */
const regions=[
 ['head','Head'],['chest','Chest'],
 ['neck','Neck'],['shoulder','Shoulder',1],['elbow','Elbow',1],['wrist_hand','Wrist & hand',1],
 ['upper_back','Upper back'],['lower_back','Lower back'],['abdomen_side','Abdomen & side'],
 ['hip','Hip',1],['groin','Groin',1],['hamstring','Hamstring',1],['thigh_front','Front thigh',1],
 ['knee','Knee',1],['shin','Shin',1],['calf','Calf',1],['achilles','Achilles',1],['ankle','Ankle',1],['foot','Foot',1]
]
const center=(y,f)=>19.75-1.6*f+(145-y)*.3249
function classify(x,y,z,f){
 const a=Math.abs(x),l=x>0?1:-1
 if(y>157.5||y>156&&z>6) return 0
 if(y>149&&a<8.5) return 2
 if(y>66 && a> (y>139?14-f:y>126?17.2-f:y>103?19.1:20.9)) {
   if(y<95.4)return l*5
   if(y<135.2)return l*4
   return l*3
 }
 if(y>=101){
   if(z<-1.7){
     if(a>8.3&&y>130&&y<149)return l*3
     return y>=118?6:7
   }
   if(y<128)return 8
   return 1
 }
 if(y>=86) {
   if(y>95&&a<7&&z<0) return 7
   if(y>94&&a<8&&z>=0) return 8
   if(y<92 &&a<5&&z>=0)return l*10
   return l*9
 }
 if(y>56.1){
   if(y>80&&z<-3.5)return l*9
   if(a<5.85&&y>70&&z>-3)return l*10
   return l*(z<-.85?11:12)
 }
 if(y>=43)return l*13
 if(y<5.2||y<8.4&&z>4.5)return l*18
 if(y<19&&z< -2.94&&Math.abs(a-10.85)<2.33)return l*16
 if(y<12)return l*17
 return l*(z<-.55?15:14)
}
function inspectZone(id,x,y,z,f){
 const n=Math.abs(id),a=Math.abs(x), u=a-center(y,f), t=a-9.4,b=a-10.85
 switch(n){
 case 2:return z<-2?'back':z>3?'front':x<0?'right':'left'
 case 6:return a<3.25?'centre':x<0?'right':'left'
 case 8:return a>10?(x<0?'right':'left'):y>116?'upper':'lower'
 case 10:return y>80?'upper':'inner'
 case 11:case 12:return y>74?'upper':y<64?'lower':'middle'
 case 16:return y>12?'upper':'lower'
 case 3:return z< -2.5?(a<15?'blade':'back'):y>146?'top':u>3?'outside':'front'
 case 4:return y>122?'upper_arm':y<109?'forearm':Math.abs(u)>(Math.abs(z+.7)*.81)?u>0?'outside':'inside':z<-1?'back':'crease'
 case 5:return u>4.1&&y>=79&&y<89?'thumb':y<81?'fingers':y<86?(z>1.8?'palm':'dorsum'):u>1.3?'thumb_side':u< -1.32?'little_side':'top'
 case 7:return a<3.5?'centre':x<0?'right':'left'
 case 9:return z< -2?'buttock':y>96?'crest':a>15?'outside':'front'
 case 13:return z<-3?'back':Math.abs(t)>3.1?t>0?'outside':'inside':y<48?'below_kneecap':'kneecap'
 case 14:return t< -1.8?'inside':'front'
 case 15:return y<25?'lower':a<9.8?'inner':'outer'
 case 17:return z>2.45?'front':b>0?'outside':'inside'
 case 18:return z<2.8?'heel':z>14.1?'toes':y>2.99?'top':z>9?'ball':'arch'
 default:return ''
 }
}
class Surface {
 constructor(buf,female){
   this.f=+female
   const [n,m]=new Uint32Array(buf,0,2); this.n=n;this.m=m
   const p=this.p=Float32Array.from(new Int16Array(buf,8,n*3),x=>x/128)
   this.norm=Float32Array.from(new Int8Array(buf,8+6*n,3*n),x=>x/127)
   this.ao=new Uint8Array(buf,8+9*n,n)
   const tri=this.tri=new Uint16Array(buf,8+10*n,3*m)
   const ids=this.ids=new Int8Array(m)
   this.pos=new Float32Array(3*n);this.light=new Float32Array(n);this.heat=new Float32Array(n)
   this.points=new Map;this.names=new Map;this.spots=new Uint8Array(m)
   for(let i=0;i<m;i++){
     let a=3*tri[3*i],b=3*tri[3*i+1],c=3*tri[3*i+2],
     x=(p[a]+p[b]+p[c])/3,y=(p[a+1]+p[b+1]+p[c+1])/3,z=(p[a+2]+p[b+2]+p[c+2])/3
     let id=ids[i]=classify(x,y,z,this.f), name=inspectZone(id,x,y,z,this.f)
     if(!this.names.has(name))this.names.set(name,this.names.size+1)
     this.spots[i]=this.names.get(name)
     if(!this.points.has(id))this.points.set(id,[])
     this.points.get(id).push(i)
   }
 }
 at(i){
   const t=this.tri,p=this.p,a=t[3*i]*3,b=t[3*i+1]*3,c=t[3*i+2]*3
   return [0,1,2].map(j=>(p[a+j]+p[b+j]+p[c+j])/3)
 }
 nearest(id,ref,spot){
   let best=Infinity,at=-1,s=this.names.get(spot)
   const p=this.p,t=this.tri
   for(const i of this.points.get(id)||[]){
     let a=3*t[3*i],d=(p[a]-ref[0])**2+(p[a+1]-ref[1])**2+(p[a+2]-ref[2])**2
     if(s&&this.spots[i]!==s) d+=300
     if(d<best){best=d;at=i}
   }
   return this.at(at)
 }
 // Return the closest point on a triangle in the selected region.
 // Old entries without XYZ use the separate named or regional anchor.
 projectPoint(id,v){
   let best=Infinity,at=null
   const p=this.p,t=this.tri
   const sub=(a,b)=>a.map((x,j)=>x-b[j]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
   const add=(a,b,k)=>a.map((x,j)=>x+b[j]*k)
   const check=q=>{const z=sub(q,v),d=dot(z,z);if(d<best){best=d;at=q}}
   function edge(a,b){
    const u=sub(b,a),d=dot(u,u)
    check(add(a,u,d?Math.min(1,Math.max(0,dot(sub(v,a),u)/d)):0))
   }
   for(const i of this.points.get(id)||[]){
     const j=3*t[i*3],k=3*t[i*3+1],l=3*t[i*3+2]
     const a=[p[j],p[j+1],p[j+2]],b=[p[k],p[k+1],p[k+2]],c=[p[l],p[l+1],p[l+2]]
     const u=sub(b,a),w=sub(c,a),d=sub(v,a)
     const uu=dot(u,u),ww=dot(w,w),uw=dot(u,w),du=dot(u,d),dw=dot(w,d),det=uu*ww-uw*uw
     let s=(du*ww-dw*uw)/det,r=(dw*uu-du*uw)/det
     if(det>1e-14&&s>=0&&r>=0&&s+r<=1)check(add(add(a,u,s),w,r))
     else{edge(a,b);edge(b,c);edge(c,a)}
     if(best<1e-14)break
   }
   return at||v
 }
 draw(pix,w,h,cam,active=0,spot='',hover=0,isolate=false){
   const [tx,ty,tz]=cam.center, s=cam.scale,co=Math.cos(cam.yaw),si=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch)
   const n=this.n,m=this.m,p=this.p,nor=this.norm,ao=this.ao,q=this.pos,l=this.light,t=this.tri,ids=this.ids
   if(!this.z || this.z.length!=w*h){this.z=new Float32Array(w*h);this.hit=new Int32Array(w*h)}
   if(cam.muscles&&!this.isBone&&this.muscleIDs&&this.muscleAt?.length!==w*h)this.muscleAt=new Uint16Array(w*h)
   const mask=cam.muscles&&!this.isBone&&this.muscleIDs?this.muscleAt:null
   if(mask)mask.fill(0)
   let depth=this.z, hit=this.hit,heat=this.heat,pin=cam.pin&&!this.isBone?cam.pin:null,skin=cam.muscles&&!this.isBone?this.muscles:null,bone=this.isBone
   depth.fill(-1e5);hit.fill(-1);pix.fill(0)
   for(let i=0;i<n;i++){
     let j=i*3,x=p[j]-tx,y=p[j+1]-ty,z=p[j+2]-tz,r=z*co-x*si
     q[j]=w*.5+(x*co+z*si)*s;q[j+1]=h*.5-(y*cp-r*sp)*s;q[j+2]=r*cp+y*sp
     if(pin){let t=((p[j]-pin[0])**2+(p[j+1]-pin[1])**2+(p[j+2]-pin[2])**2);heat[i]=Math.max(0,1-t/29)**2}
     x=nor[j];y=nor[j+1];z=nor[j+2];r=z*co-x*si
     let nx=x*co+z*si,ny=y*cp-r*sp,nz=r*cp+y*sp
     let a= .58*nz+.67*ny-.47*nx,k=.43*nz+.85*ny-.26*nx
     l[i]=Math.max(0,Math.min(1,.32+.44*a+.16*nz+.1*Math.abs(nx)+.13*Math.max(0,k)**6+.12*(1-nz)**4-.0029*ao[i]))
   }
   const focus=Math.abs(active),spid=spot?this.names.get(spot):0,sign=active>0?1:-1
   // The close-up fades the rest of the body instead of cutting it away (N3D4, CHANGES.md item 6). The skin only:
   // a triangle the close-up used to skip is drawn faint into its own depth buffer (fz), never into z or hit, and
   // never over a pixel the area has drawn. The bones keep the cut.
   const fade=isolate&&!bone,fz=fade?(this.fz?.length===w*h?this.fz:(this.fz=new Float32Array(w*h))):null
   if(fz)fz.fill(-1e5)
   for(let i=0;i<m;i++){
     const id=ids[i],r=Math.abs(id)
     let cut=false
     if(isolate){
       if(focus>=10&&(id*sign<=0||r<9)||focus>=3&&focus<=5&&r>=3&&r<=5&&id*sign<0)cut=true
       else if(focus>=4&&focus<=5){
         if(r<3||r>5)cut=true
         else if(r===3){
           const v=t[3*i]*3
           if(Math.abs(p[v])<center(p[v+1],this.f)-6.4)cut=true
         }
       }
       if(!cut&&(focus<3||focus>=6&&focus<=9)&&(r==4||r==5))cut=true
       if(cut&&!fade)continue
     }
     let a=t[i*3],b=t[i*3+1],c=t[i*3+2],x1=q[a*3],x2=q[b*3],x3=q[c*3]
     if(x1<0&&x2<0&&x3<0 || x1>w&&x2>w&&x3>w)continue
     let y1=q[a*3+1],y2=q[b*3+1],y3=q[c*3+1]
     if(y1<0&&y2<0&&y3<0 || y1>h&&y2>h&&y3>h) continue
     let ux=x2-x1,uy=y2-y1,vx=x3-x1,vy=y3-y1,det=ux*vy-uy*vx
     if(det>=-1e-8)continue
     let minx=Math.max(0,Math.ceil(Math.min(x1,x2,x3))),maxx=Math.min(w-1,Math.floor(Math.max(x1,x2,x3))),
     miny=Math.max(0,Math.ceil(Math.min(y1,y2,y3))),maxy=Math.min(h-1,Math.floor(Math.max(y1,y2,y3)))
     let z1=q[a*3+2],uz=q[b*3+2]-z1,vz=q[c*3+2]-z1,v=l[a],ul=l[b]-v,vl=l[c]-v
     let tone=cam.explore?0:!bone&&id===active&&active&&!pin?(spid&&this.spots[i]!==spid?1:2):id===hover&&hover?1:0
     let aa=heat[a],ab=heat[b]-aa,ac=heat[c]-aa,
        rr=0,gg=0,bb=0,rb=0,gb=0,bB=0,rc=0,gc=0,bC=0
     if(skin){
       rr=skin[3*a];gg=skin[3*a+1];bb=skin[3*a+2]
       rb=skin[3*b]-rr;gb=skin[3*b+1]-gg;bB=skin[3*b+2]-bb
       rc=skin[3*c]-rr;gc=skin[3*c+1]-gg;bC=skin[3*c+2]-bb
     }
     let dx=vy/det,dy=-uy/det,ex=-vx/det,ey=ux/det
     for(let y=miny;y<=maxy;y++){
       let j=y*w+minx, k=(minx-x1)*dx+(y-y1)*ex,g=(minx-x1)*dy+(y-y1)*ey
       for(let x=minx;x<=maxx;x++,j++,k+=dx,g+=dy){
         if(k<-.00001||g<-.00001||k+g>1.00001)continue
         let z=z1+uz*k+vz*g
         if(cut){
           if(hit[j]>=0||z<=fz[j])continue
           fz[j]=z
           let br=v+ul*k+vl*g
           pix[j]=0x47000000|((128+112*br)<<16)|((104+132*br)<<8)|(85+144*br);continue
         }
         if(z<=depth[j])continue
         depth[j]=z;hit[j]=i
         let br=v+ul*k+vl*g
         if(bone){
           if(cam.boneKey&&this.boneIDs?.[i]===cam.boneKey){pix[j]=0xff000000|((19+66*br)<<16)|((83+109*br)<<8)|(191+64*br);continue}
           let q=br*br
           pix[j]=0xff000000|((69+124*br+32*q)<<16)|((68+148*br+29*q)<<8)|(66+155*br+34*q)
         }else if(skin){
           if(mask){
             const idx=this.muscleIDs[1-k-g>=k&&1-k-g>=g?a:k>g?b:c]
             mask[j]=idx
             if(cam.muscleKey&&idx===cam.muscleKey){
               pix[j]=0xff000000|((21+56*br)<<16)|((84+118*br)<<8)|(205+50*br);continue
             }
           }
           let t=.56+.62*br
           let m=pin?(aa+ab*k+ac*g)*.63:id===hover&&hover?.26:0
           let rr2=(rr+k*rb+g*rc)*t,gg2=(gg+k*gb+g*gc)*t,bb2=(bb+k*bB+g*bC)*t
           pix[j]=0xff000000|(Math.min(255,bb2+(30-bb2)*m)<<16)|(Math.min(255,gg2+(145-gg2)*m)<<8)|Math.min(255,rr2+(255-rr2)*m)
         }else if(pin){
           let m=aa+ab*k+ac*g
           pix[j]=0xff000000|((128+112*br-m*(100+58*br))<<16)|((104+132*br-m*(43+33*br))<<8)|(85+144*br+m*(105-79*br))
         }else if(tone===0)pix[j]=0xff000000|((128+112*br)<<16)|((104+132*br)<<8)|(85+144*br)
         else if(tone===1)pix[j]=0xff000000|((73+110*br)<<16)|((98+106*br)<<8)|(164+90*br)
         else pix[j]=0xff000000|((22+84*br)<<16)|((61+99*br)<<8)|(190+65*br)
       }
     }
   }
 }
}
if(typeof module!=='undefined')module.exports={Surface,regions,inspectZone,classify}
