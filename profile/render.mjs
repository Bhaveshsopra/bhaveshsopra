import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const config=JSON.parse(fs.readFileSync(path.join(root,'profile/config.json'),'utf8'));
const dir=path.join(root,'profile/cards');
fs.mkdirSync(dir,{recursive:true});
const font=fs.readFileSync(path.join(root,'profile/assets/mono.woff')).toString('base64');

const themes={
 dark:{bg:'#140A0B',border:'#2E1A1C',text:'#FBF3EC',muted:'#A98F8B',accent:'#FF5A5E',strong:'#E1141A',sq:['#24100F','#5A0D12','#9A1218','#E1141A','#FF5A5E'],surface:'#1B0D0E',portrait:['#4B161D','#731B25','#A52A33','#D4474B','#F06C70','#FFA09A','#FFD1C3']},
 light:{bg:'#FBF3EC',border:'#EAD3CC',text:'#1E0B0C',muted:'#7A5E5A',accent:'#9A0B10',strong:'#E1141A',sq:['#F1E2DD','#F7C6BF','#F08A80','#E1141A','#9A0B10'],surface:'#F7E9E3',portrait:['#74121C','#9A202A','#BB3541','#D95C63','#EB8585','#F3A7A4','#FAD3CC']},
};
const xml=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const rn=(n)=>{let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const safe=(s,max)=>String(s??'').length>max?String(s).slice(0,max-3)+'...':String(s??'');
const rect=(x,y,w,h,fill,rx=4,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const line=(x1,y1,x2,y2,stroke,w=1,extra='')=>`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${stroke}" stroke-width="${w}" fill="none" stroke-linecap="round" ${extra}/>`;
const circle=(x,y,r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const tx=(x,y,s,size,fill,extra='')=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" ${extra}>${xml(s)}</text>`;
const g=(body,klass='',delay=0)=>`<g class="${klass}" style="--d:${delay.toFixed(3)}s">${body}</g>`;
const square=(x,y,s,fill,rx=2,delay=null,klass='pop')=>delay===null?rect(x,y,s,s,fill,rx):g(rect(x,y,s,s,fill,rx),klass,delay);
const tag=(x,y,s,p)=>{let w=s.length*10+26;return rect(x,y,w,30,p.sq[0],7)+tx(x+13,y+20,s,15,p.muted)};
const label=(p,s='SAMPLE DATA',x=0,y=0)=>rect(x,y-20,s.length*10+24,28,p.surface,7,`stroke="${p.border}"`)+tx(x+12,y,s,14,p.muted,'letter-spacing=".7"');
const head=(p,title,x=36,y=55)=>square(x,y-17,13,p.strong,3)+tx(x+25,y,title,28,p.text,'font-weight="bold"');
const svg=(w,h,p,title,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${xml(title)}"><title>${xml(title)}</title><defs><style><![CDATA[
@font-face{font-family:GridMono;src:url(data:font/woff;base64,${font}) format('woff');font-display:swap}
text{font-family:GridMono, ui-monospace,monospace}
.pop,.drop,.flip,.draw,.fade,.trace{animation-duration:12s;animation-timing-function:cubic-bezier(.2,.65,.3,1);animation-iteration-count:infinite;animation-delay:var(--d,0s);transform-box:fill-box;transform-origin:center;animation-fill-mode:both}
.pop{animation-name:pop}.drop{animation-name:drop}.flip{animation-name:flip}.draw{animation-name:draw;transform-origin:left center}.fade{animation-name:fade}.trace{animation-name:trace;transform-origin:center top}
@keyframes pop{0%{opacity:0;transform:scale(.25)} 13%,83%{opacity:1;transform:scale(1)} 91%,100%{opacity:0;transform:scale(.3)}}
@keyframes drop{0%{opacity:0;transform:translateY(-22px)} 13%,83%{opacity:1;transform:translateY(0)} 91%,100%{opacity:0;transform:translateY(13px)}}
@keyframes flip{0%{opacity:0;transform:scaleX(.04)} 13%,83%{opacity:1;transform:scaleX(1)} 91%,100%{opacity:0;transform:scaleX(.04)}}
@keyframes draw{0%{opacity:0;transform:scaleX(0)} 13%,83%{opacity:1;transform:scaleX(1)} 91%,100%{opacity:0;transform:scaleX(0)}}
@keyframes trace{0%{opacity:0;transform:scaleY(0)} 13%,83%{opacity:1;transform:scaleY(1)} 91%,100%{opacity:0;transform:scaleY(0)}}
@keyframes fade{0%{opacity:0} 13%,83%{opacity:1} 91%,100%{opacity:0}}
@media(prefers-reduced-motion:reduce){.pop,.drop,.flip,.draw,.fade,.trace{animation:none!important;opacity:1!important;transform:none!important}}
]]></style></defs>${rect(.5,.5,w-1,h-1,p.bg,18,`stroke="${p.border}" stroke-width="1"`)}${body}</svg>`;

const pixel={
 A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],D:['11110','10001','10001','10001','10001','10001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],F:['11111','10000','10000','11110','10000','10000','10000'],G:['01111','10000','10000','10111','10001','10001','01111'],H:['10001','10001','10001','11111','10001','10001','10001'],I:['11111','00100','00100','00100','00100','00100','11111'],J:['00111','00010','00010','00010','10010','10010','01100'],K:['10001','10010','10100','11000','10100','10010','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],M:['10001','11011','10101','10101','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],Q:['01110','10001','10001','10001','10101','10010','01101'],R:['11110','10001','10001','11110','10100','10010','10001'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],V:['10001','10001','10001','10001','10001','01010','00100'],W:['10001','10001','10001','10101','10101','11011','10001'],X:['10001','10001','01010','00100','01010','10001','10001'],Y:['10001','10001','01010','00100','00100','00100','00100'],Z:['11111','00001','00010','00100','01000','10000','11111'],' ':['00000','00000','00000','00000','00000','00000','00000']
};
// Sampled portrait luminance grid, 40 x 40; -1 denotes background.
const avatarGrid=[[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,2,2,1,1,2,2,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,2,1,1,2,2,2,1,1,2,2,2,3,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,2,1,1,1,1,2,2,1,1,1,1,1,1,1,1,1,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,6,2,1,1,1,1,0,0,0,0,0,0,0,0,0,1,1,1,1,3,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,5,2,1,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,1,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,6,2,1,1,1,1,1,0,0,1,2,3,3,3,3,2,1,0,0,0,1,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,2,1,0,0,0,1,1,1,1,4,5,5,6,5,5,5,3,1,0,0,2,3,5,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,1,0,0,0,0,0,1,2,4,5,6,6,6,6,6,5,5,2,1,1,2,3,5,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,1,0,0,0,1,3,3,4,5,5,5,6,6,6,6,6,5,2,1,1,1,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,1,0,0,0,3,4,5,5,5,5,5,6,6,6,6,6,5,2,1,1,1,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,1,0,0,1,4,4,5,5,5,5,6,6,6,6,6,6,5,5,2,1,1,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,2,0,0,2,4,4,5,5,6,6,6,5,4,4,3,4,5,5,4,1,0,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,1,0,2,4,4,4,5,5,5,4,3,2,1,2,3,4,6,5,3,0,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,1,0,2,4,3,3,3,3,4,4,2,1,1,1,2,2,5,5,3,4,5,4,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,0,2,2,2,1,2,2,4,5,2,1,1,1,2,3,5,6,5,5,5,4,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,2,2,2,1,1,1,1,5,6,4,2,2,2,3,4,6,6,5,4,5,5,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,3,3,2,1,1,1,2,5,6,5,4,4,4,4,5,6,6,5,5,4,5,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,3,3,2,2,2,3,5,5,5,5,4,5,5,5,6,5,5,5,5,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,3,4,4,4,4,3,3,4,3,4,5,6,6,5,5,5,5,5,6,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,4,4,5,4,4,4,3,3,2,3,5,5,6,5,5,5,5,4,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,4,4,4,4,4,2,3,3,3,3,3,4,6,5,5,5,4,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,3,4,4,4,2,3,4,4,5,5,5,4,5,5,4,4,4,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,3,4,4,4,3,4,4,3,3,5,5,4,4,4,3,3,4,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,3,4,4,4,4,4,3,5,6,5,3,2,3,2,2,5,3,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,2,3,3,2,3,4,4,4,4,3,2,1,1,2,4,5,4,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,2,2,1,1,2,2,2,2,1,1,1,1,3,5,6,4,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,3,2,0,0,0,0,0,0,0,0,1,3,4,5,6,3,2,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,3,4,1,1,0,0,1,2,2,3,4,5,5,6,4,0,3,-1,-1,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,3,3,5,3,3,2,2,3,3,4,4,5,5,6,6,5,1,3,5,6,-1,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,3,3,2,3,4,3,3,4,4,4,5,5,5,6,6,5,3,3,4,6,6,-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,3,2,2,1,3,4,4,4,4,4,5,5,5,5,6,6,5,3,3,3,4,5,6,6,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,2,3,3,2,1,2,4,4,4,4,5,5,5,5,5,6,5,3,4,3,3,3,2,2,4,6,6,-1,-1],[-1,-1,-1,-1,-1,-1,-1,-1,-1,2,2,2,2,2,2,0,2,4,4,4,4,5,5,5,5,5,5,4,3,3,2,3,2,2,3,3,4,5,6,6],[-1,-1,-1,-1,-1,-1,-1,2,2,2,2,1,1,2,2,0,0,4,4,4,4,4,5,5,5,5,5,2,3,3,3,2,2,2,3,4,3,3,3,4],[-1,-1,-1,-1,-1,2,2,1,1,1,1,1,1,2,2,0,0,1,3,4,4,4,4,5,5,5,3,3,4,4,3,2,2,1,2,4,4,3,3,3],[-1,-1,-1,2,2,1,2,1,1,1,1,1,2,2,2,0,0,1,2,4,4,4,4,5,4,2,2,4,4,3,2,2,2,3,1,3,3,2,3,3],[-1,3,2,2,2,1,2,2,1,1,2,2,2,2,2,1,0,0,2,4,5,5,5,3,1,1,3,3,3,2,2,2,2,3,1,3,2,3,2,2]];
function avatarShade(x,y){return avatarGrid[y][x]}
function header(p){
 let b='';
 for(let y=0;y<40;y++)for(let x=0;x<40;x++){
  const s=avatarShade(x,y); b+=square(38+x*8.4,38+y*8.4,6.6,p.sq[0],1.6);
  if(s>=0)b+=square(38+x*8.4,38+y*8.4,6.6,p.portrait[s],1.5,(x+y)*.017,'pop');
 }
 b+=line(401,43,401,376,p.border,2);
 b+=tx(442,78,'//  GITHUB PROFILE',19,p.muted,'letter-spacing="2"');
 b+=circle(1210,70,6,p.strong);
 const name=String(config.displayName).toUpperCase().replace(/[^A-Z ]/g,'').slice(0,8)||'NAME';
 const width=name.length*6-1, cell=Math.min(17,Math.floor(747/width)), nx=442, ny=114;
 for(let r=0;r<7;r++)for(let c=0;c<width;c++){
  const char=name[Math.floor(c/6)],col=c%6, is=col<5&&pixel[char]?.[r]?.[col]==='1';
  const base=rn(1000+r*width+c)>.82?p.sq[1]:p.sq[0];
  b+=square(nx+c*cell,ny+r*cell,cell-3,base,2.5);
  if(is)b+=square(nx+c*cell,ny+r*cell,cell-3,p.sq[3+(rn(c+r*width)>.7?1:0)],2.5,c*.045+r*.016);
 }
 b+=tx(442,285,safe(config.role,47),30,p.text,'font-weight="bold"');
 b+=square(443,311,11,p.strong,2)+tx(466,323,config.location,19,p.muted);
 b+=tx(442,369,'$  hello, world_',21,p.accent);
 b+=tx(38,394,'40 × 40 · PIXEL PORTRAIT',13,p.muted,'letter-spacing="1.5"');
 return svg(1280,420,p,'Bhavesh, animated pixel profile header',b);
}
function about(p){
 let b=head(p,'git log --graph')+tx(1242,55,'ABOUT / PLACEHOLDER',16,p.muted,'text-anchor="end"');
 b+=line(50,101,50,300,p.sq[1],3);
 config.about.slice(0,4).forEach((a,i)=>{
  let y=106+i*67,d=i*.23;
  let row=circle(50,y,9,p.bg,`stroke="${p.strong}" stroke-width="3"`)+circle(50,y,3,p.strong);
  let hash=crypto.createHash('sha1').update(a.message).digest('hex').slice(0,7);
  row+=tx(80,y+7,hash,18,p.accent)+tx(195,y+7,safe(a.message,57),22,p.text)+tx(1242,y+7,a.date,17,p.muted,'text-anchor="end"');
  if(i===0)row+=tx(195,y+32,'(HEAD -> main)',15,p.accent);
  if(i<3)b+=g(line(50,y,50,y+67,p.strong,3),'trace',d);
  b+=g(row,'fade',d);
 });
 return svg(1280,354,p,'Example git log About Me entries',b);
}
const icons={
 HTML:'<path d="M-22 -25H22L18 21 0 27-18 21Z M-12 -12H12 M-11 0H11L9 11 0 15-9 11" />',
 CSS:'<path d="M-22 -25H22L18 21 0 27-18 21Z M-12 -12H12L10 0H-6 M10 0L8 12 0 15-9 11"/>',
 JavaScript:'<path d="M-23 -23H23V23H-23Z M0 -9V12Q0 20-10 16 M17 -7Q6 -15 7 -2L16 4Q22 9 16 15Q10 20 4 13"/>',
 Python:'<path d="M-18 0V-15Q-18 -23 -9 -23H9Q18 -23 18 -15V0H-3 M18 0V15Q18 23 9 23H-9Q-18 23-18 15V0H3 M-9 -15h1 M9 15h1"/>',
 Git:'<path d="M0 -27 27 0 0 27-27 0Z M-8 -9 9 8 M-8 -9V12"/><circle cx="-8" cy="-9" r="4"/><circle cx="9" cy="8" r="4"/><circle cx="-8" cy="12" r="4"/>',
 GitHub:'<path d="M-13 19C-23 13-25 -3-17 -13L-18 -23-7 -18Q0 -20 8 -18L18 -23 17 -12Q28 1 15 17 M-13 20V25 M13 19V25 M-4 24Q-5 12-16 14"/>',
 'VS Code':'<path d="M-24 -13 -10 0 -24 13 -16 20 0 6 16 25 25 20V-20L16 -25 0 -6-16 -20Z M16 -13 5 0 16 13Z"/>',
 React:'<ellipse rx="28" ry="10"/><ellipse rx="28" ry="10" transform="rotate(60)"/><ellipse rx="28" ry="10" transform="rotate(120)"/><circle r="3"/>',
 LinkedIn:'<rect x="-24" y="-24" width="48" height="48" rx="5"/><path d="M-11 -6V15 M0 15V-6H8Q16 -6 16 3V15 M-11 -14h.1"/>',
 Instagram:'<rect x="-24" y="-24" width="48" height="48" rx="12"/><circle r="11"/><circle cx="15" cy="-15" r="2"/>',
 Email:'<rect x="-26" y="-18" width="52" height="36" rx="4"/><path d="M-25 -17 0 3 25 -17"/>'
};
const icon=(name,x,y,color,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})" stroke="${color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none">${icons[name]||'<path d="M-22 -13 -8 0-22 13 M5 16H25"/>'}</g>`;
function stack(p){
 let b=head(p,'Tech stack')+tx(1242,55,'EXAMPLE TOOLS',16,p.muted,'text-anchor="end"'), tools=config.stack.slice(0,16);
 tools.forEach((name,i)=>{
  let x=36+(i%8)*152,y=86+Math.floor(i/8)*130;
  let c=rect(x,y,143,116,p.surface,11,`stroke="${p.border}"`)+icon(name,x+71.5,y+43,p.accent,.9)+tx(x+71.5,y+95,safe(name,13),17,p.text,'text-anchor="middle"');
  b+=g(c,'flip',i*.13);
 });
 return svg(1280,102+Math.ceil(Math.max(1,tools.length)/8)*130,p,'Example animated technology stack',b);
}
const metrics=[['Commits',426],['PRs',38],['Issues',21],['Stars',84],['Repos',12]];
function stats(p){
 let b=head(p,'Contribution stats',26,53)+label(p,'SAMPLE DATA',477,87);
 const max=11;
 b+=line(28,289,602,289,p.border,2);
 metrics.forEach(([name,n],i)=>{
  const x=44+i*117, cx=x+39, count=Math.max(1,Math.round(Math.log(n+1)/Math.log(427)*max)),step=14.5;
  for(let j=0;j<max;j++)b+=rect(x,276-j*step,78,11,p.sq[0],3);
  for(let j=0;j<count;j++)b+=g(rect(x,276-j*step,78,11,p.sq[2+Math.min(2,Math.floor(j/3))],3),'drop',i*.12+j*.06);
  b+=g(tx(cx,265-count*step,n,26,p.text,'text-anchor="middle" font-weight="bold"'),'fade',.9+i*.12);
  b+=tx(cx,320,name,17,p.muted,'text-anchor="middle"');
 });
 return svg(630,350,p,'Sample GitHub statistics: commits, pull requests, issues, stars and repos',b);
}
const langs=[['JavaScript',42,'#e9c74d'],['Python',27,'#719fe0'],['HTML',16,'#e46b4d'],['CSS',10,'#ae88e9'],['Other',5,'#82969b']];
function languages(p){
 let b=head(p,'Languages',26,53)+label(p,'SAMPLE DATA',477,87);
 let col=[];langs.forEach(([n,v,c])=>{for(let j=0;j<v;j++)col.push(c)});
 for(let i=0;i<100;i++){
  const x=32+i%10*21,y=106+Math.floor(i/10)*21;
  b+=square(x,y,17,p.sq[0],3)+square(x,y,17,col[i],3,i*.017);
 }
 langs.forEach(([name,v,c],i)=>{
  let y=124+i*42;
  b+=g(square(273,y-15,15,c,3)+tx(300,y,name,19,p.text)+tx(596,y,v+'%',20,p.text,'text-anchor="end" font-weight="bold"'),'fade',i*.18);
 });
 return svg(630,350,p,'Sample programming language percentages',b);
}
function streak(p){
 let b=head(p,'Contribution activity')+label(p,'SAMPLE DATA',1122,54);
 const x0=72,y0=109,step=16.4,months=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
 months.forEach((m,i)=>b+=tx(x0+Math.round(i*4.4)*step,95,m,14,p.muted));
 ['Mon','Wed','Fri'].forEach((m,i)=>b+=tx(26,y0+22+i*step*2,m,13,p.muted));
 let total=0;
 for(let week=0;week<53;week++)for(let day=0;day<7;day++){
  const n=week*7+day, r=rn(n+91), level=r<.53?0:r<.72?1:r<.86?2:r<.95?3:4;
  const x=x0+week*step,y=y0+day*step;
  b+=square(x,y,13,p.sq[0],2.5);
  if(level>0)b+=square(x,y,13,p.sq[level],2.5,(week+day)*.027);
  // Highlight an illustrative 19-day streak (not user stats).
  if(n>=197&&n<216)b+=g(rect(x,y,13,13,p.sq[4],2.5),'pop',1.5+(n-197)*.06);
 }
 b+=tx(x0,253,'Less',14,p.muted);
 p.sq.forEach((c,i)=>b+=square(122+i*19,239,14,c,2.5));
 b+=tx(223,253,'More',14,p.muted);
 b+=line(964,87,964,260,p.border,2);
 [['TOTAL CONTRIBUTIONS','426'],['CURRENT STREAK','7 days'],['LONGEST STREAK','19 days']].forEach(([n,v],i)=>{
  let y=111+i*60;
  b+=tx(990,y,n,13,p.muted,'letter-spacing=".4"')+g(tx(990,y+27,v,25,p.text,'font-weight="bold"'),'fade',.5+i*.25);
 });
 b+=tx(990,282,'Illustrative year',13,p.muted);
 return svg(1280,303,p,'Sample annual calendar and contribution streak',b);
}
function heading(p){return svg(1280,75,p,'Featured projects',g(head(p,'Featured projects',36,48)+tx(1242,48,'PLACEHOLDERS',16,p.muted,'text-anchor="end"'),'fade',.2))}
function project(p,project){
 let b=g(icon('repo',45,47,p.accent,.55)+tx(77,54,safe(project.name,30),26,p.text,'font-weight="bold"')+tx(600,52,'REPO',15,p.muted,'text-anchor="end"'),'fade',.1);
 b+=g(tx(28,96,safe(project.description,49),19,p.muted),'fade',.25);
 let color=langs.find(l=>l[0]===project.language)?.[2]||p.accent;
 b+=square(28,125,13,color,3)+tx(50,137,project.language,16,p.text);
 let x=28;
 for(const t of project.tags){b+=g(tag(x,156,safe(t,20),p),'pop',.5+x*.002);x+=t.length*10+36}
 b+=tx(598,180,'↗',24,p.accent,'text-anchor="end"');
 return svg(630,208,p,'Placeholder repository '+project.name,b);
}
function linkCard(p,name){
 let b=icon(name,46,41,p.accent,.58)+tx(87,49,name,23,p.text,'font-weight="bold"')+tx(269,49,'↗',20,p.muted,'text-anchor="end"');
 return svg(295,82,p,name+' link placeholder',g(b,'flip',.2));
}
function footer(p){
 let b=tx(34,56,'$',27,p.accent,'font-weight="bold"')+tx(63,56,'git push origin main',24,p.text);
 b+=line(410,20,410,75,p.border,2);
 for(let i=0;i<23;i++)b+=square(442+i*18,30,14,p.sq[0],2)+square(442+i*18,30,14,p.sq[3+(i%3===0?1:0)],2,i*.068);
 b+=g(tx(1242,56,'Everything up-to-date',22,p.text,'text-anchor="end"'),'fade',1.7);
 return svg(1280,94,p,'Terminal push animation',b);
}
const specs=[['header',header,'Profile header'],['about',about,'About me'],['stack',stack,'Technology stack'],['stats',stats,'Sample stats'],['languages',languages,'Sample languages'],['streak',streak,'Sample contribution streak'],['projects',heading,'Featured projects']];
config.projects.slice(0,4).forEach((v,i)=>specs.push(['project-'+(i+1),p=>project(p,v),v.name,v.url]));
Object.keys(config.links).forEach(n=>specs.push(['link-'+n.toLowerCase(),p=>linkCard(p,n),n,config.links[n]]));
specs.push(['footer',footer,'Git push terminal']);
const output=new Map();
for(const [id,fn,alt] of specs)for(const [theme,p] of Object.entries(themes)){
 const code=fn(p),filename=id+'-'+theme+'.svg';fs.writeFileSync(path.join(dir,filename),code);output.set(filename,code);
}
function picture(id,alt,width='100%',url=''){
 const pic=`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${id}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="profile/cards/${id}-light.svg"><img src="profile/cards/${id}-dark.svg" alt="${xml(alt)}" width="${width}"></picture>`;
 return url?`<a href="${xml(url)}">${pic}</a>`:pic;
}
let readme='<!-- Interface preview: example data and project details are placeholders. -->\n<div align="center">\n\n';
for(const [id,fn,alt,url] of specs){
 if(id==='stats'||id==='project-1'||id==='project-3'||id==='link-github')readme+='\n';
 let w=id==='stats'||id==='languages'||id.startsWith('project-')?'49%':id.startsWith('link-')?'23%':'100%';
 readme+=picture(id,alt,w,url)+(id==='stats'||id==='project-1'||id==='project-3'||(id.startsWith('link-')&&id!=='link-email')?'\n':'\n\n');
}
readme+='</div>\n';
fs.writeFileSync(path.join(root,'README.md'),readme);
const uri=s=>'data:image/svg+xml;base64,'+Buffer.from(s).toString('base64');
const cards=specs.map(([id,fn,alt,url])=>{
 const classes=id==='stats'||id==='languages'||id.startsWith('project-')?'half':id.startsWith('link-')?'quarter':'full';
 const img=`<img class="card" alt="${xml(alt)}" data-dark="${uri(output.get(id+'-dark.svg'))}" data-light="${uri(output.get(id+'-light.svg'))}" src="${uri(output.get(id+'-dark.svg'))}">`;
 return `<div class="slot ${classes}">${url?`<a href="${xml(url)}">${img}</a>`:img}</div>`;
}).join('');
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>Bhavesh — profile preview</title><style>
:root{color-scheme:dark;--page:#0d1117;--panel:#161b22;--outline:#30363d;--text:#e6edf3;--muted:#9198a1;--selected:#282f38;--accent:#ff5a5e}html[data-theme=light]{color-scheme:light;--page:#fff;--panel:#f6f8fa;--outline:#d0d7de;--text:#1f2328;--muted:#656d76;--selected:#fff;--accent:#9a0b10}*{box-sizing:border-box}body{margin:0;background:var(--page);color:var(--text);font-family:system-ui,sans-serif}.bar{position:sticky;top:0;z-index:2;background:var(--panel);border-bottom:1px solid var(--outline)}.bar-inner{max-width:1000px;padding:13px 22px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:12px}.brand{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:650}.brand-dot{width:13px;height:13px;border-radius:3px;background:var(--accent);box-shadow:5px 5px 0 color-mix(in srgb,var(--accent) 40%,transparent)}.sub{font-weight:400;color:var(--muted);font-size:12px;margin-left:7px}.controls{display:flex;gap:4px;padding:3px;border:1px solid var(--outline);border-radius:8px;background:var(--page)}button{background:none;color:var(--muted);border:1px solid transparent;padding:6px 11px;font:600 12px system-ui;border-radius:5px;cursor:pointer;white-space:nowrap}button[aria-pressed=true]{background:var(--selected);color:var(--text);border-color:var(--outline)}button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}.wrap{max-width:944px;margin:0 auto;padding:22px 24px 48px}.meta{display:flex;justify-content:space-between;align-items:center;color:var(--muted);font-size:12px;margin:0 0 13px}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.slot.full{grid-column:span 4}.slot.half{grid-column:span 2}.slot.quarter{grid-column:span 1}.card{display:block;width:100%;height:auto}.note{font-size:12px;color:var(--muted);text-align:center;margin-top:20px}@media(max-width:600px){.bar-inner{padding:10px 8px}.sub{display:none}.wrap{padding:14px 10px}.grid{gap:6px}.slot.half{grid-column:span 4}.slot.quarter{grid-column:span 2}.meta{font-size:11px}button{padding:6px 9px}}
</style></head><body><header class="bar"><div class="bar-inner"><div class="brand"><span class="brand-dot"></span>Profile preview <span class="sub">/ BHAVESH</span></div><div class="controls" aria-label="Theme"><button type="button" id="dark" aria-pressed="true">Dark</button><button type="button" id="light" aria-pressed="false">Light</button></div></div></header><main class="wrap"><div class="meta"><span>README · Animated SVG</span><span>Design preview · Sample data</span></div><div class="grid">${cards}</div><p class="note">Concept preview. Avatar, about, stack, statistics, projects and links are placeholders.</p></main><script>
function theme(mode){document.documentElement.dataset.theme=mode;document.querySelectorAll('.card').forEach(img=>img.src=img.dataset[mode]);for(const id of ['dark','light'])document.getElementById(id).setAttribute('aria-pressed',String(id===mode));}
for(const id of ['dark','light'])document.getElementById(id).addEventListener('click',()=>theme(id));
</script></body></html>`;
fs.writeFileSync(path.join(root,'preview.html'),html);
console.log('Rendered '+output.size+' SVGs, README.md and preview.html');
