import*as nodeCrypto from"node:crypto";
const require=()=>nodeCrypto;
var Ie=Object.create;var ue=Object.defineProperty;var Be=Object.getOwnPropertyDescriptor;var Me=Object.getOwnPropertyNames;var xe=Object.getPrototypeOf,qe=Object.prototype.hasOwnProperty;var ce=(l=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(l,{get:(u,E)=>(typeof require<"u"?require:u)[E]}):l)(function(l){if(typeof require<"u")return require.
apply(this,arguments);throw Error('Dynamic require of "'+l+'" is not supported')});var X=(l,u)=>()=>{try{return u||l((u={exports:{}}).exports,u),u.exports}catch(E){throw u=0,E}};var Fe=(l,u,E,A)=>{if(u&&typeof u=="object"||typeof u=="function")for(let N of Me(u))!qe.call(l,N)&&N!==E&&ue(l,N,{get:()=>u[N],enumerable:!(A=Be(u,N))||A.enumerable});
return l};var Ue=(l,u,E)=>(E=l!=null?Ie(xe(l)):{},Fe(u||!l||!l.__esModule?ue(E,"default",{value:l,enumerable:!0}):E,l));var ee=X((at,Q)=>{var De=(()=>{let l={11:"J",12:"Q",13:"K",14:"A",15:"2",16:"JOKER",17:"JOKER"},u=["S","C","D","H"],E=16,A=17,N=(a,d)=>({id:"".concat(a).concat(
d),value:a,suit:d}),I=a=>l[a]||String(a);function S(){let a=[];for(let d=3;d<=15;d++)for(let T of u)a.push(N(d,T));return[...a,N(E,"J"),N(A,"J")]}let v=a=>[...a].
sort((d,T)=>d.value-T.value||u.indexOf(d.suit)-u.indexOf(T.suit));function b(a){if(a.length<5||a.some(r=>r>=E)||new Set(a).size!==a.length)return null;let d=a.includes(
15),T=a.map(r=>r===15?2:r===14&&d?1:r).sort((r,M)=>r-M);return T[T.length-1]-T[0]===T.length-1?T[T.length-1]:null}function J(a){let d=a.map(r=>r.value);if(!d.length)
return null;if(d.every(r=>r===d[0]))return d.length<=4?{kind:"group",size:d.length,top:d[0]}:null;let T=b(d);return T?{kind:"scale",size:d.length,top:T}:null}let D=a=>a.
kind==="group"&&a.size===4;function j(a,d){return!d||D(a)&&!D(d)?!0:a.kind===d.kind&&a.size===d.size&&a.top>d.top}return{deck:S,card:N,name:I,sort:v,read:J,beats:j,
isFour:D,SUITS:u,BLACK_JOKER:E,RED_JOKER:A}})();typeof Q<"u"&&(Q.exports=De)});var fe=X((ut,te)=>{var ze=(()=>{let l=typeof Rules<"u"?Rules:ee(),u=[11,21,31,41,51],E=[3,2,1,0],A="3S",N={target:21,swap:!0,teams:!1},I=e=>JSON.parse(JSON.stringify(
e)),S=e=>e.players.map((o,n)=>n).filter(o=>e.players[o].hand.length>0);function v(e,o){let n=[...e];for(let h=n.length-1;h>0;h--){let f=Math.floor(o()*(h+1));[n[h],
n[f]]=[n[f],n[h]]}return n}function b(e={},o=Math.random){let n={...N,...e},h={settings:n,target:n.target,round:0,dealer:Math.floor(o()*4),winners:[],players:[0,
1,2,3].map(()=>({hand:[],score:0})),out:[],phase:"end"};return J(h,o)}function J(e,o=Math.random){let n=I(e),h=n.out;n.round+=1,n.dealer=(n.dealer+1)%4;for(let O of n.
players)O.hand=[];v(l.deck(),o).forEach((O,P)=>n.players[(n.dealer+1+P)%4].hand.push(O));for(let O of n.players)O.hand=l.sort(O.hand);if(Object.assign(n,{phase:"\
play",table:null,by:null,passed:[],out:[],used:[],last:[null,null,null,null],mustOpen:!1,swap:null,raised:!1,log:[],dealt:n.players.map(O=>O.hand)}),n.round===1)
return n.turn=n.players.findIndex(O=>O.hand.some(P=>P.id===A)),n.mustOpen=!0,n;let f=h[0],y=h[3];if(n.turn=y,!n.settings.swap)return n;let m=n.players[y].hand;if(m.
filter(O=>O.value>=l.BLACK_JOKER).length===2)return n.swap={winner:f,loser:y,jokers:!0},n.turn=f,n;let R=m.pop();return n.players[f].hand=l.sort([...n.players[f].
hand,R]),n.swap={winner:f,loser:y,given:R,back:null},n.phase="swap",n}function D(e){let o=e.players[e.swap.winner].hand.filter(h=>h.id!==e.swap.given.id||h.value<=
10),n=o.filter(h=>h.value<=10);return n.length?n:o.slice(0,1)}function j(e,o){if(e.phase!=="swap")return{error:"notNow"};if(!D(e).some(m=>m.id===o))return{error:"\
notReturnable"};let n=I(e),{winner:h,loser:f}=n.swap,y=n.players[h].hand.find(m=>m.id===o);return n.players[h].hand=n.players[h].hand.filter(m=>m.id!==o),n.players[f].
hand=l.sort([...n.players[f].hand,y]),n.swap.back=y,n.dealt=n.players.map(m=>m.hand),n.phase="play",n}function a(e,o,n){if(e.phase!=="play"||e.turn!==o)return"n\
otYourTurn";let h=e.players[o].hand.filter(m=>n.includes(m.id));if(!n.length||h.length!==n.length||new Set(n).size!==n.length)return"notYourCards";let f=l.read(
h);if(!f)return"noCombination";if(e.mustOpen&&!n.includes(A))return"mustOpen";let y=e.table&&l.read(e.table);return l.beats(f,y)?null:f.kind===y.kind&&f.size===
y.size?"tooLow":"wrongKind"}function d(e,o,n){let h=a(e,o,n);if(h)return{error:h};let f=I(e),y=f.players[o],m=y.hand.filter(R=>n.includes(R.id));return y.hand=y.
hand.filter(R=>!n.includes(R.id)),Object.assign(f,{table:m,by:o,mustOpen:!1}),f.used.push(...m),f.last[o]=m,f.log?.push({seat:o,cards:m}),y.hand.length||f.out.push(
o),r(f)}function T(e,o){if(e.phase!=="play"||e.turn!==o)return{error:"notYourTurn"};if(!e.table)return{error:"mustLead"};let n=I(e);return n.passed.push(o),n.last[o]=
"pass",n.log?.push({seat:o,cards:null}),r(n)}function r(e){let o=S(e);if(o.length===1)return B(e,o[0]);for(let h=1;h<=4;h++){let f=(e.turn+h)%4;if(f!==e.by&&o.includes(
f)&&!e.passed.includes(f))return e.turn=f,e}let n=e.by;for(;!o.includes(n);)n=(n+1)%4;return e.log?.push(null),Object.assign(e,{turn:n,table:null,passed:[],last:[
null,null,null,null]}),e}let M=(e,o)=>e.settings.teams?(o+2)%4:null,z=(e,o)=>e.players[o].score+(e.settings.teams?e.players[(o+2)%4].score:0);function B(e,o){e.
out.push(o),e.out.forEach((y,m)=>{e.players[y].score+=E[m]});let n=e.players.map((y,m)=>m).filter(y=>z(e,y)>=e.target),h=e.settings.teams?new Set(n.map(y=>y%2)).
size:n.length,f=u.find(y=>y>e.target);if(e.phase="end",h===1||h>1&&!f){let y=Math.max(...n.map(m=>z(e,m)));e.winners=e.settings.teams?n.filter(m=>z(e,m)===y):n,
e.phase="over"}else h>1&&Object.assign(e,{target:f,raised:!0});return e}function L(e,o){return{seat:o,hand:e.players[o].hand,counts:e.players.map(n=>n.hand.length),
scores:e.players.map(n=>n.score),table:e.table,by:e.by,passed:e.passed,used:e.used,mustOpen:e.mustOpen,out:e.out,partner:M(e,o)}}return{start:b,deal:J,giveBack:j,
returnable:D,check:a,play:d,pass:T,active:S,seen:L,partner:M,total:z,TARGETS:u,POINTS:E}})();typeof te<"u"&&(te.exports=ze)});var de=X((ct,ne)=>{var Ce=(()=>{let l=typeof Rules<"u"?Rules:ee(),u=[3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],E=[0,14,15,3,4,5,6,7,8,9,10,11,12,13,14],A=e=>{let o=new Array(
18).fill(0);for(let n of e)o[n.value]++;return o},N=e=>e.reduce((o,n)=>o+n,0);function I(e,o){let n=[],h=f=>{l.beats(f,o)&&n.push(f)};for(let f of u)for(let y=1;y<=
e[f];y++)h({kind:"group",size:y,top:f,values:new Array(y).fill(f)});if(!o||o.kind==="scale")for(let f=1;f<=10;f++)for(let y=f;y<=Math.min(14,f+12)&&e[E[y]];y++)
y-f>=4&&h({kind:"scale",size:y-f+1,top:y,values:E.slice(f,y+1)});return n}let S=(e,o)=>{let n=e.slice();for(let h of o.values)n[h]--;return n};function v(e,o){let n=(o-
3)/14;return e===4?-.55-n*.2:e===1?1.05-1.45*n**2.2:e===2?1-1.35*((o-3)/12)**1.7:.75-.9*((o-3)/12)**1.4}let b=(e,o)=>.62-(e-5)*.07-.35*(o/14);function J(e,o=1){
let n=0;for(let f of u)e[f]&&(n+=v(e[f],f));if(!o)return n;let h=n;for(let f=1;f<=10;f++){let y=0;for(let m=f;m<=Math.min(14,f+12);m++){let R=E[m];if(!e[R])break;
if(y+=(e[R]>1?v(e[R]-1,R):0)-v(e[R],R),m-f<4)continue;let O=h+y+b(m-f+1,m);O<n-.01&&(n=O)}}return n}function D(e,o){return I(o,e).length===0}function j(e){return l.
isFour(e)?1:e.kind==="scale"?.6+.4*(e.top/14):e.size===1?((e.top-3)/14)**2:((e.top-3)/12)**(e.size===2?1.5:1)}function a(e,o,n,h,f,y=0){let m=I(e,o);if(!m.length)
return null;let R=N(e),O=m.find(p=>p.values.length===R);if(O)return O;let P=[1,2,3].map(p=>n[(h+p)%4]).filter(Boolean),C=Math.min(...P),H=C<=1?1.5:C<=3?.8:C<=5?
.35:0,G=null,g=o?J(e)+.12+y+H*.35:1/0;for(let p of m){let w=S(e,p),x=f&&R-p.values.length<=8&&D(p,f),F=J(w)-(.35+H*.55)*(x?1.15:j(p));x&&I(w,null).some(k=>k.values.
length===R-p.values.length)&&(F-=10),!o&&C<=1&&p.size===1&&p.kind==="group"&&(F+=1.2-j(p)),!o&&p.values.length===C&&(F+=.25),l.isFour(p)&&H<.8&&R>8&&(F+=.35),F<
g&&(G=p,g=F)}return G}function d(e,o,n){let h=I(e,o).filter(f=>!l.isFour(f)||n()<.3);return!h.length||o&&n()<.25?o?null:I(e,null)[0]:(h.sort((f,y)=>f.top-y.top||
y.size-f.size),h[Math.floor(n()**2*Math.min(h.length,5))])}function T(e,o,n,h,f,y,m){let R=e.map(N),O=new Array(18).fill(0);for(let C of e)for(let H of u)O[H]+=
C[H];let P=y.slice();for(let C=0;C<400;C++){if(P.includes(m))return 3-P.indexOf(m);if([0,1,2,3].filter(w=>R[w]).length===1)return 0;let G=-1;for(let w=0;w<4;w++){
let x=(o+w)%4;if(R[x]&&x!==h&&!f.includes(x)){G=x;break}}if(G<0){for(o=h;!R[o];)o=(o+1)%4;n=null,h=-1,f=[],G=o}let g=O.slice();for(let w of u)g[w]-=e[G][w];let p=a(
e[G],n,R,G,g);if(p){e[G]=S(e[G],p);for(let w of p.values)O[w]--;R[G]-=p.values.length,n=p,h=G,R[G]||P.push(G)}else f=[...f,G];o=(G+1)%4}return 1}function r(e,o,n,h,f,y,m){
let{seat:R}=e,O=I(o,n);if(e.mustOpen&&(O=O.filter(k=>k.values.includes(3))),O.length+(n?1:0)<2)return O[0]||null;let P=N(o),C=O.find(k=>k.values.length===P);if(C)
return C;let H=a(o,n,h,R,f),G=O.map(k=>({m:k,score:J(S(o,k))-.4*j(k)})).sort((k,$)=>k.score-$.score).slice(0,5).map(k=>k.m),g=[...new Set([...G,...H&&O.includes(
H)?[H]:[]])];H&&!g.some(k=>M(k,H))&&O.some(k=>M(k,H))&&g.push(H),n&&g.push(null);let p=u.flatMap(k=>new Array(f[k]).fill(k)),w=g.map(k=>k===H||k&&H&&M(k,H)?.6:0),
x=Date.now()+m.ms,F=0;for(;F<m.deals&&(F<4||Date.now()<x);){for(let t=p.length-1;t>0;t--){let s=Math.floor(y()*(t+1));[p[t],p[s]]=[p[s],p[t]]}let k=0,$=[0,1,2,3].
map(t=>{if(t===R)return o;let s=new Array(18).fill(0);for(let i=0;i<h[t];i++)s[p[k++]]++;return s});g.forEach((t,s)=>{let i=$.map(c=>c.slice());t?(i[R]=S(o,t),w[s]+=
T(i,(R+1)%4,t,R,e.passed,e.out,R)):w[s]+=T(i,(R+1)%4,n,e.by,[...e.passed,R],e.out,R)}),F++}return g[w.indexOf(Math.max(...w))]}let M=(e,o)=>e.kind===o.kind&&e.size===
o.size&&e.top===o.top;function z(e,o="medium",n=Math.random,h={ms:220,deals:40},f=0){let y=A(e.hand),m=e.table&&l.read(e.table),R=A(l.deck());for(let C of[...e.
used,...e.hand])R[C.value]--;let O;if(o==="hard"?O=r(e,y,m,e.counts,R,n,h):e.mustOpen?O=I(y,null).filter(C=>C.values.includes(3)).sort((C,H)=>J(S(y,C))-J(S(y,H)))[0]:
O=o==="easy"?d(y,m,n):a(y,m,e.counts,e.seat,R,f),!O||m&&e.partner!=null&&e.by===e.partner&&O.values.length<e.hand.length&&!(m.kind==="group"&&m.size<3&&m.top<=9&&
O.top<=12&&e.counts[e.partner]>3))return null;let P=O.values.reduce((C,H)=>({...C,[H]:(C[H]||0)+1}),{});return e.hand.filter(C=>P[C.value]-- >0).map(C=>C.id)}function B(e,o){
let n=A(e);return o.map(h=>({c:h,left:J(S(n,{values:[h.value]}))})).sort((h,f)=>h.left-f.left)[0].c.id}function L(e){let o=A(e.hand),n=I(o,e.table&&l.read(e.table));
return e.mustOpen&&(n=n.filter(h=>h.values.includes(3))),n.length}return{choose:z,giveBack:B,options:L}})();typeof ne<"u"&&(ne.exports=Ce)});var se=X((ft,re)=>{var Je=(()=>{let u=["kar","kari","karin","karit","mut","muti","mutin","mutit","qi","qir","qire","qiva","dick","cock","fag","robt","ropt"],E=[
"pidh","qifsh","qirj","byth","kurv","lavir","peder","pederast","ropqi","robqi","rrotkar","trapkar","fuck","shit","bitch","cunt","nigg","faggot","whore","asshol",
"motherf"],A={0:"o",1:"i",3:"e",4:"a",5:"s",7:"t","@":"a",$:"s","!":"i"},N=v=>v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[013457@$!]/g,
b=>A[b]).replace(/[^a-z]/g,"").replace(/(.)\1{2,}/g,"$1"),I=v=>{let b=N(v),J=b.replace(/(.)\1+/g,"$1");return[b,J].some(D=>u.includes(D)||E.some(j=>D.startsWith(
j)))};function S(v){return[...String(v??"").normalize("NFC").replace(/[\p{C}\p{Zl}\p{Zp}]/gu," ").replace(/\p{M}{3,}/gu,"").replace(/\s+/g," ").trim()].slice(0,
80).join("").replace(/(https?:\/\/|www\.)\S+|\b[\w-]+\.(com|net|org|al|io|me|ru|link|app|xyz|info)\b\S*/gi,"•••").split(" ").map(J=>I(J)?"•••":J).join(
" ")}return{clean:S,LONGEST:80}})();typeof re<"u"&&(re.exports=Je)});var pe=X((dt,V)=>{var je=(()=>{let l=typeof V<"u",u=l?fe():Game,E=l?de():Bot,A=l?se():Words,N={gone:2e3,bot:900,hand:12e3,open:15e3},I=[["Noel",12],["Ajla",1],[
"Ergi",2],["Dea",6]],S=8;function v(D={}){return{target:[11,21,31,51].includes(D?.target)?D.target:21,teams:D?.teams===!0,swap:D?.swap!==!1,seconds:[10,20,30].includes(
D?.seconds)?D.seconds:20}}function b(D={}){let j=String(D?.name||"").trim().replace(/\s+/g," ");return{name:/^[\p{L}\p{N}_ ]{3,16}$/u.test(j)?j:"",avatar:Number.
isInteger(D?.avatar)&&D.avatar>=0&&D.avatar<16?D.avatar:5}}function J({code:D,options:j,open:a=!1,random:d=Math.random,now:T=Date.now()}){let r={code:D,options:v(
j),open:a,seats:[null,null,null,null],match:null,due:a?T+N.open:null,said:[null,null,null,null],saidAt:[0,0,0,0],lines:[],ready:[]},M=g=>r.seats.findIndex(p=>p&&
p.key===g),z=()=>r.seats.filter(g=>g&&g.key),B=()=>r.seats.findIndex(g=>g&&g.key&&g.here),L=()=>!!r.match&&r.match.phase!=="over";function e(g,p,w){let x=M(g);if(x>=
0)return Object.assign(r.seats[x],{here:!0,missed:0,...L()?{}:b(p)}),L()&&O(w),{ok:!0};if(L())return{error:"started"};r.match&&o();let F=[0,2,1,3].find(k=>!r.seats[k]);
return F===void 0?{error:"full"}:(r.seats[F]={key:g,...b(p),id:p?.id||null,here:!0,missed:0},r.open&&z().length===4&&y(w),{ok:!0})}function o(){r.match=null,r.seats=
r.seats.map(g=>g&&g.key&&g.here?g:null)}function n(g,p){let w=M(g);w<0||(L()?(r.seats[w].here=!1,O(p)):r.seats[w]=null)}function h(g,p){let w=M(g);w<0||(L()?(r.
seats[w]={...f(w),key:null},O(p)):r.seats[w]=null)}function f(g){let p=r.seats.filter((F,k)=>F&&k!==g).map(F=>F.name),[w,x]=I.find(([F])=>!p.includes(F));return{
key:null,name:w,avatar:x,here:!0,missed:0,bot:!0}}function y(g){r.seats.forEach((p,w)=>{p||(r.seats[w]=f(w))}),r.match=u.start(r.options,d),r.ready=[],O(g)}function m(g,p){
return L()?{error:"started"}:M(g)!==B()?{error:"notHost"}:(r.match&&o(),y(p),{ok:!0})}let R=()=>r.match.phase==="swap"?r.match.swap.winner:r.match.phase==="play"?
r.match.turn:-1;function O(g){let p=R();if(r.match.phase==="over"){r.due=null;return}let w=r.seats[p];r.due=g+(p<0?N.hand:w.bot?N.bot:!w.here||w.missed>=2?N.gone:
r.options.seconds*1e3),r.total=r.due-g}function P(g,p){return g.error?g:(g.phase!==r.match.phase&&(r.ready=[]),r.match=g,O(p),{ok:!0})}function C(g,p,w){let x=M(
g);if(x<0)return{error:"notHere"};let F=r.seats[x];if(p.type==="say"){if(w-r.saidAt[x]<1500)return{error:"slow"};let k=typeof p.text=="string"?A.clean(p.text):p.
phrase;return(typeof k=="string"?!k:!Number.isInteger(k)||k<0||k>=S)?{error:"slow"}:(r.said[x]=k,typeof k=="string"&&(r.lines=[...r.lines,{id:F.id,text:k}].slice(
-30)),r.saidAt[x]=w,{ok:!0})}return r.match?(F.missed=0,p.type==="next"?r.match.phase!=="end"?{error:"notNow"}:(r.ready.includes(x)||r.ready.push(x),r.seats.every(
(k,$)=>k.bot||!k.here||r.ready.includes($))?P(u.deal(r.match,d),w):{ok:!0}):p.type==="play"?!Array.isArray(p.ids)||p.ids.length>15||!p.ids.every(k=>typeof k=="s\
tring")?{error:"notYourCards"}:P(u.play(r.match,x,p.ids),w):p.type==="pass"?P(u.pass(r.match,x),w):p.type==="give"?r.match.phase==="swap"&&r.match.swap.winner===
x?P(u.giveBack(r.match,String(p.id)),w):{error:"notNow"}:{error:"unknown"}):{error:"notNow"}}function H(g){if(r.due===null||g<r.due)return!1;if(!r.match)return z().
length?(y(g),!0):!1;let p=r.match;if(p.phase==="end")return P(u.deal(p,d),g),!0;let w=R(),x=r.seats[w];if(!x.bot&&x.here&&x.missed++,p.phase==="swap")P(u.giveBack(
p,E.giveBack(p.players[w].hand,u.returnable(p))),g);else{let k=!x.bot&&x.here&&x.missed<2&&p.table?null:E.choose(u.seen(p,w),"medium",d);P(k?u.play(p,w,k):u.pass(
p,w),g)}return!0}function G(g,p,w=new Set){let x=M(g),F=c=>c==null||c<0?c:(c-x+4)%4,k=c=>[0,1,2,3].map(U=>c[(U+x)%4]),$={code:r.code,open:r.open,options:r.options,
host:B()===x,left:r.due===null?null:Math.max(0,r.due-p),total:r.total||N.open,seats:k(r.seats).map(c=>c&&{id:c.id||null,name:c.name,avatar:c.avatar,bot:!!c.bot,
here:c.here}),said:k(r.said.map((c,U)=>c!==null&&p-r.saidAt[U]<6e3&&!w.has(r.seats[U]?.id)?{what:c,at:r.saidAt[U]}:null)),ready:r.ready.map(F),match:null};if(!r.
match)return $;let t=JSON.parse(JSON.stringify(r.match)),s=t.swap&&{...t.swap,winner:F(t.swap.winner),loser:F(t.swap.loser)};s&&!s.jokers&&![s.winner,s.loser].includes(
0)&&(s.given=null,s.back=null);let i=t.phase==="end"||t.phase==="over";return $.match={...t,swap:s,dealt:i?k(t.dealt):null,log:t.log.map(c=>c&&{...c,seat:F(c.seat)}),
players:k(t.players).map((c,U)=>U?{score:c.score,hand:c.hand.map(()=>null)}:c),turn:F(t.turn),by:F(t.by),dealer:F(t.dealer),passed:t.passed.map(F),out:t.out.map(
F),winners:t.winners.map(F),last:k(t.last)},$}return{join:e,gone:n,leave:h,start:m,act:C,tick:H,view:G,people:z,state:r,playing:L}}return{create:J,tidy:v,person:b,
WAIT:N,PHRASES:S}})();typeof V<"u"&&(V.exports=je)});var he=X((pt,Z)=>{var He=(()=>{let u=typeof Z<"u"?pe():Room,E="ABCDEFGHJKLMNPQRSTUVWXYZ",A=6e4,N=10080*A,I=b=>typeof b=="string"&&/^[A-HJ-NP-Z2-9]{8}$/.test(b),
S=b=>new Set(Array.isArray(b)?b.slice(0,200).filter(I):[]);function v({idOf:b,newKey:J,random:D,maxRooms:j=2e3,onReport:a=()=>{},mail:d=[],onMail:T=()=>{}}){let r=new Map,
M=new Map,z=new Map,B=new Map(d),L=t=>T(t,B.get(t)||null),e=t=>M.get(z.get(t)),o=t=>({id:t.id,...t.who}),n=t=>r.get(t?.code),h=(t,s)=>!!(t&&s)&&t.friends.has(s.
id)&&s.friends.has(t.id),f=(t,s)=>{B.has(t)||B.set(t,{requests:[],accepted:[],at:s});let i=B.get(t);return i.at=s,i};function y(t,s){for(let i of t.people()){let c=M.
get(i.key);c?.send?.({type:"room",room:t.view(i.key,s,c.blocked)})}}function m(t){if(!t?.send)return;let s=[...t.friends].map(e).filter(i=>i?.send&&h(t,i)).map(
i=>({...o(i),state:n(i)?.playing()?"busy":"on"}));t.send({type:"friends",list:s})}function R(t){m(t);for(let s of t.friends){let i=e(s);h(t,i)&&m(i)}}function O(t){
t.send?.({type:"requests",list:(B.get(t.id)?.requests||[]).filter(s=>!t.blocked.has(s.id))})}function P(t,s,i){let c=typeof t.key=="string"&&/^[\w-]{24}$/.test(
t.key)?t.key:J(),U=M.get(c),q={key:c,id:b(c),send:s,who:u.person(t.who),code:U?.code||null,friends:S(t.friends),blocked:S(t.blocked),goneAt:null};U?.send&&U.send(
null),M.set(c,q),z.set(q.id,c),s({type:"hello",key:c,id:q.id});for(let K of B.get(q.id)?.accepted.splice(0)||[])q.friends.add(K.id),s({type:"friend",person:K}),
L(q.id);O(q);let W=n(q);return W&&W.join(c,{...q.who,id:q.id},i).ok?y(W,i):q.code=null,R(q),q}function C(t,s,i){if(t.send!==s)return;t.send=null,t.goneAt=i;let c=n(
t);c&&(c.gone(t.key,i),y(c,i)),R(t)}function H(){let t;do t=Array.from({length:5},()=>E[D(E.length)]).join("");while(r.has(t));return t}function G(t,s,i){if(r.size>=
j)return null;let c=H(),U=u.create({code:c,options:t,open:s,now:i});return r.set(c,U),U}function g(t,s,i){if(!s)return{error:"busy"};let c=n(t);c&&c!==s&&(c.leave(
t.key,i),y(c,i));let U=s.join(t.key,{...t.who,id:t.id},i);return U.ok?t.code=s.state.code:c!==s&&(t.code=null),{...U,room:s,moved:!0}}function p(t,s,i){let c=e(
s),U=B.get(t.id),q=U?.requests.find(W=>W.id===s);if(U&&(U.requests=U.requests.filter(W=>W.id!==s),L(t.id)),t.friends.add(s),t.send?.({type:"friend",person:c?o(c):
q}),c&&c.friends.add(t.id),c?.send)c.send({type:"friend",person:o(t)});else{let W=f(s,i);W.accepted.length<50&&W.accepted.push(o(t)),L(s)}O(t),R(t)}let w={who(t,s){
t.who=u.person(s.who),R(t)},add(t,{id:s},i){if(s=String(s||"").toUpperCase(),!I(s))return{error:"badFriend"};if(s===t.id)return{error:"ownCode"};if(!t.who.name)
return{error:"badName"};t.blocked.delete(s);let c=e(s);if(B.get(t.id)?.requests.some(q=>q.id===s)||c?.friends.has(t.id))return p(t,s,i),{};let U=f(s,i);return U.
requests=[...U.requests.filter(q=>q.id!==t.id),o(t)].slice(-30),L(s),c?.send&&O(c),t.send({type:"asked",id:s}),{}},accept(t,{id:s},i){return B.get(t.id)?.requests.
some(c=>c.id===s)?(p(t,s,i),{}):{error:"badFriend"}},refuse(t,{id:s}){if(!I(s))return{};t.blocked.add(s);let i=B.get(t.id);return i&&(i.requests=i.requests.filter(
c=>c.id!==s),L(t.id)),O(t),{}},allow(t,{id:s}){return t.blocked.delete(s),{}},report(t,{id:s},i){let c=n(t),U=c?.state.seats.find(q=>q?.id===s);return!U||s===t.
id||i-(t.reported?.[s]??-1/0)<A?{}:(t.reported={...t.reported,[s]:i},a({at:i,by:t.id,about:s,name:U.name,said:c.state.lines.filter(q=>q.id===s).map(q=>q.text)}),
{})},unfriend(t,{id:s}){let i=e(s);return t.friends.delete(s),m(t),i&&m(i),{}},invite(t,{id:s},i){let c=n(t),U=e(s);return!c||c.playing()?{error:"notNow"}:!h(t,
U)||!U.send?{error:"friendAway"}:n(U)?.playing()?{error:"friendBusy"}:i-(t.invited?.[s]??-1/0)<5e3?{}:(t.invited={...t.invited,[s]:i},U.send({type:"invited",from:o(
t),table:c.state.code}),{})}};function x(t,s,i){if(Object.hasOwn(w,s.type)){let K=w[s.type](t,s,i);K?.error&&t.send?.({type:"error",error:K.error});return}s.who&&
(t.who=u.person(s.who));let c=n(t),U=c?.playing(),q;if(s.type==="create")q=g(t,G(s.options,!1,i),i);else if(s.type==="join"){let K=r.get(String(s.code||"").toUpperCase());
q=K?g(t,K,i):{error:"noTable"}}else if(s.type==="quick"){let K=u.tidy(s.options),Le=[...r.values()].find(_=>_.state.open&&!_.state.match&&_.people().length<4&&_.
state.options.teams===K.teams&&_.state.options.target===K.target);q=g(t,Le||G(s.options,!0,i),i)}else c?s.type==="leave"?(c.leave(t.key,i),t.code=null,q={ok:!0,
moved:!0}):s.type==="start"?q=c.start(t.key,i):q=c.act(t.key,s,i):q={error:"notHere"};let W=q.room||c;q.error&&t.send?.({type:"error",error:q.error}),q.ok&&W&&(y(
W,i),F(W,W===c?U:!1)),q.moved&&R(t)}function F(t,s){if(!!t.playing()!=!!s)for(let i of t.people()){let c=M.get(i.key);c&&R(c)}}function k(t){for(let[s,i]of r){if(i.
people().some(U=>U.here)?i.emptyAt=null:i.emptyAt||(i.emptyAt=t),i.emptyAt&&t-i.emptyAt>A){r.delete(s);continue}let c=i.playing();!i.emptyAt&&i.tick(t)&&(y(i,t),
F(i,c))}}function $(t){for(let[s,i]of M)!i.send&&t-i.goneAt>10*A&&(M.delete(s),z.delete(i.id));for(let[s,i]of B)(t-i.at>N||!i.requests.length&&!i.accepted.length)&&
(B.delete(s),L(s));for(;B.size>5e4;){let s=B.keys().next().value;B.delete(s),L(s)}}return{connect:P,disconnect:C,handle:x,tick:k,sweep:$,rooms:r,players:M}}return{
create:v,isId:I}})();typeof Z<"u"&&(Z.exports=He)});var Oe=X((ht,Ne)=>{var{randomBytes:Ee,createHash:Ge,timingSafeEqual:Pe}=ce("node:crypto"),We=se(),me=1e5,we=3,ke=1440*60*1e3,ye=180*ke,le=3e5,$e=["CREATE TABLE \
IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, handle TEXT NOT NULL UNIQUE, password TEXT, created INTEGER NOT NULL, rev INTEGER NOT NULL DEFA\
ULT 1, data TEXT NOT NULL)","CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user INTEGER NOT NULL, seen INTEGER NOT NULL)","CREATE INDEX IF NOT EX\
ISTS sessions_user ON sessions (user)"],Te=l=>String(l??"").normalize("NFC").trim().replace(/\s+/g," "),Y=l=>Te(l).toLowerCase(),Ke=l=>/^[\p{L}\p{N}_ ]{3,16}$/u.
test(l)&&We.clean(l)===l,oe=l=>Ge("sha256").update(l).digest("hex"),ge=l=>!!l&&typeof l=="object"&&!Array.isArray(l);async function Se(l,u){let E=new TextEncoder().
encode(l);for(let A=0;A<we;A++){let N=await crypto.subtle.importKey("raw",E,"PBKDF2",!1,["deriveBits"]);E=new Uint8Array(await crypto.subtle.deriveBits({name:"P\
BKDF2",hash:"SHA-256",salt:u,iterations:me},N,256))}return Buffer.from(E)}async function Xe(l){let u=Ee(16);return"pbkdf2-".concat(we,"x").concat(me,"$").concat(
u.toString("hex"),"$").concat((await Se(l,u)).toString("hex"))}async function Ye(l,u){let[,E,A]=u.split("$");return Pe(await Se(l,Buffer.from(E,"hex")),Buffer.from(
A,"hex"))}function ie(l,u){let E=new Map;return{full(A,N){let I=E.get(A);return!!I&&I.until>N&&I.count>=l},add(A,N){if(E.size>2e4)for(let[S,v]of E)v.until<=N&&E.
delete(S);let I=E.get(A);!I||I.until<=N?E.set(A,{count:1,until:N+u}):I.count++},clear(A){E.delete(A)}}}function _e(l){for(let a of $e)l.run(a);let u=ie(10,15*6e4),
E=ie(60,15*6e4),A=ie(20,60*6e4),N=a=>l.all("SELECT * FROM users WHERE handle = ?",a)[0];function I(a,d){let T=Ee(32).toString("base64url");return l.run("INSERT \
INTO sessions (token, user, seen) VALUES (?, ?, ?)",oe(T),a,d),T}function S(a,d){if(typeof a!="string"||a.length!==43)return null;let T=oe(a),r=l.all("SELECT us\
ers.*, sessions.seen FROM sessions JOIN users ON users.id = sessions.user WHERE sessions.token = ?",T)[0];return!r||d-r.seen>ye?null:(d-r.seen>ke&&l.run("UPDATE\
 sessions SET seen = ? WHERE token = ?",d,T),r)}let v=a=>({name:a.name,since:a.created,rev:a.rev}),b={async signup({name:a,password:d,data:T},{ip:r,at:M}){if(a=
Te(a),!Ke(a))return{error:"badName"};if(typeof d!="string"||d.length<6||d.length>100)return{error:"badPassword"};let z=JSON.stringify(ge(T)?T:{});if(z.length>le)
return{error:"tooBig"};if(N(Y(a)))return{error:"taken"};if(A.full(r,M))return{error:"tooMany"};A.add(r,M);let B=await Xe(d);if(N(Y(a)))return{error:"taken"};l.run(
"INSERT INTO users (name, handle, password, created, data) VALUES (?, ?, ?, ?, ?)",a,Y(a),B,M,z);let L=N(Y(a));return{token:I(L.id,M),...v(L)}},async login({name:a,
password:d},{ip:T,at:r}){let M=Y(a),z="".concat(T," ").concat(M);if(u.full(z,r)||E.full(T,r))return{error:"tooMany"};let B=N(M);if(u.add(z,r),E.add(T,r),!B)return{
error:"unknown"};if(!B.password||typeof d!="string"||d.length>100||!await Ye(d,B.password))return{error:"wrong"};u.clear(z);let L=N(M);return L?{token:I(L.id,r),
...v(L),data:JSON.parse(L.data)}:{error:"unknown"}},logout(a,{token:d}){return l.run("DELETE FROM sessions WHERE token = ?",oe(String(d))),{ok:!0}},me({rev:a},{
user:d}){return{...v(d),...a===d.rev?{}:{data:JSON.parse(d.data)}}},save({rev:a,data:d},{user:T}){if(!ge(d))return{error:"badSave"};let r=JSON.stringify(d);return r.
length>le?{error:"tooBig"}:a!==T.rev?{error:"newer",rev:T.rev,data:JSON.parse(T.data)}:(l.run("UPDATE users SET data = ?, rev = rev + 1 WHERE id = ?",r,T.id),{rev:T.
rev+1})},remove(a,{user:d}){return l.run("DELETE FROM sessions WHERE user = ?",d.id),l.run("DELETE FROM users WHERE id = ?",d.id),{ok:!0}}},J=["signup","login",
"logout"],D={tooMany:429,loggedOut:401,newer:409,tooBig:413,unknown:404,taken:409};async function j(a,d,{token:T,ip:r,at:M}){if(!Object.hasOwn(b,a)||!d||typeof d!=
"object")return{status:404,body:{error:"notFound"}};let z=J.includes(a)?null:S(T,M),B=!z&&!J.includes(a)?{error:"loggedOut"}:await b[a](d,{token:T,ip:r,at:M,user:z});
return{status:B.error?D[B.error]||400:200,body:B}}return{answer:j,nameFor:(a,d)=>S(a,d)?.name||null,isTaken:a=>!!a&&!!N(Y(a)),tidy:a=>l.run("DELETE FROM session\
s WHERE seen < ?",a-ye)}}Ne.exports={create:_e,BIGGEST:le}});var Ae=X((yt,Re)=>{var{randomBytes:Ve,randomInt:Ze,createHash:Qe}=ce("node:crypto"),et=he(),be=Oe(),tt="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",nt=l=>[...Qe("sha256").
update("friend ".concat(l)).digest().subarray(0,8)].map(u=>tt[u%32]).join(""),rt=15e4,st={"access-control-allow-origin":"*","access-control-allow-headers":"auth\
orization, content-type","access-control-allow-methods":"GET, POST","access-control-max-age":"86400","cache-control":"no-store","content-type":"application/json"};
function ot(l){l.run("CREATE TABLE IF NOT EXISTS mail (id TEXT PRIMARY KEY, letters TEXT NOT NULL)"),l.run("CREATE TABLE IF NOT EXISTS reports (at INTEGER NOT N\
ULL, report TEXT NOT NULL)");let u=be.create(l),E=et.create({idOf:nt,newKey:()=>Ve(18).toString("base64url"),random:Ze,onReport(S){console.log("REPORT ".concat(
JSON.stringify(S))),l.run("INSERT INTO reports (at, report) VALUES (?, ?)",S.at,JSON.stringify(S))},mail:l.all("SELECT id, letters FROM mail").map(({id:S,letters:v})=>[
S,JSON.parse(v)]),onMail(S,v){v?l.run("INSERT INTO mail (id, letters) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET letters = excluded.letters",S,JSON.stringify(
v)):l.run("DELETE FROM mail WHERE id = ?",S)}}),A=new Set;function N(S,v){let b=null,J=null,D=0,j=0,a={heard:Date.now(),close:v};A.add(a);let d=z=>{z===null?v(4e3):
S(JSON.stringify(z))};function T(z,B){let L=J&&u.nameFor(J,B);return L?{...z,name:L}:u.isTaken(z.name)?null:z}function r(z){let B=Date.now();if(a.heard=B,B-j>5e3&&
(j=B,D=0),++D>40){v(1008);return}let L;try{L=JSON.parse(z)}catch{return}if(!(!L||typeof L!="object")){if(L.type==="ping"){d({type:"pong"});return}try{if(!b&&L.type===
"hello"&&(J=L.token),L.who&&typeof L.who=="object"){let e=T(L.who,B);if(!e&&b){d({type:"error",error:"takenName"});return}L.who=e||{avatar:L.who.avatar}}b?b.send===
d&&E.handle(b,L,B):L.type==="hello"&&(b=E.connect(L,d,B))}catch(e){console.error(e),d({type:"error",error:"unknown"})}}}function M(){A.delete(a)&&b&&E.disconnect(
b,d,Date.now())}return{hear:r,gone:M}}async function I({method:S,path:v,text:b,authorization:J,ip:D}){let j=(d,T)=>({status:d,headers:st,body:T===null?null:JSON.
stringify(T)});if(S==="OPTIONS")return j(204,null);if(v==="/health")return j(200,{ok:!0,tables:E.rooms.size});if(S!=="POST"||!v.startsWith("/account/"))return j(
404,{error:"notFound"});let a;try{a=JSON.parse(b)}catch{return j(400,{error:"badRequest"})}try{let{status:d,body:T}=await u.answer(v.slice(9),a,{token:/^Bearer (.+)$/.
exec(J||"")?.[1],ip:D,at:Date.now()});return j(d,T)}catch(d){return console.error(d),j(500,{error:"server"})}}return{connect:N,ask:I,lobby:E,tick:()=>E.tick(Date.
now()),sweep(){let S=Date.now();E.sweep(S),u.tidy(S);for(let v of A)S-v.heard>rt&&v.close(1001)},quiet:()=>!A.size&&!E.rooms.size}}Re.exports={create:ot,LONGEST:be.
BIGGEST*3}});var ae=Ue(Ae());import{DurableObject as it}from"cloudflare:workers";var ve=class extends it{constructor(u,E){super(u,E);let{sql:A}=u.storage;this.hall=ae.default.
create({all:(N,...I)=>A.exec(N,...I).toArray(),run:(N,...I)=>{A.exec(N,...I)}})}wake(){if(this.beat)return;let u=0;this.beat=setInterval(()=>{this.hall.tick(),++u%
150===0&&this.hall.sweep(),this.hall.quiet()&&(clearInterval(this.beat),this.beat=null)},200)}async fetch(u){if(u.headers.get("upgrade")==="websocket"){let[I,S]=Object.
values(new WebSocketPair);S.accept();let v=this.hall.connect(b=>{try{S.send(b)}catch{}},b=>{try{S.close(b)}catch{}v.gone()});return S.addEventListener("message",
({data:b})=>{typeof b=="string"&&b.length<=8192&&v.hear(b)}),S.addEventListener("close",({code:b})=>{try{S.close(b===1005||b===1006?1e3:b)}catch{}v.gone()}),S.addEventListener(
"error",v.gone),this.wake(),new Response(null,{status:101,webSocket:I})}if(Number(u.headers.get("content-length"))>ae.default.LONGEST)return new Response(null,{
status:413});let{status:E,headers:A,body:N}=await this.hall.ask({method:u.method,path:new URL(u.url).pathname,text:await u.text(),authorization:u.headers.get("a\
uthorization"),ip:u.headers.get("cf-connecting-ip")||""});return new Response(N,{status:E,headers:A})}},Et={fetch:(l,u)=>u.MURLAN.get(u.MURLAN.idFromName("murla\
n"),{locationHint:"eeur"}).fetch(l)};export{ve as Murlan,Et as default};
