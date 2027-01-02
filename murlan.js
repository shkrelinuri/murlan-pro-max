import*as nodeCrypto from"node:crypto";
const require=()=>nodeCrypto;
var De=Object.create;var he=Object.defineProperty;var Ue=Object.getOwnPropertyDescriptor;var Fe=Object.getOwnPropertyNames;var qe=Object.getPrototypeOf,Ce=Object.prototype.hasOwnProperty;var ye=(i=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(i,{get:(c,m)=>(typeof require<"u"?require:c)[m]}):i)(function(i){if(typeof require<"u")return require.
apply(this,arguments);throw Error('Dynamic require of "'+i+'" is not supported')});var Q=(i,c)=>()=>{try{return c||i((c={exports:{}}).exports,c),c.exports}catch(m){throw c=0,m}};var ze=(i,c,m,A)=>{if(c&&typeof c=="object"||typeof c=="function")for(let R of Fe(c))!Ce.call(i,R)&&R!==m&&he(i,R,{get:()=>c[R],enumerable:!(A=Ue(c,R))||A.enumerable});
return i};var Je=(i,c,m)=>(m=i!=null?De(qe(i)):{},ze(c||!i||!i.__esModule?he(m,"default",{value:i,enumerable:!0}):m,i));var oe=Q((dt,se)=>{var je=(()=>{let i={11:"J",12:"Q",13:"K",14:"A",15:"2",16:"JOKER",17:"JOKER"},c=["S","C","D","H"],m=16,A=17,R=(l,p)=>({id:"".concat(l).concat(
p),value:l,suit:p}),B=l=>i[l]||String(l);function q(){let l=[];for(let p=3;p<=15;p++)for(let k of c)l.push(R(p,k));return[...l,R(m,"J"),R(A,"J")]}let O=l=>[...l].
sort((p,k)=>p.value-k.value||c.indexOf(p.suit)-c.indexOf(k.suit));function S(l){if(l.length<5||l.some(I=>I>=m)||new Set(l).size!==l.length)return null;let p=l.includes(
15),k=l.map(I=>I===15?2:I===14&&p?1:I).sort((I,o)=>I-o);return k[k.length-1]-k[0]===k.length-1?k[k.length-1]:null}function C(l){let p=l.map(I=>I.value);if(!p.length)
return null;if(p.every(I=>I===p[0]))return p.length<=4?{kind:"group",size:p.length,top:p[0]}:null;let k=S(p);return k?{kind:"scale",size:p.length,top:k}:null}let x=l=>l.
kind==="group"&&l.size===4;function X(l,p){return!p||x(l)&&!x(p)?!0:l.kind===p.kind&&l.size===p.size&&l.top>p.top}return{deck:q,card:R,name:B,sort:O,read:C,beats:X,
isFour:x,SUITS:c,BLACK_JOKER:m,RED_JOKER:A}})();typeof se<"u"&&(se.exports=je)});var ge=Q((pt,ie)=>{var He=(()=>{let i=typeof Rules<"u"?Rules:oe(),c=[11,21,31,41,51],m=[3,2,1,0],A="3S",R=[3,0],B=14,q={target:21,swap:!0,teams:!1,players:4},O=n=>n.
settings.players===2,S=n=>O(n)?[0,2]:[0,1,2,3],C=n=>O(n)?R:m,x=n=>JSON.parse(JSON.stringify(n)),X=n=>n.players.map((d,r)=>r).filter(d=>n.players[d].hand.length>
0);function l(n,d){let r=[...n];for(let y=r.length-1;y>0;y--){let L=Math.floor(d()*(y+1));[r[y],r[L]]=[r[L],r[y]]}return r}function p(n={},d=Math.random){let r={
...q,...n},y={settings:r,target:r.target,round:0,dealer:Math.floor(d()*4),winners:[],players:[0,1,2,3].map(()=>({hand:[],score:0})),out:[],phase:"end"};return k(
y,d)}function k(n,d=Math.random){let r=x(n),y=r.out;r.round+=1,r.dealer=(r.dealer+1)%4;for(let f of r.players)f.hand=[];let L=[1,2,3,4].map(f=>(r.dealer+f)%4).filter(
f=>S(r).includes(f)),g=l(i.deck(),d);(O(r)?g.slice(0,B*2):g).forEach((f,h)=>r.players[L[h%L.length]].hand.push(f));for(let f of r.players)f.hand=i.sort(f.hand);
if(Object.assign(r,{phase:"play",table:null,by:null,passed:[],out:[],used:[],last:[null,null,null,null],mustOpen:!1,swap:null,raised:!1,log:[],dealt:r.players.map(
f=>f.hand)}),r.round===1)return r.opening=O(r)?i.sort(r.players.flatMap(f=>f.hand))[0].id:A,r.turn=r.players.findIndex(f=>f.hand.some(h=>h.id===r.opening)),r.mustOpen=
!0,r;let E=y[0],z=y[y.length-1];if(r.turn=z,!r.settings.swap)return r;let Y=r.players[z].hand;if(Y.filter(f=>f.value>=i.BLACK_JOKER).length===2)return r.swap={winner:E,
loser:z,jokers:!0},r.turn=E,r;let F=Y.pop();return r.players[E].hand=i.sort([...r.players[E].hand,F]),r.swap={winner:E,loser:z,given:F,back:null},r.phase="swap",
r}function I(n){let d=n.players[n.swap.winner].hand.filter(y=>y.id!==n.swap.given.id||y.value<=10),r=d.filter(y=>y.value<=10);return r.length?r:d.slice(0,1)}function o(n,d){
if(n.phase!=="swap")return{error:"notNow"};if(!I(n).some(E=>E.id===d))return{error:"notReturnable"};let r=x(n),{winner:y,loser:L}=r.swap,g=r.players[y].hand.find(
E=>E.id===d);return r.players[y].hand=r.players[y].hand.filter(E=>E.id!==d),r.players[L].hand=i.sort([...r.players[L].hand,g]),r.swap.back=g,r.dealt=r.players.map(
E=>E.hand),r.phase="play",r}function D(n,d,r){if(n.phase!=="play"||n.turn!==d)return"notYourTurn";let y=n.players[d].hand.filter(E=>r.includes(E.id));if(!r.length||
y.length!==r.length||new Set(r).size!==r.length)return"notYourCards";let L=i.read(y);if(!L)return"noCombination";if(n.mustOpen&&!r.includes(n.opening||A))return"\
mustOpen";let g=n.table&&i.read(n.table);return i.beats(L,g)?null:L.kind===g.kind&&L.size===g.size?"tooLow":"wrongKind"}function j(n,d,r){let y=D(n,d,r);if(y)return{
error:y};let L=x(n),g=L.players[d],E=g.hand.filter(z=>r.includes(z.id));return g.hand=g.hand.filter(z=>!r.includes(z.id)),Object.assign(L,{table:E,by:d,mustOpen:!1}),
L.used.push(...E),L.last[d]=E,L.log?.push({seat:d,cards:E}),g.hand.length||L.out.push(d),s(L)}function U(n,d){if(n.phase!=="play"||n.turn!==d)return{error:"notY\
ourTurn"};if(!n.table)return{error:"mustLead"};let r=x(n);return r.passed.push(d),r.last[d]="pass",r.log?.push({seat:d,cards:null}),s(r)}function s(n){let d=X(n);
if(d.length===1)return M(n,d[0]);for(let y=1;y<=4;y++){let L=(n.turn+y)%4;if(L!==n.by&&d.includes(L)&&!n.passed.includes(L))return n.turn=L,n}let r=n.by;for(;!d.
includes(r);)r=(r+1)%4;return n.log?.push(null),Object.assign(n,{turn:r,table:null,passed:[],last:[null,null,null,null]}),n}let u=(n,d)=>n.settings.teams?(d+2)%
4:null,w=(n,d)=>n.players[d].score+(n.settings.teams?n.players[(d+2)%4].score:0);function M(n,d){n.out.push(d),n.out.forEach((g,E)=>{n.players[g].score+=C(n)[E]});
let r=n.players.map((g,E)=>E).filter(g=>w(n,g)>=n.target),y=n.settings.teams?new Set(r.map(g=>g%2)).size:r.length,L=c.find(g=>g>n.target);if(n.phase="end",y===1||
y>1&&!L){let g=Math.max(...r.map(E=>w(n,E)));n.winners=n.settings.teams?r.filter(E=>w(n,E)===g):r,n.phase="over"}else y>1&&Object.assign(n,{target:L,raised:!0});
return n}function b(n,d){return{seat:d,hand:n.players[d].hand,counts:n.players.map(r=>r.hand.length),scores:n.players.map(r=>r.score),table:n.table,by:n.by,passed:n.
passed,used:n.used,mustOpen:n.mustOpen,opening:parseInt(n.opening||A,10),out:n.out,partner:u(n,d)}}return{start:p,deal:k,giveBack:o,returnable:I,check:D,play:j,
pass:U,active:X,seen:b,partner:u,total:w,seats:S,isDuel:O,points:C,TARGETS:c,POINTS:m}})();typeof ie<"u"&&(ie.exports=He)});var Ee=Q((ht,le)=>{var Pe=(()=>{let i=typeof Rules<"u"?Rules:oe(),c=[3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],m=[0,14,15,3,4,5,6,7,8,9,10,11,12,13,14],A=s=>{let u=new Array(
18).fill(0);for(let w of s)u[w.value]++;return u},R=s=>s.reduce((u,w)=>u+w,0);function B(s,u){let w=[],M=b=>{i.beats(b,u)&&w.push(b)};for(let b of c)for(let n=1;n<=
s[b];n++)M({kind:"group",size:n,top:b,values:new Array(n).fill(b)});if(!u||u.kind==="scale")for(let b=1;b<=10;b++)for(let n=b;n<=Math.min(14,b+12)&&s[m[n]];n++)
n-b>=4&&M({kind:"scale",size:n-b+1,top:n,values:m.slice(b,n+1)});return w}let q=(s,u)=>{let w=s.slice();for(let M of u.values)w[M]--;return w};function O(s,u){let w=(u-
3)/14;return s===4?-.55-w*.2:s===1?1.05-1.45*w**2.2:s===2?1-1.35*((u-3)/12)**1.7:.75-.9*((u-3)/12)**1.4}let S=(s,u)=>.62-(s-5)*.07-.35*(u/14);function C(s,u=1){
let w=0;for(let b of c)s[b]&&(w+=O(s[b],b));if(!u)return w;let M=w;for(let b=1;b<=10;b++){let n=0;for(let d=b;d<=Math.min(14,b+12);d++){let r=m[d];if(!s[r])break;
if(n+=(s[r]>1?O(s[r]-1,r):0)-O(s[r],r),d-b<4)continue;let y=M+n+S(d-b+1,d);y<w-.01&&(w=y)}}return w}function x(s,u){return B(u,s).length===0}function X(s){return i.
isFour(s)?1:s.kind==="scale"?.6+.4*(s.top/14):s.size===1?((s.top-3)/14)**2:((s.top-3)/12)**(s.size===2?1.5:1)}function l(s,u,w,M,b,n=0){let d=B(s,u);if(!d.length)
return null;let r=R(s),y=d.find(F=>F.values.length===r);if(y)return y;let L=[1,2,3].map(F=>w[(M+F)%4]).filter(Boolean),g=Math.min(...L),E=g<=1?1.5:g<=3?.8:g<=5?
.35:0,z=null,Y=u?C(s)+.12+n+E*.35:1/0;for(let F of d){let f=q(s,F),h=b&&r-F.values.length<=8&&x(F,b),v=C(f)-(.35+E*.55)*(h?1.15:X(F));h&&B(f,null).some(N=>N.values.
length===r-F.values.length)&&(v-=10),!u&&g<=1&&F.size===1&&F.kind==="group"&&(v+=1.2-X(F)),!u&&F.values.length===g&&(v+=.25),i.isFour(F)&&E<.8&&r>8&&(v+=.35),v<
Y&&(z=F,Y=v)}return z}function p(s,u,w){let M=B(s,u).filter(b=>!i.isFour(b)||w()<.3);return!M.length||u&&w()<.25?u?null:B(s,null)[0]:(M.sort((b,n)=>b.top-n.top||
n.size-b.size),M[Math.floor(w()**2*Math.min(M.length,5))])}function k(s,u,w,M,b,n,d){let r=s.map(R),y=new Array(18).fill(0);for(let g of s)for(let E of c)y[E]+=
g[E];let L=n.slice();for(let g=0;g<400;g++){if(L.includes(d))return 3-L.indexOf(d);if([0,1,2,3].filter(f=>r[f]).length===1)return 0;let z=-1;for(let f=0;f<4;f++){
let h=(u+f)%4;if(r[h]&&h!==M&&!b.includes(h)){z=h;break}}if(z<0){for(u=M;!r[u];)u=(u+1)%4;w=null,M=-1,b=[],z=u}let Y=y.slice();for(let f of c)Y[f]-=s[z][f];let F=l(
s[z],w,r,z,Y);if(F){s[z]=q(s[z],F);for(let f of F.values)y[f]--;r[z]-=F.values.length,w=F,M=z,r[z]||L.push(z)}else b=[...b,z];u=(z+1)%4}return 1}function I(s,u,w,M,b,n,d){
let{seat:r}=s,y=B(u,w);if(s.mustOpen&&(y=y.filter(N=>N.values.includes(s.opening))),y.length+(w?1:0)<2)return y[0]||null;let L=R(u),g=y.find(N=>N.values.length===
L);if(g)return g;let E=l(u,w,M,r,b),z=y.map(N=>({m:N,score:C(q(u,N))-.4*X(N)})).sort((N,P)=>N.score-P.score).slice(0,5).map(N=>N.m),Y=[...new Set([...z,...E&&y.
includes(E)?[E]:[]])];E&&!Y.some(N=>o(N,E))&&y.some(N=>o(N,E))&&Y.push(E),w&&Y.push(null);let F=c.flatMap(N=>new Array(b[N]).fill(N)),f=Y.map(N=>N===E||N&&E&&o(
N,E)?.6:0),h=Date.now()+d.ms,v=0;for(;v<d.deals&&(v<4||Date.now()<h);){for(let J=F.length-1;J>0;J--){let G=Math.floor(n()*(J+1));[F[J],F[G]]=[F[G],F[J]]}let N=0,
P=[0,1,2,3].map(J=>{if(J===r)return u;let G=new Array(18).fill(0);for(let W=0;W<M[J];W++)G[F[N++]]++;return G});Y.forEach((J,G)=>{let W=P.map(V=>V.slice());J?(W[r]=
q(u,J),f[G]+=k(W,(r+1)%4,J,r,s.passed,s.out,r)):f[G]+=k(W,(r+1)%4,w,s.by,[...s.passed,r],s.out,r)}),v++}return Y[f.indexOf(Math.max(...f))]}let o=(s,u)=>s.kind===
u.kind&&s.size===u.size&&s.top===u.top;function D(s,u="medium",w=Math.random,M={ms:220,deals:40},b=0){let n=A(s.hand),d=s.table&&i.read(s.table),r=A(i.deck());for(let g of[
...s.used,...s.hand])r[g.value]--;let y;if(u==="hard"?y=I(s,n,d,s.counts,r,w,M):s.mustOpen?y=B(n,null).filter(g=>g.values.includes(s.opening)).sort((g,E)=>C(q(n,
g))-C(q(n,E)))[0]:y=u==="easy"?p(n,d,w):l(n,d,s.counts,s.seat,r,b),!y||d&&s.partner!=null&&s.by===s.partner&&y.values.length<s.hand.length&&!(d.kind==="group"&&
d.size<3&&d.top<=9&&y.top<=12&&s.counts[s.partner]>3))return null;let L=y.values.reduce((g,E)=>({...g,[E]:(g[E]||0)+1}),{});return s.hand.filter(g=>L[g.value]-- >
0).map(g=>g.id)}function j(s,u){let w=A(s);return u.map(M=>({c:M,left:C(q(w,{values:[M.value]}))})).sort((M,b)=>M.left-b.left)[0].c.id}function U(s){let u=A(s.hand),
w=B(u,s.table&&i.read(s.table));return s.mustOpen&&(w=w.filter(M=>M.values.includes(s.opening))),w.length}return{choose:D,giveBack:j,options:U}})();typeof le<"u"&&
(le.exports=Pe)});var ue=Q((yt,ae)=>{var Ge=(()=>{let c=["kar","kari","karin","karit","mut","muti","mutin","mutit","qi","qir","qire","qiva","dick","cock","fag","robt","ropt"],m=[
"pidh","qifsh","qirj","byth","kurv","lavir","peder","pederast","ropqi","robqi","rrotkar","trapkar","fuck","shit","bitch","cunt","nigg","faggot","whore","asshol",
"motherf"],A={0:"o",1:"i",3:"e",4:"a",5:"s",7:"t","@":"a",$:"s","!":"i"},R=O=>O.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[013457@$!]/g,
S=>A[S]).replace(/[^a-z]/g,"").replace(/(.)\1{2,}/g,"$1"),B=O=>{let S=R(O),C=S.replace(/(.)\1+/g,"$1");return[S,C].some(x=>c.includes(x)||m.some(X=>x.startsWith(
X)))};function q(O){return[...String(O??"").normalize("NFC").replace(/[\p{C}\p{Zl}\p{Zp}]/gu," ").replace(/\p{M}{3,}/gu,"").replace(/\s+/g," ").trim()].slice(0,
80).join("").replace(/(https?:\/\/|www\.)\S+|\b[\w-]+\.(com|net|org|al|io|me|ru|link|app|xyz|info)\b\S*/gi,"•••").split(" ").map(C=>B(C)?"•••":C).join(
" ")}return{clean:q,LONGEST:80}})();typeof ae<"u"&&(ae.exports=Ge)});var me=Q((gt,ne)=>{var We=(()=>{let i=typeof ne<"u",c=i?ge():Game,m=i?Ee():Bot,A=i?ue():Words,R={gone:2e3,bot:900,hand:12e3,open:15e3},B=[["Noel",12],["Ajla",1],
["Ergi",2],["Dea",6]],q=8;function O(x={}){return{target:[11,21,31,51].includes(x?.target)?x.target:21,teams:x?.teams===!0&&x?.players!==2,players:x?.players===
2?2:4,swap:x?.swap!==!1,seconds:[10,20,30].includes(x?.seconds)?x.seconds:20}}function S(x={}){let X=String(x?.name||"").trim().replace(/\s+/g," ");return{name:/^[\p{L}\p{N}_ ]{3,16}$/u.
test(X)?X:"",avatar:Number.isInteger(x?.avatar)&&x.avatar>=0&&x.avatar<16?x.avatar:5}}function C({code:x,options:X,open:l=!1,random:p=Math.random,now:k=Date.now(),
saved:I=null}){let o=I||{code:x,options:O(X),open:l,seats:[null,null,null,null],match:null,due:l?k+R.open:null,said:[null,null,null,null],saidAt:[0,0,0,0],lines:[],
ready:[]},D=f=>o.seats.findIndex(h=>h&&h.key===f),j=()=>o.seats.filter(f=>f&&f.key),U=o.options.players===2?[0,2]:[0,2,1,3],s=()=>o.seats.findIndex(f=>f&&f.key&&
f.here),u=()=>!!o.match&&o.match.phase!=="over";function w(f,h,v){let N=D(f);if(N>=0)return Object.assign(o.seats[N],{here:!0,missed:0,...u()?{}:S(h)}),u()&&g(v),
{ok:!0};if(u())return{error:"started"};o.match&&M();let P=U.find(J=>!o.seats[J])??U.find(J=>!o.seats[J].here);return P===void 0?{error:"full"}:(o.seats[P]={key:f,
...S(h),id:h?.id||null,here:!0,missed:0},o.open&&j().length===U.length&&r(v),{ok:!0})}function M(){o.match=null,o.seats=o.seats.map(f=>f&&f.key&&f.here?f:null)}
function b(f,h){let v=D(f);if(!(v<0)){if(!u()&&o.open){o.seats[v]=null;return}o.seats[v].here=!1,u()&&g(h)}}function n(f,h){let v=D(f);v<0||(u()?(o.seats[v]={...d(
v),key:null},g(h)):o.seats[v]=null)}function d(f){let h=o.seats.filter((P,J)=>P&&J!==f).map(P=>P.name),[v,N]=B.find(([P])=>!h.includes(P));return{key:null,name:v,
avatar:N,here:!0,missed:0,bot:!0}}function r(f){for(let h of U)o.seats[h]||(o.seats[h]=d(h));o.match=c.start(o.options,p),o.ready=[],g(f)}function y(f,h){return u()?
{error:"started"}:D(f)!==s()?{error:"notHost"}:(o.match&&M(),r(h),{ok:!0})}let L=()=>o.match.phase==="swap"?o.match.swap.winner:o.match.phase==="play"?o.match.turn:
-1;function g(f){let h=L();if(o.match.phase==="over"){o.due=null;return}let v=o.seats[h];o.due=f+(h<0?R.hand:v.bot?R.bot:!v.here||v.missed>=2?R.gone:o.options.seconds*
1e3),o.total=o.due-f}function E(f,h){return f.error?f:(f.phase!==o.match.phase&&(o.ready=[]),o.match=f,f.phase==="over"&&(o.open=!1),g(h),{ok:!0})}function z(f,h,v){
let N=D(f);if(N<0)return{error:"notHere"};let P=o.seats[N];if(h.type==="say"){if(v-o.saidAt[N]<1500)return{error:"slow"};let G=typeof h.text=="string"?A.clean(h.
text):h.phrase;return(typeof G=="string"?!G:!Number.isInteger(G)||G<0||G>=q)?{error:"slow"}:(o.said[N]=G,typeof G=="string"&&(o.lines=[...o.lines,{id:P.id,text:G}].
slice(-30)),o.saidAt[N]=v,{ok:!0})}if(!o.match)return{error:"notNow"};let J=P.missed>=2;return P.missed=0,h.type==="here"?(J&&u()&&L()===N&&g(v),{ok:!0}):h.type===
"next"?o.match.phase!=="end"?{error:"notNow"}:(o.ready.includes(N)||o.ready.push(N),o.seats.every((G,W)=>!G||G.bot||!G.here||o.ready.includes(W))?E(c.deal(o.match,
p),v):{ok:!0}):h.type==="play"?!Array.isArray(h.ids)||h.ids.length>15||!h.ids.every(G=>typeof G=="string")?{error:"notYourCards"}:E(c.play(o.match,N,h.ids),v):h.
type==="pass"?E(c.pass(o.match,N),v):h.type==="give"?o.match.phase==="swap"&&o.match.swap.winner===N?E(c.giveBack(o.match,String(h.id)),v):{error:"notNow"}:{error:"\
unknown"}}function Y(f){if(o.due===null||f<o.due)return!1;if(!o.match)return j().length?(r(f),!0):!1;let h=o.match;if(h.phase==="end")return E(c.deal(h,p),f),!0;
let v=L(),N=o.seats[v];if(!N.bot&&N.here&&N.missed++,h.phase==="swap")E(c.giveBack(h,m.giveBack(h.players[v].hand,c.returnable(h))),f);else{let J=!N.bot&&N.here&&
N.missed<2&&h.table?null:m.choose(c.seen(h,v),"medium",p);E(J?c.play(h,v,J):c.pass(h,v),f)}return!0}function F(f,h,v=new Set){let N=D(f),P=t=>t==null||t<0?t:(t-
N+4)%4,J=t=>[0,1,2,3].map(a=>t[(a+N)%4]),G={code:o.code,open:o.open,options:o.options,host:s()===N,left:o.due===null?null:Math.max(0,o.due-h),total:o.total||R.open,
seats:J(o.seats).map(t=>t&&{id:t.id||null,name:t.name,avatar:t.avatar,bot:!!t.bot,here:t.here,idle:!t.bot&&t.missed>=2}),said:J(o.said.map((t,a)=>t!==null&&h-o.
saidAt[a]<6e3&&!v.has(o.seats[a]?.id)?{what:t,at:o.saidAt[a]}:null)),ready:o.ready.map(P),match:null};if(!o.match)return G;let W=JSON.parse(JSON.stringify(o.match)),
V=W.swap&&{...W.swap,winner:P(W.swap.winner),loser:P(W.swap.loser)};V&&!V.jokers&&![V.winner,V.loser].includes(0)&&(V.given=null,V.back=null);let e=W.phase==="e\
nd"||W.phase==="over";return G.match={...W,swap:V,dealt:e?J(W.dealt):null,log:W.log.map(t=>t&&{...t,seat:P(t.seat)}),players:J(W.players).map((t,a)=>a?{score:t.
score,hand:t.hand.map(()=>null)}:t),turn:P(W.turn),by:P(W.by),dealer:P(W.dealer),passed:W.passed.map(P),out:W.out.map(P),winners:W.winners.map(P),last:J(W.last)},
G}return{join:w,gone:b,leave:n,start:y,act:z,tick:Y,view:F,people:j,state:o,playing:u}}return{create:C,tidy:O,person:S,WAIT:R,PHRASES:q}})();typeof ne<"u"&&(ne.
exports=We)});var ke=Q((Et,re)=>{var $e=(()=>{let c=typeof re<"u"?me():Room,m="ABCDEFGHJKLMNPQRSTUVWXYZ",A=6e4,R=10080*A,B=S=>typeof S=="string"&&/^[A-HJ-NP-Z2-9]{8}$/.test(S),
q=S=>new Set(Array.isArray(S)?S.slice(0,200).filter(B):[]);function O({idOf:S,newKey:C,random:x,maxRooms:X=2e3,onReport:l=()=>{},mail:p=[],onMail:k=()=>{},tables:I=[],
onTable:o=()=>{}}){let D=new Map,j=new Set;for(let e of I){for(let t of e.seats)t?.key&&(t.here=!1);D.set(e.code,c.create({code:e.code,saved:e}))}let U=new Map,
s=new Map,u=new Map(p),w=e=>k(e,u.get(e)||null),M=e=>U.get(s.get(e)),b=e=>({id:e.id,...e.who}),n=e=>D.get(e?.code),d=(e,t)=>!!(e&&t)&&e.friends.has(t.id)&&t.friends.
has(e.id),r=(e,t)=>{u.has(e)||u.set(e,{requests:[],accepted:[],at:t});let a=u.get(e);return a.at=t,a};function y(e,t){j.add(e.state.code);for(let a of e.people()){
let T=U.get(a.key);T?.send?.({type:"room",room:e.view(a.key,t,T.blocked)})}}function L(e){if(!e?.send)return;let t=[...e.friends].map(M).filter(a=>a?.send&&d(e,
a)).map(a=>({...b(a),state:n(a)?.playing()?"busy":"on"}));e.send({type:"friends",list:t})}function g(e){L(e);for(let t of e.friends){let a=M(t);d(e,a)&&L(a)}}function E(e){
e.send?.({type:"requests",list:(u.get(e.id)?.requests||[]).filter(t=>!e.blocked.has(t.id))})}function z(e,t,a){let T=typeof e.key=="string"&&/^[\w-]{24}$/.test(
e.key)?e.key:C(),H=U.get(T);if(H?.send&&e.device&&!e.take&&H.device!==e.device)return t({type:"elsewhere"}),t(null),null;let $=H?.code||[...D.values()].find(ee=>ee.
people().some(Z=>Z.key===T))?.state.code||null,K={key:T,id:S(T),send:t,who:c.person(e.who),code:$,device:e.device||null,friends:q(e.friends),blocked:q(e.blocked),
goneAt:null};H?.send&&H.send(null),U.set(T,K),s.set(K.id,T),t({type:"hello",key:T,id:K.id});for(let ee of u.get(K.id)?.accepted.splice(0)||[])K.friends.add(ee.id),
t({type:"friend",person:ee}),w(K.id);E(K);let _=n(K);return _&&_.join(T,{...K.who,id:K.id},a).ok?y(_,a):K.code=null,g(K),K}function Y(e,t,a){if(e.send!==t||U.get(
e.key)!==e)return;e.send=null,e.goneAt=a;let T=n(e);T&&(T.gone(e.key,a),y(T,a)),g(e)}function F(){let e;do e=Array.from({length:5},()=>m[x(m.length)]).join("");while(D.
has(e));return e}function f(e,t,a){if(D.size>=X)return null;let T=F(),H=c.create({code:T,options:e,open:t,now:a});return D.set(T,H),H}function h(e,t,a){if(!t)return{
error:"busy"};let T=n(e);T&&T!==t&&(T.leave(e.key,a),y(T,a));let H=t.join(e.key,{...e.who,id:e.id},a);return H.ok?e.code=t.state.code:T!==t&&(e.code=null),{...H,
room:t,moved:!0}}function v(e,t,a){let T=M(t),H=u.get(e.id),$=H?.requests.find(K=>K.id===t);if(H&&(H.requests=H.requests.filter(K=>K.id!==t),w(e.id)),e.friends.
add(t),e.send?.({type:"friend",person:T?b(T):$}),T&&T.friends.add(e.id),T?.send)T.send({type:"friend",person:b(e)});else{let K=r(t,a);K.accepted.length<50&&K.accepted.
push(b(e)),w(t)}E(e),g(e)}let N={who(e,t){e.who=c.person(t.who),g(e)},add(e,{id:t},a){if(t=String(t||"").toUpperCase(),!B(t))return{error:"badFriend"};if(t===e.
id)return{error:"ownCode"};if(!e.who.name)return{error:"badName"};e.blocked.delete(t);let T=M(t);if(u.get(e.id)?.requests.some($=>$.id===t)||T?.friends.has(e.id))
return v(e,t,a),{};let H=r(t,a);return H.requests=[...H.requests.filter($=>$.id!==e.id),b(e)].slice(-30),w(t),T?.send&&E(T),e.send({type:"asked",id:t}),{}},accept(e,{
id:t},a){return u.get(e.id)?.requests.some(T=>T.id===t)?(v(e,t,a),{}):{error:"badFriend"}},refuse(e,{id:t}){if(!B(t))return{};e.blocked.add(t);let a=u.get(e.id);
return a&&(a.requests=a.requests.filter(T=>T.id!==t),w(e.id)),E(e),{}},allow(e,{id:t}){return e.blocked.delete(t),{}},report(e,{id:t},a){let T=n(e),H=T?.state.seats.
find($=>$?.id===t);return!H||t===e.id||a-(e.reported?.[t]??-1/0)<A?{}:(e.reported={...e.reported,[t]:a},l({at:a,by:e.id,about:t,name:H.name,said:T.state.lines.filter(
$=>$.id===t).map($=>$.text)}),{})},unfriend(e,{id:t}){let a=M(t);return e.friends.delete(t),L(e),a&&L(a),{}},invite(e,{id:t},a){let T=n(e),H=M(t);return!T||T.playing()?
{error:"notNow"}:!d(e,H)||!H.send?{error:"friendAway"}:n(H)?.playing()?{error:"friendBusy"}:a-(e.invited?.[t]??-1/0)<5e3?{}:(e.invited={...e.invited,[t]:a},H.send(
{type:"invited",from:b(e),table:T.state.code}),{})}};function P(e,t,a){if(Object.hasOwn(N,t.type)){let _=N[t.type](e,t,a);_?.error&&e.send?.({type:"error",error:_.
error});return}t.who&&(e.who=c.person(t.who));let T=n(e),H=T?.playing(),$;if(t.type==="create")$=h(e,f(t.options,!1,a),a);else if(t.type==="join"){let _=D.get(String(
t.code||"").toUpperCase());$=_?h(e,_,a):{error:"noTable"}}else if(t.type==="quick"){let _=c.tidy(t.options),ee=[...D.values()].find(Z=>Z.state.open&&!Z.state.match&&
Z.people().length<_.players&&Z.state.options.players===_.players&&Z.state.options.teams===_.teams&&Z.state.options.target===_.target);$=h(e,ee||f(t.options,!0,a),
a)}else T?t.type==="leave"?(T.leave(e.key,a),e.code=null,$={ok:!0,moved:!0}):t.type==="start"?$=T.start(e.key,a):$=T.act(e.key,t,a):$={error:"notHere"};let K=$.
room||T;$.error&&e.send?.({type:"error",error:$.error}),$.ok&&K&&(y(K,a),J(K,K===T?H:!1)),$.moved&&g(e)}function J(e,t){if(!!e.playing()!=!!t)for(let a of e.people()){
let T=U.get(a.key);T&&g(T)}}function G(e){for(let[t,a]of D){if(a.people().some(H=>H.here)?a.emptyAt=null:a.emptyAt||(a.emptyAt=e),a.emptyAt&&e-a.emptyAt>(a.playing()?
3:15)*A){D.delete(t),j.add(t);continue}let T=a.playing();!a.emptyAt&&a.tick(e)&&(y(a,e),J(a,T))}}function W(){for(let e of j)o(e,D.get(e)?.state||null);j.clear()}
function V(e){for(let[t,a]of U)!a.send&&e-a.goneAt>10*A&&(U.delete(t),s.delete(a.id));for(let[t,a]of u)(e-a.at>R||!a.requests.length&&!a.accepted.length)&&(u.delete(
t),w(t));for(;u.size>5e4;){let t=u.keys().next().value;u.delete(t),w(t)}}return{connect:z,disconnect:Y,handle:P,tick:G,sweep:V,store:W,rooms:D,players:U}}return{
create:O,isId:B}})();typeof re<"u"&&(re.exports=$e)});var ve=Q((mt,Le)=>{var{randomBytes:Se,createHash:Ke,timingSafeEqual:Xe}=ye("node:crypto"),Ye=ue(),Ne=1e5,Oe=3,be=1440*60*1e3,we=180*be,de=3e5,_e=["CREATE TABLE \
IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, handle TEXT NOT NULL UNIQUE, password TEXT, created INTEGER NOT NULL, rev INTEGER NOT NULL DEFA\
ULT 1, data TEXT NOT NULL)","CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user INTEGER NOT NULL, seen INTEGER NOT NULL)","CREATE INDEX IF NOT EX\
ISTS sessions_user ON sessions (user)"],Re=i=>String(i??"").normalize("NFC").trim().replace(/\s+/g," "),te=i=>Re(i).toLowerCase(),Ve=i=>/^[\p{L}\p{N}_ ]{3,16}$/u.
test(i)&&Ye.clean(i)===i,ce=i=>Ke("sha256").update(i).digest("hex"),Te=i=>!!i&&typeof i=="object"&&!Array.isArray(i);async function Ae(i,c){let m=new TextEncoder().
encode(i);for(let A=0;A<Oe;A++){let R=await crypto.subtle.importKey("raw",m,"PBKDF2",!1,["deriveBits"]);m=new Uint8Array(await crypto.subtle.deriveBits({name:"P\
BKDF2",hash:"SHA-256",salt:c,iterations:Ne},R,256))}return Buffer.from(m)}async function Ze(i){let c=Se(16);return"pbkdf2-".concat(Oe,"x").concat(Ne,"$").concat(
c.toString("hex"),"$").concat((await Ae(i,c)).toString("hex"))}async function Qe(i,c){let[,m,A]=c.split("$");return Xe(await Ae(i,Buffer.from(m,"hex")),Buffer.from(
A,"hex"))}function fe(i,c){let m=new Map;return{full(A,R){let B=m.get(A);return!!B&&B.until>R&&B.count>=i},add(A,R){if(m.size>2e4)for(let[q,O]of m)O.until<=R&&m.
delete(q);let B=m.get(A);!B||B.until<=R?m.set(A,{count:1,until:R+c}):B.count++},clear(A){m.delete(A)}}}function et(i){for(let l of _e)i.run(l);let c=fe(10,15*6e4),
m=fe(60,15*6e4),A=fe(20,60*6e4),R=l=>i.all("SELECT * FROM users WHERE handle = ?",l)[0];function B(l,p){let k=Se(32).toString("base64url");return i.run("INSERT \
INTO sessions (token, user, seen) VALUES (?, ?, ?)",ce(k),l,p),k}function q(l,p){if(typeof l!="string"||l.length!==43)return null;let k=ce(l),I=i.all("SELECT us\
ers.*, sessions.seen FROM sessions JOIN users ON users.id = sessions.user WHERE sessions.token = ?",k)[0];return!I||p-I.seen>we?null:(p-I.seen>be&&i.run("UPDATE\
 sessions SET seen = ? WHERE token = ?",p,k),I)}let O=l=>({name:l.name,since:l.created,rev:l.rev}),S={async signup({name:l,password:p,data:k},{ip:I,at:o}){if(l=
Re(l),!Ve(l))return{error:"badName"};if(typeof p!="string"||p.length<6||p.length>100)return{error:"badPassword"};let D=JSON.stringify(Te(k)?k:{});if(D.length>de)
return{error:"tooBig"};if(R(te(l)))return{error:"taken"};if(A.full(I,o))return{error:"tooMany"};A.add(I,o);let j=await Ze(p);if(R(te(l)))return{error:"taken"};i.
run("INSERT INTO users (name, handle, password, created, data) VALUES (?, ?, ?, ?, ?)",l,te(l),j,o,D);let U=R(te(l));return{token:B(U.id,o),...O(U)}},async login({
name:l,password:p},{ip:k,at:I}){let o=te(l),D="".concat(k," ").concat(o);if(c.full(D,I)||m.full(k,I))return{error:"tooMany"};let j=R(o);if(c.add(D,I),m.add(k,I),
!j)return{error:"unknown"};if(!j.password||typeof p!="string"||p.length>100||!await Qe(p,j.password))return{error:"wrong"};c.clear(D);let U=R(o);return U?{token:B(
U.id,I),...O(U),data:JSON.parse(U.data)}:{error:"unknown"}},logout(l,{token:p}){return i.run("DELETE FROM sessions WHERE token = ?",ce(String(p))),{ok:!0}},me({
rev:l},{user:p}){return{...O(p),...l===p.rev?{}:{data:JSON.parse(p.data)}}},save({rev:l,data:p},{user:k}){if(!Te(p))return{error:"badSave"};let I=JSON.stringify(
p);return I.length>de?{error:"tooBig"}:l!==k.rev?{error:"newer",rev:k.rev,data:JSON.parse(k.data)}:(i.run("UPDATE users SET data = ?, rev = rev + 1 WHERE id = ?",
I,k.id),{rev:k.rev+1})},remove(l,{user:p}){return i.run("DELETE FROM sessions WHERE user = ?",p.id),i.run("DELETE FROM users WHERE id = ?",p.id),{ok:!0}}},C=["s\
ignup","login","logout"],x={tooMany:429,loggedOut:401,newer:409,tooBig:413,unknown:404,taken:409};async function X(l,p,{token:k,ip:I,at:o}){if(!Object.hasOwn(S,
l)||!p||typeof p!="object")return{status:404,body:{error:"notFound"}};let D=C.includes(l)?null:q(k,o),j=!D&&!C.includes(l)?{error:"loggedOut"}:await S[l](p,{token:k,
ip:I,at:o,user:D});return{status:j.error?x[j.error]||400:200,body:j}}return{answer:X,nameFor:(l,p)=>q(l,p)?.name||null,isTaken:l=>!!l&&!!R(te(l)),tidy:l=>i.run(
"DELETE FROM sessions WHERE seen < ?",l-we)}}Le.exports={create:et,BIGGEST:de}});var Be=Q((kt,Me)=>{var{randomBytes:tt,randomInt:nt,createHash:rt}=ye("node:crypto"),st=ke(),Ie=ve(),ot="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",it=i=>[...rt("sha256").
update("friend ".concat(i)).digest().subarray(0,8)].map(c=>ot[c%32]).join(""),lt=15e4,at={"access-control-allow-origin":"*","access-control-allow-headers":"auth\
orization, content-type","access-control-allow-methods":"GET, POST","access-control-max-age":"86400","cache-control":"no-store","content-type":"application/json"};
function ut(i){i.run("CREATE TABLE IF NOT EXISTS mail (id TEXT PRIMARY KEY, letters TEXT NOT NULL)"),i.run("CREATE TABLE IF NOT EXISTS reports (at INTEGER NOT N\
ULL, report TEXT NOT NULL)"),i.run("CREATE TABLE IF NOT EXISTS tables (code TEXT PRIMARY KEY, state TEXT NOT NULL)");let c=Ie.create(i),m=st.create({idOf:it,newKey:()=>tt(
18).toString("base64url"),random:nt,onReport(O){console.log("REPORT ".concat(JSON.stringify(O))),i.run("INSERT INTO reports (at, report) VALUES (?, ?)",O.at,JSON.
stringify(O))},mail:i.all("SELECT id, letters FROM mail").map(({id:O,letters:S})=>[O,JSON.parse(S)]),onMail(O,S){S?i.run("INSERT INTO mail (id, letters) VALUES \
(?, ?) ON CONFLICT (id) DO UPDATE SET letters = excluded.letters",O,JSON.stringify(S)):i.run("DELETE FROM mail WHERE id = ?",O)},tables:i.all("SELECT state FROM\
 tables").map(({state:O})=>JSON.parse(O)),onTable(O,S){S?i.run("INSERT INTO tables (code, state) VALUES (?, ?) ON CONFLICT (code) DO UPDATE SET state = excluded\
.state",O,JSON.stringify({...S,lines:[],said:[null,null,null,null]})):i.run("DELETE FROM tables WHERE code = ?",O)}}),A=new Set,R=0;function B(O,S){let C=null,x=null,
X=0,l=0,p={heard:Date.now(),close:S};A.add(p);let k=j=>{j===null?S(4e3):O(JSON.stringify(j))};function I(j,U){let s=x&&c.nameFor(x,U);return s?{...j,name:s}:c.isTaken(
j.name)?null:j}function o(j){let U=Date.now();if(p.heard=U,U-l>5e3&&(l=U,X=0),++X>40){S(1008);return}let s;try{s=JSON.parse(j)}catch{return}if(!(!s||typeof s!="\
object")){if(s.type==="ping"){k({type:"pong"});return}try{if(!C&&s.type==="hello"&&(x=s.token),s.who&&typeof s.who=="object"){let u=I(s.who,U);if(!u&&C){k({type:"\
error",error:"takenName"});return}s.who=u||{avatar:s.who.avatar}}C?C.send===k&&m.handle(C,s,U):s.type==="hello"&&(C=m.connect(s,k,U))}catch(u){console.error(u),
k({type:"error",error:"unknown"})}}}function D(){A.delete(p)&&(C&&m.disconnect(C,k,Date.now()),A.size||m.store())}return{hear:o,gone:D}}async function q({method:O,
path:S,text:C,authorization:x,ip:X}){let l=(k,I)=>({status:k,headers:at,body:I===null?null:JSON.stringify(I)});if(O==="OPTIONS")return l(204,null);if(S==="/heal\
th")return l(200,{ok:!0,tables:m.rooms.size});if(O!=="POST"||!S.startsWith("/account/"))return l(404,{error:"notFound"});let p;try{p=JSON.parse(C)}catch{return l(
400,{error:"badRequest"})}try{let{status:k,body:I}=await c.answer(S.slice(9),p,{token:/^Bearer (.+)$/.exec(x||"")?.[1],ip:X,at:Date.now()});return l(k,I)}catch(k){
return console.error(k),l(500,{error:"server"})}}return{connect:B,ask:q,lobby:m,tick(){m.tick(Date.now()),++R%50===0&&m.store()},sweep(){let O=Date.now();m.sweep(
O),c.tidy(O);for(let S of A)O-S.heard>lt&&S.close(1001)},quiet:()=>!A.size&&!m.rooms.size}}Me.exports={create:ut,LONGEST:Ie.BIGGEST*3}});var pe=Je(Be());import{DurableObject as ct}from"cloudflare:workers";var xe=class extends ct{constructor(c,m){super(c,m);let{sql:A}=c.storage;this.hall=pe.default.
create({all:(R,...B)=>A.exec(R,...B).toArray(),run:(R,...B)=>{A.exec(R,...B)}})}wake(){if(this.beat)return;let c=0;this.beat=setInterval(()=>{this.hall.tick(),++c%
150===0&&this.hall.sweep(),this.hall.quiet()&&(clearInterval(this.beat),this.beat=null)},200)}async fetch(c){if(c.headers.get("upgrade")==="websocket"){let[B,q]=Object.
values(new WebSocketPair);q.accept();let O=this.hall.connect(S=>{try{q.send(S)}catch{}},S=>{try{q.close(S)}catch{}O.gone()});return q.addEventListener("message",
({data:S})=>{typeof S=="string"&&S.length<=8192&&O.hear(S)}),q.addEventListener("close",({code:S})=>{try{q.close(S===1005||S===1006?1e3:S)}catch{}O.gone()}),q.addEventListener(
"error",O.gone),this.wake(),new Response(null,{status:101,webSocket:B})}if(Number(c.headers.get("content-length"))>pe.default.LONGEST)return new Response(null,{
status:413});let{status:m,headers:A,body:R}=await this.hall.ask({method:c.method,path:new URL(c.url).pathname,text:await c.text(),authorization:c.headers.get("a\
uthorization"),ip:c.headers.get("cf-connecting-ip")||""});return new Response(R,{status:m,headers:A})}},Tt={fetch:(i,c)=>c.MURLAN.get(c.MURLAN.idFromName("murla\
n"),{locationHint:"eeur"}).fetch(i)};export{xe as Murlan,Tt as default};
