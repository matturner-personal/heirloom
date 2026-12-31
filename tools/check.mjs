/** `node tools/check.mjs`: is every date possible? Ages, weddings, places, and that every reference points at someone. Prints a line for each thing that looks wrong. */
import { ROWS, MARRIAGES, PLACES, REL, SOURCES } from './family.mjs'; import * as X from './texts.mjs';
const P=Object.fromEntries(ROWS.map(r=>[r[0],r])),y=s=>+(String(s||'').match(/1[6-9]\d\d|20\d\d/)||[0])[0],PL=new Set(PLACES.map(p=>p[0]));const say=console.log;
for(const r of ROWS){const[id,n,s,b,d,bp,dp,f,m,c,src]=r;if(f&&!P[f])say('f',id,f);if(m&&!P[m])say('m',id,m);for(const q of[bp,dp])if(q&&!PL.has(q))say('pl',id,q);src.split(' ').forEach(k=>SOURCES[k]||say('src',id,k));
 for(const q of[f,m])if(q&&y(b)&&y(P[q][3])){const a=y(b)-y(P[q][3]);if(a<18||a>(q===m?46:60))say('age',id,q,a);if(y(P[q][4])&&y(P[q][4])<y(b)-1)say('dead parent',id,q)} if(y(d)&&y(b)&&(y(d)-y(b)>97||y(d)<y(b)))say('life',id)}
for(const[a,b,d,yy,p]of MARRIAGES){if(!P[a]||!P[b])say('mar',a,b);if(p&&!PL.has(p))say('mpl',p);if(y(d)!==yy)say('myear',a);for(const q of[a,b])if(y(P[q][3])&&yy-y(P[q][3])<18)say('young',q,yy-y(P[q][3]));ROWS.filter(r=>r[7]===a||r[8]===a||r[7]===b||r[8]===b).forEach(k=>y(k[3])&&y(k[3])<yy&&say('kid before wedding',k[0],k[3],yy))}
const ids=[...JSON.stringify([X.HISTORY,X.TIMELINE]).matchAll(/data-p=\\"(\w+)\\"/g)].map(m=>m[1]).concat(Object.keys(X.FACTS),Object.keys(X.PICTURES),X.CURIOSITIES.map(c=>c[0]),Object.keys(REL));ids.forEach(i=>P[i]||say('ref',i));
say(ROWS.length,'people',new Set(Object.values(X.PICTURES).flat().map(p=>p[0])).size,'pictures','dna',X.DNA.groups.flatMap(g=>g[1]).reduce((s,q)=>s+q[1],0));
const direct=new Set();const up=(i,d)=>{if(!i)return 0;direct.add(i);return Math.max(d,up(P[i][7],d+1),up(P[i][8],d+1))};say('gens',up('iris',1),'direct',direct.size-1);
