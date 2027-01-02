import*as nodeCrypto from"node:crypto";
const require=()=>nodeCrypto;
var De=Object.create;var he=Object.defineProperty;var Ue=Object.getOwnPropertyDescriptor;var Fe=Object.getOwnPropertyNames;var qe=Object.getPrototypeOf,Ce=Object.prototype.hasOwnProperty;var ye=(i=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(i,{get:(c,m)=>(typeof require<"u"?require:c)[m]}):i)(function(i){if(typeof require<"u")return require.
apply(this,arguments);throw Error('Dynamic require of "'+i+'" is not supported')});var Q=(i,c)=>()=>{try{return c||i((c={exports:{}}).exports,c),c.exports}catch(m){throw c=0,m}};var ze=(i,c,m,A)=>{if(c&&typeof c=="object"||typeof c=="function")for(let R of Fe(c))!Ce.call(i,R)&&R!==m&&he(i,R,{get:()=>c[R],enumerable:!(A=Ue(c,R))||A.enumerable});
return i};var Je=(i,c,m)=>(m=i!=null?De(qe(i)):{},ze(c||!i||!i.__esModule?he(m,"default",{value:i,enumerable:!0}):m,i));var oe=Q((dt,se)=>{var je=(()=>{let i={11:"J",12:"Q",13:"K",14:"A",15:"2",16:"JOKER",17:"JOKER"},c=["S","C","D","H"],m=16,A=17,R=(l,h)=>({id:"".concat(l).concat(
h),value:l,suit:h}),B=l=>i[l]||String(l);function q(){let l=[];for(let h=3;h<=15;h++)for(let k of c)l.push(R(h,k));return[...l,R(m,"J"),R(A,"J")]}let O=l=>[...l].
sort((h,k)=>h.value-k.value||c.indexOf(h.suit)-c.indexOf(k.suit));function N(l){if(l.length<5||l.some(I=>I>=m)||new Set(l).size!==l.length)return null;let h=l.includes(
15),k=l.map(I=>I===15?2:I===14&&h?1:I).sort((I,o)=>I-o);return k[k.length-1]-k[0]===k.length-1?k[k.length-1]:null}function C(l){let h=l.map(I=>I.value);if(!h.length)
return null;if(h.every(I=>I===h[0]))return h.length<=4?{kind:"group",size:h.length,top:h[0]}:null;let k=N(h);return k?{kind:"scale",size:h.length,top:k}:null}let x=l=>l.
kind==="group"&&l.size===4;function X(l,h){return!h||x(l)&&!x(h)?!0:l.kind===h.kind&&l.size===h.size&&l.top>h.top}return{deck:q,card:R,name:B,sort:O,read:C,beats:X,
isFour:x,SUITS:c,BLACK_JOKER:m,RED_JOKER:A}})();typeof se<"u"&&(se.exports=je)});var ge=Q((pt,ie)=>{var He=(()=>{let i=typeof Rules<"u"?Rules:oe(),c=[11,21,31,41,51],m=[3,2,1,0],A="3S",R=[3,0],B=14,q={target:21,swap:!0,teams:!1,players:4},O=n=>n.
settings.players===2,N=n=>O(n)?[0,2]:[0,1,2,3],C=n=>O(n)?R:m,x=n=>JSON.parse(JSON.stringify(n)),X=n=>n.players.map((d,r)=>r).filter(d=>n.players[d].hand.length>
0);function l(n,d){let r=[...n];for(let y=r.length-1;y>0;y--){let v=Math.floor(d()*(y+1));[r[y],r[v]]=[r[v],r[y]]}return r}function h(n={},d=Math.random){let r={
...q,...n},y={settings:r,target:r.target,round:0,dealer:Math.floor(d()*4),winners:[],players:[0,1,2,3].map(()=>({hand:[],score:0})),out:[],phase:"end"};return k(
y,d)}function k(n,d=Math.random){let r=x(n),y=r.out;r.round+=1,r.dealer=(r.dealer+1)%4;for(let f of r.players)f.hand=[];let v=[1,2,3,4].map(f=>(r.dealer+f)%4).filter(
f=>N(r).includes(f)),g=l(i.deck(),d);(O(r)?g.slice(0,B*2):g).forEach((f,p)=>r.players[v[p%v.length]].hand.push(f));for(let f of r.players)f.hand=i.sort(f.hand);
if(Object.assign(r,{phase:"play",table:null,by:null,passed:[],out:[],used:[],last:[null,null,null,null],mustOpen:!1,swap:null,raised:!1,log:[],dealt:r.players.map(
f=>f.hand)}),r.round===1)return r.opening=O(r)?i.sort(r.players.flatMap(f=>f.hand))[0].id:A,r.turn=r.players.findIndex(f=>f.hand.some(p=>p.id===r.opening)),r.mustOpen=
!0,r;let E=y[0],J=y[y.length-1];if(r.turn=J,!r.settings.swap)return r;let Y=r.players[J].hand;if(Y.filter(f=>f.value>=i.BLACK_JOKER).length===2)return r.swap={winner:E,
loser:J,jokers:!0},r.turn=E,r;let F=Y.pop();return r.players[E].hand=i.sort([...r.players[E].hand,F]),r.swap={winner:E,loser:J,given:F,back:null},r.phase="swap",
r}function I(n){let d=n.players[n.swap.winner].hand.filter(y=>y.id!==n.swap.given.id||y.value<=10),r=d.filter(y=>y.value<=10);return r.length?r:d.slice(0,1)}function o(n,d){
if(n.phase!=="swap")return{error:"notNow"};if(!I(n).some(E=>E.id===d))return{error:"notReturnable"};let r=x(n),{winner:y,loser:v}=r.swap,g=r.players[y].hand.find(
E=>E.id===d);return r.players[y].hand=r.players[y].hand.filter(E=>E.id!==d),r.players[v].hand=i.sort([...r.players[v].hand,g]),r.swap.back=g,r.dealt=r.players.map(
E=>E.hand),r.phase="play",r}function D(n,d,r){if(n.phase!=="play"||n.turn!==d)return"notYourTurn";let y=n.players[d].hand.filter(E=>r.includes(E.id));if(!r.length||
y.length!==r.length||new Set(r).size!==r.length)return"notYourCards";let v=i.read(y);if(!v)return"noCombination";if(n.mustOpen&&!r.includes(n.opening||A))return"\
mustOpen";let g=n.table&&i.read(n.table);return i.beats(v,g)?null:v.kind===g.kind&&v.size===g.size?"tooLow":"wrongKind"}function H(n,d,r){let y=D(n,d,r);if(y)return{
error:y};let v=x(n),g=v.players[d],E=g.hand.filter(J=>r.includes(J.id));return g.hand=g.hand.filter(J=>!r.includes(J.id)),Object.assign(v,{table:E,by:d,mustOpen:!1}),
v.used.push(...E),v.last[d]=E,v.log?.push({seat:d,cards:E}),g.hand.length||v.out.push(d),s(v)}function U(n,d){if(n.phase!=="play"||n.turn!==d)return{error:"notY\
ourTurn"};if(!n.table)return{error:"mustLead"};let r=x(n);return r.passed.push(d),r.last[d]="pass",r.log?.push({seat:d,cards:null}),s(r)}function s(n){let d=X(n);
if(d.length===1)return M(n,d[0]);for(let y=1;y<=4;y++){let v=(n.turn+y)%4;if(v!==n.by&&d.includes(v)&&!n.passed.includes(v))return n.turn=v,n}let r=n.by;for(;!d.
includes(r);)r=(r+1)%4;return n.log?.push(null),Object.assign(n,{turn:r,table:null,passed:[],last:[null,null,null,null]}),n}let u=(n,d)=>n.settings.teams?(d+2)%
4:null,w=(n,d)=>n.players[d].score+(n.settings.teams?n.players[(d+2)%4].score:0);function M(n,d){n.out.push(d),n.out.forEach((g,E)=>{n.players[g].score+=C(n)[E]});
let r=n.players.map((g,E)=>E).filter(g=>w(n,g)>=n.target),y=n.settings.teams?new Set(r.map(g=>g%2)).size:r.length,v=c.find(g=>g>n.target);if(n.phase="end",y===1||
y>1&&!v){let g=Math.max(...r.map(E=>w(n,E)));n.winners=n.settings.teams?r.filter(E=>w(n,E)===g):r,n.phase="over"}else y>1&&Object.assign(n,{target:v,raised:!0});
return n}function b(n,d){return{seat:d,hand:n.players[d].hand,counts:n.players.map(r=>r.hand.length),scores:n.players.map(r=>r.score),table:n.table,by:n.by,passed:n.
passed,used:n.used,mustOpen:n.mustOpen,opening:parseInt(n.opening||A,10),out:n.out,partner:u(n,d)}}return{start:h,deal:k,giveBack:o,returnable:I,check:D,play:H,
pass:U,active:X,seen:b,partner:u,total:w,seats:N,isDuel:O,points:C,TARGETS:c,POINTS:m}})();typeof ie<"u"&&(ie.exports=He)});var Ee=Q((ht,le)=>{var Pe=(()=>{let i=typeof Rules<"u"?Rules:oe(),c=[3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],m=[0,14,15,3,4,5,6,7,8,9,10,11,12,13,14],A=s=>{let u=new Array(
18).fill(0);for(let w of s)u[w.value]++;return u},R=s=>s.reduce((u,w)=>u+w,0);function B(s,u){let w=[],M=b=>{i.beats(b,u)&&w.push(b)};for(let b of c)for(let n=1;n<=
s[b];n++)M({kind:"group",size:n,top:b,values:new Array(n).fill(b)});if(!u||u.kind==="scale")for(let b=1;b<=10;b++)for(let n=b;n<=Math.min(14,b+12)&&s[m[n]];n++)
n-b>=4&&M({kind:"scale",size:n-b+1,top:n,values:m.slice(b,n+1)});return w}let q=(s,u)=>{let w=s.slice();for(let M of u.values)w[M]--;return w};function O(s,u){let w=(u-
3)/14;return s===4?-.55-w*.2:s===1?1.05-1.45*w**2.2:s===2?1-1.35*((u-3)/12)**1.7:.75-.9*((u-3)/12)**1.4}let N=(s,u)=>.62-(s-5)*.07-.35*(u/14);function C(s,u=1){
let w=0;for(let b of c)s[b]&&(w+=O(s[b],b));if(!u)return w;let M=w;for(let b=1;b<=10;b++){let n=0;for(let d=b;d<=Math.min(14,b+12);d++){let r=m[d];if(!s[r])break;
if(n+=(s[r]>1?O(s[r]-1,r):0)-O(s[r],r),d-b<4)continue;let y=M+n+N(d-b+1,d);y<w-.01&&(w=y)}}return w}function x(s,u){return B(u,s).length===0}function X(s){return i.
isFour(s)?1:s.kind==="scale"?.6+.4*(s.top/14):s.size===1?((s.top-3)/14)**2:((s.top-3)/12)**(s.size===2?1.5:1)}function l(s,u,w,M,b,n=0){let d=B(s,u);if(!d.length)
return null;let r=R(s),y=d.find(F=>F.values.length===r);if(y)return y;let v=[1,2,3].map(F=>w[(M+F)%4]).filter(Boolean),g=Math.min(...v),E=g<=1?1.5:g<=3?.8:g<=5?
.35:0,J=null,Y=u?C(s)+.12+n+E*.35:1/0;for(let F of d){let f=q(s,F),p=b&&r-F.values.length<=8&&x(F,b),L=C(f)-(.35+E*.55)*(p?1.15:X(F));p&&B(f,null).some(T=>T.values.
length===r-F.values.length)&&(L-=10),!u&&g<=1&&F.size===1&&F.kind==="group"&&(L+=1.2-X(F)),!u&&F.values.length===g&&(L+=.25),i.isFour(F)&&E<.8&&r>8&&(L+=.35),L<
Y&&(J=F,Y=L)}return J}function h(s,u,w){let M=B(s,u).filter(b=>!i.isFour(b)||w()<.3);return!M.length||u&&w()<.25?u?null:B(s,null)[0]:(M.sort((b,n)=>b.top-n.top||
n.size-b.size),M[Math.floor(w()**2*Math.min(M.length,5))])}function k(s,u,w,M,b,n,d){let r=s.map(R),y=new Array(18).fill(0);for(let g of s)for(let E of c)y[E]+=
g[E];let v=n.slice();for(let g=0;g<400;g++){if(v.includes(d))return 3-v.indexOf(d);if([0,1,2,3].filter(f=>r[f]).length===1)return 0;let J=-1;for(let f=0;f<4;f++){
let p=(u+f)%4;if(r[p]&&p!==M&&!b.includes(p)){J=p;break}}if(J<0){for(u=M;!r[u];)u=(u+1)%4;w=null,M=-1,b=[],J=u}let Y=y.slice();for(let f of c)Y[f]-=s[J][f];let F=l(
s[J],w,r,J,Y);if(F){s[J]=q(s[J],F);for(let f of F.values)y[f]--;r[J]-=F.values.length,w=F,M=J,r[J]||v.push(J)}else b=[...b,J];u=(J+1)%4}return 1}function I(s,u,w,M,b,n,d){
let{seat:r}=s,y=B(u,w);if(s.mustOpen&&(y=y.filter(T=>T.values.includes(s.opening))),y.length+(w?1:0)<2)return y[0]||null;let v=R(u),g=y.find(T=>T.values.length===
v);if(g)return g;let E=l(u,w,M,r,b),J=y.map(T=>({m:T,score:C(q(u,T))-.4*X(T)})).sort((T,P)=>T.score-P.score).slice(0,5).map(T=>T.m),Y=[...new Set([...J,...E&&y.
includes(E)?[E]:[]])];E&&!Y.some(T=>o(T,E))&&y.some(T=>o(T,E))&&Y.push(E),w&&Y.push(null);let F=c.flatMap(T=>new Array(b[T]).fill(T)),f=Y.map(T=>T===E||T&&E&&o(
T,E)?.6:0),p=Date.now()+d.ms,L=0;for(;L<d.deals&&(L<4||Date.now()<p);){for(let j=F.length-1;j>0;j--){let z=Math.floor(n()*(j+1));[F[j],F[z]]=[F[z],F[j]]}let T=0,
P=[0,1,2,3].map(j=>{if(j===r)return u;let z=new Array(18).fill(0);for(let W=0;W<M[j];W++)z[F[T++]]++;return z});Y.forEach((j,z)=>{let W=P.map(V=>V.slice());j?(W[r]=
q(u,j),f[z]+=k(W,(r+1)%4,j,r,s.passed,s.out,r)):f[z]+=k(W,(r+1)%4,w,s.by,[...s.passed,r],s.out,r)}),L++}return Y[f.indexOf(Math.max(...f))]}let o=(s,u)=>s.kind===
u.kind&&s.size===u.size&&s.top===u.top;function D(s,u="medium",w=Math.random,M={ms:220,deals:40},b=0){let n=A(s.hand),d=s.table&&i.read(s.table),r=A(i.deck());for(let g of[
...s.used,...s.hand])r[g.value]--;let y;if(u==="hard"?y=I(s,n,d,s.counts,r,w,M):s.mustOpen?y=B(n,null).filter(g=>g.values.includes(s.opening)).sort((g,E)=>C(q(n,
g))-C(q(n,E)))[0]:y=u==="easy"?h(n,d,w):l(n,d,s.counts,s.seat,r,b),!y||d&&s.partner!=null&&s.by===s.partner&&y.values.length<s.hand.length&&!(d.kind==="group"&&
d.size<3&&d.top<=9&&y.top<=12&&s.counts[s.partner]>3))return null;let v=y.values.reduce((g,E)=>({...g,[E]:(g[E]||0)+1}),{});return s.hand.filter(g=>v[g.value]-- >
0).map(g=>g.id)}function H(s,u){let w=A(s);return u.map(M=>({c:M,left:C(q(w,{values:[M.value]}))})).sort((M,b)=>M.left-b.left)[0].c.id}function U(s){let u=A(s.hand),
w=B(u,s.table&&i.read(s.table));return s.mustOpen&&(w=w.filter(M=>M.values.includes(s.opening))),w.length}return{choose:D,giveBack:H,options:U}})();typeof le<"u"&&
(le.exports=Pe)});var ue=Q((yt,ae)=>{var Ge=(()=>{let c=["kar","kari","karin","karit","mut","muti","mutin","mutit","qi","qir","qire","qiva","dick","cock","fag","robt","ropt"],m=[
"pidh","qifsh","qirj","byth","kurv","lavir","peder","pederast","ropqi","robqi","rrotkar","trapkar","fuck","shit","bitch","cunt","nigg","faggot","whore","asshol",
"motherf"],A={0:"o",1:"i",3:"e",4:"a",5:"s",7:"t","@":"a",$:"s","!":"i"},R=O=>O.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[013457@$!]/g,
N=>A[N]).replace(/[^a-z]/g,"").replace(/(.)\1{2,}/g,"$1"),B=O=>{let N=R(O),C=N.replace(/(.)\1+/g,"$1");return[N,C].some(x=>c.includes(x)||m.some(X=>x.startsWith(
X)))};function q(O){return[...String(O??"").normalize("NFC").replace(/[\p{C}\p{Zl}\p{Zp}]/gu," ").replace(/\p{M}{3,}/gu,"").replace(/\s+/g," ").trim()].slice(0,
80).join("").replace(/(https?:\/\/|www\.)\S+|\b[\w-]+\.(com|net|org|al|io|me|ru|link|app|xyz|info)\b\S*/gi,"•••").split(" ").map(C=>B(C)?"•••":C).join(
" ")}return{clean:q,LONGEST:80}})();typeof ae<"u"&&(ae.exports=Ge)});var me=Q((gt,ne)=>{var We=(()=>{let i=typeof ne<"u",c=i?ge():Game,m=i?Ee():Bot,A=i?ue():Words,R={gone:2e3,bot:900,hand:12e3,open:15e3},B=[["Noel",12],["Ajla",1],
["Ergi",2],["Dea",6]],q=8;function O(x={}){return{target:[11,21,31,51].includes(x?.target)?x.target:21,teams:x?.teams===!0&&x?.players!==2,players:x?.players===
2?2:4,swap:x?.swap!==!1,seconds:[10,20,30].includes(x?.seconds)?x.seconds:20}}function N(x={}){let X=String(x?.name||"").trim().replace(/\s+/g," ");return{name:/^[\p{L}\p{N}_ ]{3,16}$/u.
test(X)?X:"",avatar:Number.isInteger(x?.avatar)&&x.avatar>=0&&x.avatar<16?x.avatar:5}}function C({code:x,options:X,open:l=!1,random:h=Math.random,now:k=Date.now(),
saved:I=null}){let o=I||{code:x,options:O(X),open:l,seats:[null,null,null,null],match:null,due:l?k+R.open:null,said:[null,null,null,null],saidAt:[0,0,0,0],lines:[],
ready:[]},D=f=>o.seats.findIndex(p=>p&&p.key===f),H=()=>o.seats.filter(f=>f&&f.key),U=o.options.players===2?[0,2]:[0,2,1,3],s=()=>{let f=o.seats.filter(p=>p&&p.
key&&p.here).sort((p,L)=>(p.came||0)-(L.came||0));return f.length?o.seats.indexOf(f[0]):-1},u=()=>!!o.match&&o.match.phase!=="over";function w(f,p,L){let T=D(f);
if(T>=0)return Object.assign(o.seats[T],{here:!0,missed:0,...u()?{}:N(p)}),u()&&g(L),{ok:!0};if(u())return{error:"started"};o.match&&M();let P=U.find(j=>!o.seats[j])??
U.find(j=>!o.seats[j].here);return P===void 0?{error:"full"}:(o.seats[P]={key:f,...N(p),id:p?.id||null,here:!0,missed:0,came:o.came=(o.came||0)+1},o.open&&H().length===
U.length&&r(L),{ok:!0})}function M(){o.match=null,o.seats=o.seats.map(f=>f&&f.key&&f.here?f:null)}function b(f,p){let L=D(f);if(!(L<0)){if(!u()&&o.open){o.seats[L]=
null;return}o.seats[L].here=!1,u()&&g(p)}}function n(f,p){let L=D(f);L<0||(u()?(o.seats[L]={...d(L),key:null},g(p)):o.seats[L]=null)}function d(f){let p=o.seats.
filter((P,j)=>P&&j!==f).map(P=>P.name),[L,T]=B.find(([P])=>!p.includes(P));return{key:null,name:L,avatar:T,here:!0,missed:0,bot:!0}}function r(f){for(let p of U)
o.seats[p]||(o.seats[p]=d(p));o.match=c.start(o.options,h),o.ready=[],g(f)}function y(f,p){return u()?{error:"started"}:D(f)!==s()?{error:"notHost"}:(o.match&&M(),
r(p),{ok:!0})}let v=()=>o.match.phase==="swap"?o.match.swap.winner:o.match.phase==="play"?o.match.turn:-1;function g(f){let p=v();if(o.match.phase==="over"){o.due=
null;return}let L=o.seats[p];o.due=f+(p<0?R.hand:L.bot?R.bot:!L.here||L.missed>=2?R.gone:o.options.seconds*1e3),o.total=o.due-f}function E(f,p){return f.error?f:
(f.phase!==o.match.phase&&(o.ready=[]),o.match=f,f.phase==="over"&&(o.open=!1),g(p),{ok:!0})}function J(f,p,L){let T=D(f);if(T<0)return{error:"notHere"};let P=o.
seats[T];if(p.type==="say"){if(L-o.saidAt[T]<1500)return{error:"slow"};let z=typeof p.text=="string"?A.clean(p.text):p.phrase;return(typeof z=="string"?!z:!Number.
isInteger(z)||z<0||z>=q)?{error:"slow"}:(o.said[T]=z,typeof z=="string"&&(o.lines=[...o.lines,{id:P.id,text:z}].slice(-30)),o.saidAt[T]=L,{ok:!0})}if(p.type==="\
sit"){let z=Number.isInteger(p.to)?(T+p.to)%4:-1;return o.match||!U.includes(z)||o.seats[z]?{error:"notNow"}:(o.seats[z]=P,o.seats[T]=null,o.said=[null,null,null,
null],{ok:!0})}if(!o.match)return{error:"notNow"};let j=P.missed>=2;return P.missed=0,p.type==="here"?(j&&u()&&v()===T&&g(L),{ok:!0}):p.type==="next"?o.match.phase!==
"end"?{error:"notNow"}:(o.ready.includes(T)||o.ready.push(T),o.seats.every((z,W)=>!z||z.bot||!z.here||o.ready.includes(W))?E(c.deal(o.match,h),L):{ok:!0}):p.type===
"play"?!Array.isArray(p.ids)||p.ids.length>15||!p.ids.every(z=>typeof z=="string")?{error:"notYourCards"}:E(c.play(o.match,T,p.ids),L):p.type==="pass"?E(c.pass(
o.match,T),L):p.type==="give"?o.match.phase==="swap"&&o.match.swap.winner===T?E(c.giveBack(o.match,String(p.id)),L):{error:"notNow"}:{error:"unknown"}}function Y(f){
if(o.due===null||f<o.due)return!1;if(!o.match)return H().length?(r(f),!0):!1;let p=o.match;if(p.phase==="end")return E(c.deal(p,h),f),!0;let L=v(),T=o.seats[L];
if(!T.bot&&T.here&&T.missed++,p.phase==="swap")E(c.giveBack(p,m.giveBack(p.players[L].hand,c.returnable(p))),f);else{let j=!T.bot&&T.here&&T.missed<2&&p.table?null:
m.choose(c.seen(p,L),"medium",h);E(j?c.play(p,L,j):c.pass(p,L),f)}return!0}function F(f,p,L=new Set){let T=D(f),P=t=>t==null||t<0?t:(t-T+4)%4,j=t=>[0,1,2,3].map(
a=>t[(a+T)%4]),z={code:o.code,open:o.open,options:o.options,host:s()===T,left:o.due===null?null:Math.max(0,o.due-p),total:o.total||R.open,seats:j(o.seats).map(t=>t&&
{id:t.id||null,name:t.name,avatar:t.avatar,bot:!!t.bot,here:t.here,idle:!t.bot&&t.missed>=2}),said:j(o.said.map((t,a)=>t!==null&&p-o.saidAt[a]<6e3&&!L.has(o.seats[a]?.
id)?{what:t,at:o.saidAt[a]}:null)),ready:o.ready.map(P),match:null};if(!o.match)return z;let W=JSON.parse(JSON.stringify(o.match)),V=W.swap&&{...W.swap,winner:P(
W.swap.winner),loser:P(W.swap.loser)};V&&!V.jokers&&![V.winner,V.loser].includes(0)&&(V.given=null,V.back=null);let e=W.phase==="end"||W.phase==="over";return z.
match={...W,swap:V,dealt:e?j(W.dealt):null,log:W.log.map(t=>t&&{...t,seat:P(t.seat)}),players:j(W.players).map((t,a)=>a?{score:t.score,hand:t.hand.map(()=>null)}:
t),turn:P(W.turn),by:P(W.by),dealer:P(W.dealer),passed:W.passed.map(P),out:W.out.map(P),winners:W.winners.map(P),last:j(W.last)},z}return{join:w,gone:b,leave:n,
start:y,act:J,tick:Y,view:F,people:H,state:o,playing:u}}return{create:C,tidy:O,person:N,WAIT:R,PHRASES:q}})();typeof ne<"u"&&(ne.exports=We)});var ke=Q((Et,re)=>{var $e=(()=>{let c=typeof re<"u"?me():Room,m="ABCDEFGHJKLMNPQRSTUVWXYZ",A=6e4,R=10080*A,B=N=>typeof N=="string"&&/^[A-HJ-NP-Z2-9]{8}$/.test(N),
q=N=>new Set(Array.isArray(N)?N.slice(0,200).filter(B):[]);function O({idOf:N,newKey:C,random:x,maxRooms:X=2e3,onReport:l=()=>{},mail:h=[],onMail:k=()=>{},tables:I=[],
onTable:o=()=>{}}){let D=new Map,H=new Set;for(let e of I){for(let t of e.seats)t?.key&&(t.here=!1);D.set(e.code,c.create({code:e.code,saved:e}))}let U=new Map,
s=new Map,u=new Map(h),w=e=>k(e,u.get(e)||null),M=e=>U.get(s.get(e)),b=e=>({id:e.id,...e.who}),n=e=>D.get(e?.code),d=(e,t)=>!!(e&&t)&&e.friends.has(t.id)&&t.friends.
has(e.id),r=(e,t)=>{u.has(e)||u.set(e,{requests:[],accepted:[],at:t});let a=u.get(e);return a.at=t,a};function y(e,t){H.add(e.state.code);for(let a of e.people()){
let S=U.get(a.key);S?.send?.({type:"room",room:e.view(a.key,t,S.blocked)})}}function v(e){if(!e?.send)return;let t=[...e.friends].map(M).filter(a=>a?.send&&d(e,
a)).map(a=>({...b(a),state:n(a)?.playing()?"busy":"on"}));e.send({type:"friends",list:t})}function g(e){v(e);for(let t of e.friends){let a=M(t);d(e,a)&&v(a)}}function E(e){
e.send?.({type:"requests",list:(u.get(e.id)?.requests||[]).filter(t=>!e.blocked.has(t.id))})}function J(e,t,a){let S=typeof e.key=="string"&&/^[\w-]{24}$/.test(
e.key)?e.key:C(),G=U.get(S);if(G?.send&&e.device&&!e.take&&G.device!==e.device)return t({type:"elsewhere"}),t(null),null;let $=G?.code||[...D.values()].find(ee=>ee.
people().some(Z=>Z.key===S))?.state.code||null,K={key:S,id:N(S),send:t,who:c.person(e.who),code:$,device:e.device||null,friends:q(e.friends),blocked:q(e.blocked),
goneAt:null};G?.send&&G.send(null),U.set(S,K),s.set(K.id,S),t({type:"hello",key:S,id:K.id});for(let ee of u.get(K.id)?.accepted.splice(0)||[])K.friends.add(ee.id),
t({type:"friend",person:ee}),w(K.id);E(K);let _=n(K);return _&&_.join(S,{...K.who,id:K.id},a).ok?y(_,a):K.code=null,g(K),K}function Y(e,t,a){if(e.send!==t||U.get(
e.key)!==e)return;e.send=null,e.goneAt=a;let S=n(e);S&&(S.gone(e.key,a),y(S,a)),g(e)}function F(){let e;do e=Array.from({length:5},()=>m[x(m.length)]).join("");while(D.
has(e));return e}function f(e,t,a){if(D.size>=X)return null;let S=F(),G=c.create({code:S,options:e,open:t,now:a});return D.set(S,G),G}function p(e,t,a){if(!t)return{
error:"busy"};let S=n(e);S&&S!==t&&(S.leave(e.key,a),y(S,a));let G=t.join(e.key,{...e.who,id:e.id},a);return G.ok?e.code=t.state.code:S!==t&&(e.code=null),{...G,
room:t,moved:!0}}function L(e,t,a){let S=M(t),G=u.get(e.id),$=G?.requests.find(K=>K.id===t);if(G&&(G.requests=G.requests.filter(K=>K.id!==t),w(e.id)),e.friends.
add(t),e.send?.({type:"friend",person:S?b(S):$}),S&&S.friends.add(e.id),S?.send)S.send({type:"friend",person:b(e)});else{let K=r(t,a);K.accepted.length<50&&K.accepted.
push(b(e)),w(t)}E(e),g(e)}let T={who(e,t){e.who=c.person(t.who),g(e)},add(e,{id:t},a){if(t=String(t||"").toUpperCase(),!B(t))return{error:"badFriend"};if(t===e.
id)return{error:"ownCode"};if(!e.who.name)return{error:"badName"};e.blocked.delete(t);let S=M(t);if(u.get(e.id)?.requests.some($=>$.id===t)||S?.friends.has(e.id))
return L(e,t,a),{};let G=r(t,a);return G.requests=[...G.requests.filter($=>$.id!==e.id),b(e)].slice(-30),w(t),S?.send&&E(S),e.send({type:"asked",id:t}),{}},accept(e,{
id:t},a){return u.get(e.id)?.requests.some(S=>S.id===t)?(L(e,t,a),{}):{error:"badFriend"}},refuse(e,{id:t}){if(!B(t))return{};e.blocked.add(t);let a=u.get(e.id);
return a&&(a.requests=a.requests.filter(S=>S.id!==t),w(e.id)),E(e),{}},allow(e,{id:t}){return e.blocked.delete(t),{}},report(e,{id:t},a){let S=n(e),G=S?.state.seats.
find($=>$?.id===t);return!G||t===e.id||a-(e.reported?.[t]??-1/0)<A?{}:(e.reported={...e.reported,[t]:a},l({at:a,by:e.id,about:t,name:G.name,said:S.state.lines.filter(
$=>$.id===t).map($=>$.text)}),{})},unfriend(e,{id:t}){let a=M(t);return e.friends.delete(t),v(e),a&&v(a),{}},invite(e,{id:t},a){let S=n(e),G=M(t);return!S||S.playing()?
{error:"notNow"}:!d(e,G)||!G.send?{error:"friendAway"}:n(G)?.playing()?{error:"friendBusy"}:a-(e.invited?.[t]??-1/0)<5e3?{}:(e.invited={...e.invited,[t]:a},G.send(
{type:"invited",from:b(e),table:S.state.code}),{})}};function P(e,t,a){if(Object.hasOwn(T,t.type)){let _=T[t.type](e,t,a);_?.error&&e.send?.({type:"error",error:_.
error});return}t.who&&(e.who=c.person(t.who));let S=n(e),G=S?.playing(),$;if(t.type==="create")$=p(e,f(t.options,!1,a),a);else if(t.type==="join"){let _=D.get(String(
t.code||"").toUpperCase());$=_?p(e,_,a):{error:"noTable"}}else if(t.type==="quick"){let _=c.tidy(t.options),ee=[...D.values()].find(Z=>Z.state.open&&!Z.state.match&&
Z.people().length<_.players&&Z.state.options.players===_.players&&Z.state.options.teams===_.teams&&Z.state.options.target===_.target);$=p(e,ee||f(t.options,!0,a),
a)}else S?t.type==="leave"?(S.leave(e.key,a),e.code=null,$={ok:!0,moved:!0}):t.type==="start"?$=S.start(e.key,a):$=S.act(e.key,t,a):$={error:"notHere"};let K=$.
room||S;$.error&&e.send?.({type:"error",error:$.error}),$.ok&&K&&(y(K,a),j(K,K===S?G:!1)),$.moved&&g(e)}function j(e,t){if(!!e.playing()!=!!t)for(let a of e.people()){
let S=U.get(a.key);S&&g(S)}}function z(e){for(let[t,a]of D){if(a.people().some(G=>G.here)?a.emptyAt=null:a.emptyAt||(a.emptyAt=e),a.emptyAt&&e-a.emptyAt>(a.playing()?
3:15)*A){D.delete(t),H.add(t);continue}let S=a.playing();!a.emptyAt&&a.tick(e)&&(y(a,e),j(a,S))}}function W(){for(let e of H)o(e,D.get(e)?.state||null);H.clear()}
function V(e){for(let[t,a]of U)!a.send&&e-a.goneAt>10*A&&(U.delete(t),s.delete(a.id));for(let[t,a]of u)(e-a.at>R||!a.requests.length&&!a.accepted.length)&&(u.delete(
t),w(t));for(;u.size>5e4;){let t=u.keys().next().value;u.delete(t),w(t)}}return{connect:J,disconnect:Y,handle:P,tick:z,sweep:V,store:W,rooms:D,players:U}}return{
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
m=fe(60,15*6e4),A=fe(20,60*6e4),R=l=>i.all("SELECT * FROM users WHERE handle = ?",l)[0];function B(l,h){let k=Se(32).toString("base64url");return i.run("INSERT \
INTO sessions (token, user, seen) VALUES (?, ?, ?)",ce(k),l,h),k}function q(l,h){if(typeof l!="string"||l.length!==43)return null;let k=ce(l),I=i.all("SELECT us\
ers.*, sessions.seen FROM sessions JOIN users ON users.id = sessions.user WHERE sessions.token = ?",k)[0];return!I||h-I.seen>we?null:(h-I.seen>be&&i.run("UPDATE\
 sessions SET seen = ? WHERE token = ?",h,k),I)}let O=l=>({name:l.name,since:l.created,rev:l.rev}),N={async signup({name:l,password:h,data:k},{ip:I,at:o}){if(l=
Re(l),!Ve(l))return{error:"badName"};if(typeof h!="string"||h.length<6||h.length>100)return{error:"badPassword"};let D=JSON.stringify(Te(k)?k:{});if(D.length>de)
return{error:"tooBig"};if(R(te(l)))return{error:"taken"};if(A.full(I,o))return{error:"tooMany"};A.add(I,o);let H=await Ze(h);if(R(te(l)))return{error:"taken"};i.
run("INSERT INTO users (name, handle, password, created, data) VALUES (?, ?, ?, ?, ?)",l,te(l),H,o,D);let U=R(te(l));return{token:B(U.id,o),...O(U)}},async login({
name:l,password:h},{ip:k,at:I}){let o=te(l),D="".concat(k," ").concat(o);if(c.full(D,I)||m.full(k,I))return{error:"tooMany"};let H=R(o);if(c.add(D,I),m.add(k,I),
!H)return{error:"unknown"};if(!H.password||typeof h!="string"||h.length>100||!await Qe(h,H.password))return{error:"wrong"};c.clear(D);let U=R(o);return U?{token:B(
U.id,I),...O(U),data:JSON.parse(U.data)}:{error:"unknown"}},logout(l,{token:h}){return i.run("DELETE FROM sessions WHERE token = ?",ce(String(h))),{ok:!0}},me({
rev:l},{user:h}){return{...O(h),...l===h.rev?{}:{data:JSON.parse(h.data)}}},save({rev:l,data:h},{user:k}){if(!Te(h))return{error:"badSave"};let I=JSON.stringify(
h);return I.length>de?{error:"tooBig"}:l!==k.rev?{error:"newer",rev:k.rev,data:JSON.parse(k.data)}:(i.run("UPDATE users SET data = ?, rev = rev + 1 WHERE id = ?",
I,k.id),{rev:k.rev+1})},remove(l,{user:h}){return i.run("DELETE FROM sessions WHERE user = ?",h.id),i.run("DELETE FROM users WHERE id = ?",h.id),{ok:!0}}},C=["s\
ignup","login","logout"],x={tooMany:429,loggedOut:401,newer:409,tooBig:413,unknown:404,taken:409};async function X(l,h,{token:k,ip:I,at:o}){if(!Object.hasOwn(N,
l)||!h||typeof h!="object")return{status:404,body:{error:"notFound"}};let D=C.includes(l)?null:q(k,o),H=!D&&!C.includes(l)?{error:"loggedOut"}:await N[l](h,{token:k,
ip:I,at:o,user:D});return{status:H.error?x[H.error]||400:200,body:H}}return{answer:X,nameFor:(l,h)=>q(l,h)?.name||null,isTaken:l=>!!l&&!!R(te(l)),tidy:l=>i.run(
"DELETE FROM sessions WHERE seen < ?",l-we)}}Le.exports={create:et,BIGGEST:de}});var Be=Q((kt,Me)=>{var{randomBytes:tt,randomInt:nt,createHash:rt}=ye("node:crypto"),st=ke(),Ie=ve(),ot="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",it=i=>[...rt("sha256").
update("friend ".concat(i)).digest().subarray(0,8)].map(c=>ot[c%32]).join(""),lt=15e4,at={"access-control-allow-origin":"*","access-control-allow-headers":"auth\
orization, content-type","access-control-allow-methods":"GET, POST","access-control-max-age":"86400","cache-control":"no-store","content-type":"application/json"};
function ut(i){i.run("CREATE TABLE IF NOT EXISTS mail (id TEXT PRIMARY KEY, letters TEXT NOT NULL)"),i.run("CREATE TABLE IF NOT EXISTS reports (at INTEGER NOT N\
ULL, report TEXT NOT NULL)"),i.run("CREATE TABLE IF NOT EXISTS tables (code TEXT PRIMARY KEY, state TEXT NOT NULL)");let c=Ie.create(i),m=st.create({idOf:it,newKey:()=>tt(
18).toString("base64url"),random:nt,onReport(O){console.log("REPORT ".concat(JSON.stringify(O))),i.run("INSERT INTO reports (at, report) VALUES (?, ?)",O.at,JSON.
stringify(O))},mail:i.all("SELECT id, letters FROM mail").map(({id:O,letters:N})=>[O,JSON.parse(N)]),onMail(O,N){N?i.run("INSERT INTO mail (id, letters) VALUES \
(?, ?) ON CONFLICT (id) DO UPDATE SET letters = excluded.letters",O,JSON.stringify(N)):i.run("DELETE FROM mail WHERE id = ?",O)},tables:i.all("SELECT state FROM\
 tables").map(({state:O})=>JSON.parse(O)),onTable(O,N){N?i.run("INSERT INTO tables (code, state) VALUES (?, ?) ON CONFLICT (code) DO UPDATE SET state = excluded\
.state",O,JSON.stringify({...N,lines:[],said:[null,null,null,null]})):i.run("DELETE FROM tables WHERE code = ?",O)}}),A=new Set,R=0;function B(O,N){let C=null,x=null,
X=0,l=0,h={heard:Date.now(),close:N};A.add(h);let k=H=>{H===null?N(4e3):O(JSON.stringify(H))};function I(H,U){let s=x&&c.nameFor(x,U);return s?{...H,name:s}:c.isTaken(
H.name)?null:H}function o(H){let U=Date.now();if(h.heard=U,U-l>5e3&&(l=U,X=0),++X>40){N(1008);return}let s;try{s=JSON.parse(H)}catch{return}if(!(!s||typeof s!="\
object")){if(s.type==="ping"){k({type:"pong"});return}try{if(!C&&s.type==="hello"&&(x=s.token),s.who&&typeof s.who=="object"){let u=I(s.who,U);if(!u&&C){k({type:"\
error",error:"takenName"});return}s.who=u||{avatar:s.who.avatar}}C?C.send===k&&m.handle(C,s,U):s.type==="hello"&&(C=m.connect(s,k,U))}catch(u){console.error(u),
k({type:"error",error:"unknown"})}}}function D(){A.delete(h)&&(C&&m.disconnect(C,k,Date.now()),A.size||m.store())}return{hear:o,gone:D}}async function q({method:O,
path:N,text:C,authorization:x,ip:X}){let l=(k,I)=>({status:k,headers:at,body:I===null?null:JSON.stringify(I)});if(O==="OPTIONS")return l(204,null);if(N==="/heal\
th")return l(200,{ok:!0,tables:m.rooms.size});if(O!=="POST"||!N.startsWith("/account/"))return l(404,{error:"notFound"});let h;try{h=JSON.parse(C)}catch{return l(
400,{error:"badRequest"})}try{let{status:k,body:I}=await c.answer(N.slice(9),h,{token:/^Bearer (.+)$/.exec(x||"")?.[1],ip:X,at:Date.now()});return l(k,I)}catch(k){
return console.error(k),l(500,{error:"server"})}}return{connect:B,ask:q,lobby:m,tick(){m.tick(Date.now()),++R%50===0&&m.store()},sweep(){let O=Date.now();m.sweep(
O),c.tidy(O);for(let N of A)O-N.heard>lt&&N.close(1001)},quiet:()=>!A.size&&!m.rooms.size}}Me.exports={create:ut,LONGEST:Ie.BIGGEST*3}});var pe=Je(Be());import{DurableObject as ct}from"cloudflare:workers";var xe=class extends ct{constructor(c,m){super(c,m);let{sql:A}=c.storage;this.hall=pe.default.
create({all:(R,...B)=>A.exec(R,...B).toArray(),run:(R,...B)=>{A.exec(R,...B)}})}wake(){if(this.beat)return;let c=0;this.beat=setInterval(()=>{this.hall.tick(),++c%
150===0&&this.hall.sweep(),this.hall.quiet()&&(clearInterval(this.beat),this.beat=null)},200)}async fetch(c){if(c.headers.get("upgrade")==="websocket"){let[B,q]=Object.
values(new WebSocketPair);q.accept();let O=this.hall.connect(N=>{try{q.send(N)}catch{}},N=>{try{q.close(N)}catch{}O.gone()});return q.addEventListener("message",
({data:N})=>{typeof N=="string"&&N.length<=8192&&O.hear(N)}),q.addEventListener("close",({code:N})=>{try{q.close(N===1005||N===1006?1e3:N)}catch{}O.gone()}),q.addEventListener(
"error",O.gone),this.wake(),new Response(null,{status:101,webSocket:B})}if(Number(c.headers.get("content-length"))>pe.default.LONGEST)return new Response(null,{
status:413});let{status:m,headers:A,body:R}=await this.hall.ask({method:c.method,path:new URL(c.url).pathname,text:await c.text(),authorization:c.headers.get("a\
uthorization"),ip:c.headers.get("cf-connecting-ip")||""});return new Response(R,{status:m,headers:A})}},Tt={fetch:(i,c)=>c.MURLAN.get(c.MURLAN.idFromName("murla\
n"),{locationHint:"eeur"}).fetch(i)};export{xe as Murlan,Tt as default};
