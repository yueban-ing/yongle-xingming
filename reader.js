'use strict';
const $=s=>document.getElementById(s),vols=BOOK.vols,entries=BOOK.entries,G='甲乙丙丁戊己庚辛壬癸',Z='子丑寅卯辰巳午未申酉戌亥';
const names=['鬼谷分定经','康节前定数','前定易数 · 男命','前定易数 · 女命','四字金','郭璞数'];
const tips=[
'先看格名和起首的诗，再找“此星照命”“述云”等转折。一组之内的诗、星名和散文各起不同作用。',
'有时改用另一个格名。“诗与分定经同”省去了重复的诗，可以回看上节。“中”“末”常用来区分人生阶段。',
'找到时支对应的诗行。此处按原篇保留古代男女分栏，先看具体画面，再看诗里的人如何应对处境。',
'与上栏对照同一时支的意象。闺门、婚配、子嗣等说法反映成书时代对女性角色的期待。',
'以极短的画面概括情境。先辨物象，再看它所处的时令和环境。卷首也有“四字经”的题名。',
'文中有时分阴阳局，有时只说与前某组相同。遇到“同”字可回查原组，注意转录中相似字可能混淆。'];
let current=0,trad=false,filter=-1,branch='',lookup='',sz=19,query='',vi=0,pg=3,scale=1,pageOnly=false,results=[],hitSlot=-1;
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normal=s=>Array.from(s,c=>BOOK.map[c]||c).join('').replace(/[\s。、「」，：“”【】！？；《》、,.]/g,'').toLowerCase();
function mark(s){
 if(!query)return escapeHTML(s);
 let chars=Array.from(s),idx=[],txt='';
 chars.forEach((c,i)=>{let n=normal(c);for(let j=0;j<n.length;j++)idx.push(i);txt+=n});
 let k=0,last=0,out='';
 while((k=txt.indexOf(query,k))>=0){let end=idx[k+query.length-1]+1;out+=escapeHTML(chars.slice(last,idx[k]).join(''))+'<mark>'+escapeHTML(chars.slice(idx[k],end).join(''))+'</mark>';last=end;k+=query.length}
 return out+escapeHTML(chars.slice(last).join(''));
}
const tags=[0,1,2,3,4,5],active=j=>filter===-1||j===filter||(filter===2&&j===3);
function show(id){if(id==="find")$("err").textContent="";$(id).showModal()}
function opt(k,v,l){$(k).add(new Option(l,v))}
for(let k of ['year','hour','gy','gh'])for(let c of G)opt(k,c,c+(k==='gy'?'年':k==='gh'?'时':''));
opt('gz','','时支可选');for(let c of Z)opt('gz',c,c+'时');
let total=0;
vols.forEach((v,i)=>{
 opt('sv',i,'卷 '+v.v);opt('volume',v.v,'卷 '+v.v);
 let start=total+1;total+=v.pages.length;
 $('links').insertAdjacentHTML('beforeend','<div>卷 '+v.v+' · 原卷 2–'+v.pages.at(-1).p+' 页 · 合印 '+start+'–'+total+' 页<br><a href="'+v.v+'.pdf" target="_blank">原卷 PDF</a><a href="https://zh.wikisource.org/w/index.php?oldid='+v.rev+'" target="_blank">转录修订版</a><a href="https://commons.wikimedia.org/wiki/File:永樂大典'+v.v+'.pdf" target="_blank">扫描来源</a></div>')
});
function buttons(){
 $('keygrid').innerHTML=entries.map((e,i)=>'<button title="'+escapeHTML(e.name)+'" class="'+(current===i?'on':'')+'" onclick="selectKey('+i+')">'+e.k+'</button>').join('');
}
const first=entries[0];
function original(v,a,b,old){return Array.from(vols[v].pages.map(p=>p[old?'t':'s']).join('')).slice(a,b).join('')}
const preface=original(0,0,first.a,true);
const preView=original(0,0,first.a,false);
const pre={k:'卷首',name:'诸家序与检数起例',v:18764,lo:2,hi:3,parts:[{t:preface,text:preView,lo:2,hi:3}],note:'卷首目录、检数起例、鬼谷子分定经序、康节前定数序、四字经序、郭璞数序'};
const get=i=>i===-1?pre:entries[i];
for(let e of [pre,...entries]){
 e.tokens=e.parts.map((p,j)=>p?normal((e===pre?'':names[j])+p.t+' '+p.text+' '+guideIndex(e,j)):'');
 e.meta=normal(e.k+e.name+'卷'+e.v);e.intro=normal(e.note);
}
function match(i){
 const e=get(i);
 if($('volume').value&&+$('volume').value!==e.v||$('year').value&&$('year').value!==e.k[0]||$('hour').value&&$('hour').value!==e.k[1])return false;
 if(!query)return i>=0;
 if(query.length===2&&[...query].every(c=>G.includes(c)))return e.k===query;
 if(e.meta.includes(query)||e.intro.includes(query))return true;
 return e.tokens.some(x=>x.includes(query))
}
function slot(e){if(e.k===query)return -1;return query?e.tokens.findIndex(t=>t.includes(query)):-1}
function listed(scroll=false){
 results=[-1,...entries.map((_,i)=>i)].filter(match);
 $('count').textContent=query?'找到 '+results.length+' 项':'干组 '+results.length+' / 100';
 $('list').innerHTML=results.map(i=>{const e=get(i),j=slot(e);
 let where='卷 '+e.v+'　原卷 '+e.lo+'–'+e.hi+' 页';
 if(query&&j>=0&&i>=0)where=names[j]+' · '+e.parts[j].lo+' 页起';
 return '<button data-i="'+i+'" class="'+(i===current&&!pageOnly?'on':'')+'" onclick="choose('+i+')"><b>'+e.k+'</b><span>'+mark(e.name)+'</span><small>'+where+'</small></button>'
 }).join('')||'<p style="padding:15px">没有匹配，试试缩短词语或清空筛选。当前读页保持不变。</p>';
 if(scroll)document.querySelector('#list .on')?.scrollIntoView({block:'nearest'});
}
function clearOpts(){for(let s of ['search','volume','year','hour'])$(s).value='';query=''}
function reset(){clearOpts();branch=lookup='';filter=-1;$('family').value=-1;choose(0)}
function change(){
 branch=lookup='';
 query=normal($('search').value.trim());
 listed();if(results.length)choose(results[0],false,false);
}
$('search').oninput=change;for(let s of ['year','hour','volume'])$(s).onchange=change;
function selectKey(i){branch=lookup='';$('grid').close();clearOpts();choose(i,true)}
function choose(i,scroll=false,jump=true){
 if(i!==current||!lookup)branch=lookup='';
 viewMode(trad,guided);
 current=i;pageOnly=false;
 if(i<0){filter=-1;$('family').value=-1}
 const e=get(i);hitSlot=slot(e);
 if(query&&hitSlot>=0&&!active(hitSlot)){filter=-1;$('family').value=-1}
 listed(scroll);buttons();read();
 let p=hitSlot>=0?e.parts[hitSlot]:e.parts.find((p,j)=>p&&active(j));
 scan(e.v-18764,branch&&filter===-1?(e.parts[4]?.lo||19):(p?.lo||e.lo));
 if(query&&hitSlot>=0&&e===pre){scan(0,vols[0].pages.slice(0,2).find(x=>normal(x.s).includes(query))?.p||2)}
 if(query&&hitSlot>=0&&e!==pre){
  let part=e.parts[hitSlot];
  let v=vols[vi];
  let q=v.pages.find(x=>x.p>=part.lo&&x.p<=part.hi&&normal(x.s).includes(query));
  if(q)scan(vi,q.p);else {let pp=v.pages.find((x,i)=>x.p>=part.lo&&x.p<part.hi&&normal(x.s+v.pages[i+1].s).includes(query));if(pp)scan(vi,pp.p)}
 }
 if(jump&&innerWidth<=1099)$('reader').scrollIntoView();
}
function fold(){
 if(innerWidth<=1099){$('layout').classList.remove('wide');$('fac').scrollIntoView();return}
 $('layout').classList.toggle('wide');$('fold').textContent=$('layout').classList.contains('wide')?'展开影印':'收起影印';
}
function size(d){sz=Math.max(14,Math.min(32,sz+d));document.documentElement.style.setProperty('--font',sz+'px')}
function setMode(v,g=false){
 if(g&&pageOnly){viewMode(false,true);choose(current);return}
 viewMode(v,g);pageOnly?readPage():read()
}
$('family').onchange=()=>{
 filter=+$('family').value;
 if(current<0)current=0;
 pageOnly=false;listed();read();
 const e=get(current);scan(e.v-18764,e.parts.find((p,j)=>active(j)&&p)?.lo||e.lo)
};
function toScan(v,p){
 $('layout').classList.remove('wide');$('fold').textContent=innerWidth>1099?'收起影印':'查看影印';scan(v,p);if(innerWidth<=1099)$('fac').scrollIntoView()
}
function links(v,a,b){
 let s='';for(let p=a;p<=b;p++)s+='<button class="mini" onclick="toScan('+(v-18764)+','+p+')">第 '+p+' 页</button>';return s
}
function tag(e,j){
 let p=e.parts[j],h=names[j];
 if(!p)return '<section id="sec'+j+'"><h3>'+h+'</h3><p class="warn">这一组的卷末转录未见此节，未从别本补入。请核对原卷第19–20页。</p>'+links(e.v,19,20)+'</section>';
 if(guided){const html=guidePart(e,j);if(html)return html}
 let text=trad?p.t:p.text;
 if(!trad&&j===4)text=Object.entries(four(e)).map(([z,w])=>'【'+z+'】'+w).join('\n');
 if(!trad&&j===1)text=kangReading(p.text);
 let rows=text.split('\n').filter(Boolean).map(r=>'<span'+(branch&&r.startsWith('【'+branch+'】')?' class="hr"':'')+'>'+mark(r)+'</span>').join('\n');
 let warn=branch&&j>=2&&j<=4&&!trad&&!(j===4?four(e)[branch]:e.hour[j]?.includes(branch))?'<p class="warn">本段的六个时支未能可靠拆分，请查书影。</p>':'';
 let extra=j===5?[...new Set(Array.from(p.text.matchAll(/前([甲乙丙丁戊己庚辛壬癸]{2})同/g),m=>m[1]))].filter(k=>k!==e.k).map(k=>'<button class="mini" onclick="cross(\''+k+'\')">参见 '+k+' ↗</button>').join(' '):'';
 return '<section id="sec'+j+'"><div class="flex"><h3>'+h+'</h3><span class="push"></span>'+links(e.v,p.lo,p.hi)+'</div><p class="readline">'+tips[j]+(guided?' 本节暂为简体试读，白话待补。':'')+'</p>'+warn+'<div class="text">'+rows+'</div>'+extra+'</section>'
}
function cross(k){clearOpts();filter=5;$('family').value=5;choose(entries.findIndex(e=>e.k===k),true)}
function read(){
 const e=get(current),seq=current<0;
 $('family').disabled=seq;$('pref').classList.toggle('on',seq);
 $('read').innerHTML='<div class="flex muted">卷 '+e.v+'　·　原卷第 '+e.lo+'–'+e.hi+' 页<span class="push badge">'+(guided?(seq?'卷首导读':e.k==='戊丁'?'逐句精读':'开篇与四字金导读'):trad?'转录待校':'简体试读')+'</span></div><h2><b>'+e.k+'</b>'+mark(e.name)+'</h2>'+
 (seq?intro():
 resultCard(e)+
 (e.raw!==e.k?'<div class="warn">转录题首作“'+e.raw+'”，此处按目录次序暂编为“'+e.k+'”。</div>':'')+
 (e.k==='丁丁'?'<div class="warn">此组题头未列「鬼谷分定经」，第一节据位置归类。</div>':'')+
 (guided?'':'<div class="note"><strong>开篇诗意 · 白话导读</strong>'+mark(e.note)+'</div>')+
 (query&&hitSlot>=0?'<div class="tabs">'+tags.filter(j=>e.tokens[j].includes(query)).map(j=>'<button onclick="focusSlot('+j+')">'+names[j]+' ↓</button>').join('')+'</div>':'')+
 tags.filter(active).map(j=>tag(e,j)).join(''))+
 '<p class="muted">转录来源 · 维基文库贡献者，CC BY-SA 4.0。标点和导读为整理者所加，疑字请对照影印。</p>';
 $('reader').scrollTop=0;
 if(query&&hitSlot>0&&active(hitSlot)&&!seq&&innerWidth>1099)position(hitSlot);
}
function position(j){
 let el=$('sec'+j)?.querySelector('mark')||$('sec'+j);
 if(el?.closest('details'))el.closest('details').open=true;
 if(!el)return;
 if(innerWidth>1099)$('reader').scrollTop+=el.getBoundingClientRect().top-$('reader').getBoundingClientRect().top-document.querySelector('.tools').offsetHeight-6;
 else el.scrollIntoView({block:'center'})
}
function focusSlot(j){
 filter=-1;$('family').value=-1;read();position(j);scan(current<0?0:entries[current].v-18764,current===43&&j===2&&branch?11:get(current).parts[j].lo)
}
function intro(){
 let titles=['前定数目录','鬼谷子分定经序','康节前定数序','陈希夷','四字经序','郭璞数序'];
 let x=trad?preface:preView;
 let offsets=titles.map(t=>Array.from(preView.slice(0,preView.indexOf(t))).length).filter(n=>n>0);
 let breaks=new Set(offsets);
 let str=Array.from(x).map((c,i)=>(breaks.has(i)?'\n\n':'')+c).join('');
 return '<div class="note"><strong>起例 · 今译</strong>凡出生那年的天干是甲，出生时为甲子，就在“甲甲”条下找子时。如果年干是乙，时柱仍为甲子，就在“乙甲”条下找子时。其他组合以此类推。</div><div class="flex">'+links(18764,2,3)+'<button onclick="choose(0)">试读甲甲 →</button></div><p class="intro">卷首先列百组干名，再录各家序文。鬼谷序说以年和时起卦，康节序借天地运转谈数。四字经序特别提醒同一时辰难以细分。郭璞数序用卦象、节气和诗数说明篇章规模。这些是序文自述。</p><div class="text">'+mark(str)+'</div>'
}
// Preview sheets load one volume at a time, including on file://.
const sheets=new Map(),loading=new Set();
function showScans(id,pages){
 sheets.set(id,pages);loading.delete(id);
 if(vols[vi].v===id)loadScan(id,pg);
}
function loadScan(id,page){
 const img=$('scan'),sheet=sheets.get(id);
 if(sheet){
   if(sheet[page]){img.hidden=false;img.src='data:image/webp;base64,'+sheet[page];}
   else {img.hidden=true;$('fail').hidden=false}
   return;
 }
 img.hidden=true;
 if(loading.has(id))return;
 const tag=document.createElement('script');
 tag.src='pages-'+id+'.js';loading.add(id);
 tag.onerror=()=>{loading.delete(id);if(vols[vi].v===id)$('fail').hidden=false};
 document.head.appendChild(tag)
}
function scan(v,n){
 vi=v;pg=n;$('sv').value=v;$('pg').innerHTML='';
 for(let p of vols[v].pages)opt('pg',p.p,'第 '+p.p+' 页');
 $('pg').value=n;$('prev').disabled=v===0&&n===2;$('next').disabled=v===7&&n===20;
 let id=vols[v].v;
 $('fail').hidden=true;$('scan').hidden=false;loadScan(id,n);
 $('scan').alt='卷'+id+' · 第'+n+'页';$('pdf').href=(vols[v].local?''+id+'.pdf':vols[v].url)+'#page='+n;
 $('source').href='https://zh.wikisource.org/wiki/Page:永樂大典'+id+'.pdf/'+n;
 $('caption').textContent='原卷第 '+n+' 页 · 合印第 '+(vols.slice(0,v).reduce((a,b)=>a+b.pages.length,0)+n-1)+' 页　黑白预览 · 点按放大';
 $('paper').scrollTop=0;$('paper').scrollLeft=0;
 if(pageOnly)readPage()
}
$('scan').onerror=()=>{$('scan').hidden=true;$('fail').hidden=false};
$('sv').onchange=()=>scan(+$('sv').value,2);$('pg').onchange=()=>scan(vi,+$('pg').value);
function step(d){
 let n=pg+d,v=vi;
 if(n<2&&v>0)n=vols[--v].pages.at(-1).p;
 else if(n>vols[v].pages.at(-1).p&&v<7){n=2;v++}
 if(n>=2&&n<=vols[v].pages.at(-1).p)scan(v,n)
}
function zoom(d){scale=d?Math.min(4,Math.max(.6,scale+d)):1;$('ratio').textContent=Math.round(scale*100)+'%';$('scan').style.width=$('ratio').textContent}
$('scan').onclick=ev=>{let r=ev.target.getBoundingClientRect(),px=(ev.clientX-r.left)/r.width,py=(ev.clientY-r.top)/r.height;zoom(scale===1?1.4:0);let a=$('paper');a.scrollLeft=px*ev.target.clientWidth-a.clientWidth/2;a.scrollTop=py*ev.target.clientHeight-a.clientHeight/2};
function byPage(){pageOnly=true;listed();readPage();if(innerWidth<=1099)$('reader').scrollIntoView()}
function readPage(){
 $('guide').classList.remove('on');$('plain').classList.toggle('on',!trad);$('guide').setAttribute('aria-pressed','false');$('plain').setAttribute('aria-pressed',String(!trad));
 let v=vols[vi],p=v.pages[pg-2];$('family').disabled=true;
 let list=entries.map((e,i)=>e.v===v.v&&e.lo<=pg&&pg<=e.hi?'<button onclick="choose('+i+',true)">'+e.k+' ↗</button>':'').join('');
 $('read').innerHTML='<span class="label">逐页对照 · 未校转录</span><h2>卷 '+v.v+' · 第 '+pg+' 页</h2><div class="tabs"><button onclick="choose('+current+')">返回条目</button>'+list+'</div><div class="text">'+mark(p[trad?'t':'s'])+'</div>';
 $('reader').scrollTop=0
}
function locate(y,h,z){
 if(z&&G.indexOf(h)%2!==Z.indexOf(z)%2){$('err').textContent='时干与时支的阴阳不配，请检查干支，或只选年干、时干。';return}
 $('find').close();clearOpts();filter=-1;$('family').value=-1;viewMode(false,true);
 $('gy').value=y;$('gh').value=h;$('gz').value=z;$('manual').open=false;
 current=G.indexOf(y)*10+G.indexOf(h);branch=z;lookup=y+h+z;
 choose(current,true)
}
function goKey(){locate($('gy').value,$('gh').value,$('gz').value)}
$('birthday').onsubmit=ev=>{
 ev.preventDefault();try{
 let a=$('date').value.split('-').map(Number),t=$('time').value.split(':').map(Number),l=Solar.fromYmdHms(...a,t[0],t[1],0).getLunar();
 locate(l.getYearGanExact(),l.getTimeGan(),l.getTimeZhi())
 }catch(e){$('err').textContent='日期换算失败，请复核日期或改用干支。'}
};
function label(){if(innerWidth<=1099){$('layout').classList.remove('wide');$('fold').textContent='查看影印'}else $('fold').textContent=$('layout').classList.contains('wide')?'展开影印':'收起影印'}
window.addEventListener('resize',label);label();if(!openReading())reset();window.addEventListener('hashchange',openReading);
