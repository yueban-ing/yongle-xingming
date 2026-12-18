'use strict';
let guided=true;
function timeRange(z){
 const i=2*Z.indexOf(z),hh=h=>String((h+24)%24).padStart(2,'0');
 return hh(i-1)+':00–'+hh(i)+':59';
}
function guideIndex(e,j){
 if(j===4)return Object.values(four(e)).map(x=>x+' '+gloss[x]).join(' ');
 if(e.k!=='戊丁')return '';
 const val=closeRead[j];
 return typeof val==='string'?val:Object.values(val).join(' ');
}
function viewMode(v,g){
 trad=v;guided=g;
 for(let [id,on] of [['trad',v],['plain',!v&&!g],['guide',g]]){
   $(id).classList.toggle('on',on);$(id).setAttribute('aria-pressed',String(on))
 }
}
function missingFour(e,z){
 if(e.k==='癸癸')return '本组卷末转录没有《四字金》，可查看原卷第 19–20 页。';
 if(e.k==='丁丁'&&z==='酉')return '此栏时支疑作“申”，与本组应有的“酉”不合，暂不配句。';
 return '这一栏的字句或时支还不能确认，暂不配句。可点页码核对书影。';
}
function fourTitle(e,z){
 return e.k[1]+z+'时 · '+timeRange(z);
}
function resultCard(e){
 if(!lookup)return '';
 const word=four(e)[branch],p=e.parts[4],z=branch;
 const heading='年干 '+e.k[0]+'　时干 '+e.k[1]+(z?'　时支 '+z:'');
 const body=!z?'只选了干组。输入公历日期和北京时间，可直接找到具体时辰。':word?gloss[word]:missingFour(e,z);
 const meaning=z&&word?'<h3>'+z+'时 · '+word+'</h3>':'';
 const more=e.k==='戊丁'&&z==='卯'?'再读本组的“若要心闲待晚年”。诗说的是何时能安心，未给出起运岁数。':corrections[e.k]&&word?'本组据版面试排，可点页码核对书影。':'';
 const btn=(j,label)=>e.parts[j]?'<button class="mini" onclick="jumpRead('+j+')">'+label+'</button>':'';
 return '<div class="found"><div class="flex"><span>'+heading+'</span><button class="mini push" onclick="branch=lookup=\'\';read()">取消定位</button></div>'+
 (z?'<div class="stamp">《四字金》　'+fourTitle(e,z)+'</div>':'')+meaning+'<p class="yi">'+body+'</p>'+
 (more?'<p class="asideNote">'+more+'</p>':'')+
 '<div class="flex actions"><button id="copyResult" class="mini" onclick="copyResultText()">复制结果</button>'+
 (p?links(e.v,p.lo,p.hi):links(e.v,19,20))+'<button class="mini" onclick="show(\'find\')">重新查书</button></div></div>'+
 '<div class="tabs">'+btn(0,'读格名与全诗')+btn(2,'男命'+(z?' · '+z+'时':''))+btn(3,'女命'+(z?' · '+z+'时':''))+btn(4,'同组各时辰')+btn(5,'郭璞数')+'</div>';
}
function jumpRead(j){
 viewMode(false,true);focusSlot(j);
 if(innerWidth<=1099)$('sec'+j).scrollIntoView({block:'start'});
}
async function copyResultText(){
 const e=get(current),z=branch,w=four(e)[z],p=e.parts[4],button=$('copyResult');
 const s=[e.k+' · '+e.name,'年干 '+e.k[0]+'　时干 '+e.k[1]+(z?'　时支 '+z+'（'+fourTitle(e,z)+'）':''),
 z?'《四字金》'+(w||missingFour(e,z)):'',w?gloss[w]:'','《永乐大典》卷'+e.v+' 第'+(p?p.lo+(p.hi===p.lo?'':'–'+p.hi):'19–20')+'页'].filter(Boolean).join('\n');
 const done=()=>{button.textContent='已复制';setTimeout(()=>button.textContent='复制结果',1800)};
 try{await navigator.clipboard.writeText(s);done()}catch{
  let t=$('fallback');
  if(!t){t=document.createElement('textarea');t.id='fallback';t.readOnly=true;button.closest('.found').append(t)}
  t.value=s;t.select();if(document.execCommand('copy')){t.remove();done()}else button.textContent='请选中文本复制';
 }
}
function pair(a,b){
 return '<div class="pair"><p class="verse">'+mark(a)+'</p>'+(b?'<p class="yi">'+mark(b)+'</p>':'')+'</div>'
}
function fourPanel(e){
 const mapping=four(e),hours=[...Z].filter((z,i)=>i%2===G.indexOf(e.k[1])%2);
 return '<p class="readline">'+(e.k==='戊丁'?'据第 11 页双栏书影分读。':'按时辰排列，白话依字面取意。'+(corrections[e.k]?'本组据版面试排，存疑请对照影印。':''))+'</p>'+
 hours.map(z=>'<div class="hourBlock '+(branch===z?'chosen':'')+'"><div class="stamp">'+fourTitle(e,z)+(branch===z?' · 已定位':'<button class="mini" onclick="locate(\''+e.k[0]+'\',\''+e.k[1]+'\',\''+z+'\')">读此时辰</button>')+'</div>'+pair(mapping[z]||'待校',mapping[z]?gloss[mapping[z]]:missingFour(e,z))+'</div>').join('');
}
function hourPoems(e,j){
 const lines=e.parts[j].text.split('\n'),title=lines.shift();
 if(!lines.length||!lines.every(x=>/^【.】/.test(x)))return '';
 const wd=e.k==='戊丁';
 const rows=lines.map(line=>{
  let z=line[1],meanings=wd?closeRead[j][z].split('|'):[];
  const poem=line.slice(3).match(/[^。！？]+[。！？]?/gu)||[];
  return [z,'<div class="hourBlock '+(z===branch?'chosen':'')+'"><div class="stamp">'+fourTitle(e,z)+'</div>'+
   poem.map((x,n)=>pair(x,meanings[n])).join('')+'</div>']
 });
 const chosen=rows.find(([z])=>z===branch);
 return '<p class="readline">'+mark(title)+(wd?' · 逐联白话':' · 已分时辰，白话待补')+'</p>'+
 (chosen?chosen[1]+'<details><summary>其余五个时辰</summary>'+rows.filter(r=>r!==chosen).map(r=>r[1]).join('')+'</details>':rows.map(r=>r[1]).join(''));
}
// Only add meter-based stops to intact lines with matching stage markers.
function kangReading(text){
 const meter=str=>{
  const n=Array.from(str).length;
  if(![20,28,40,56].includes(n))return str;
  const step=n%7===0?7:5;
  return Array.from(str,(c,i)=>c+((i+1)%step?'':(i+1)%(step*2)?'，':'。')).join('');
 };
 return text.split('\n').map(line=>{
  if(/[，。]/.test(line))return line;
  const m=line.match(/^(诗与分定经同)?(.{56}|.{40})中(.{20}|.{28})([末未])(.{20}|.{28}|.{40}|诗与前中诗同)$/u);
  if(!m)return line;
  return (m[1]?m[1]+'。\n':'')+meter(m[2])+'\n中　'+meter(m[3])+'\n'+m[4]+'　'+meter(m[5]);
 }).join('\n');
}
function guidePart(e,j){
 const p=e.parts[j];let s='';
 if(j===4)s=fourPanel(e);
 else if(j===2||j===3)s=hourPoems(e,j);
 else if(e.k==='戊丁'){
  s=(j===5?'<p class="readline">依书影试断，难辨处只释可读部分。阳局、阴局和女流年分列，不能单凭卯时选定一局。</p>':'')+
  closeRead[j].split('\n').map(row=>pair(...row.split('|'))).join('');
 }else if(j===1){
  const lines=kangReading(p.text);
  if(lines!==p.text)s='<p class="readline">依诗句长短试断，“中”和“末”分写不同阶段。白话待补。</p><div class="text">'+mark(lines)+'</div>';
 }else if(j===0){
  let [title,poem,...rest]=p.text.split('\n'),verses=poem.match(/[^。]+。?/gu)||[];
  let first=verses.slice(0,2).join(''),later=verses.slice(2);
  s='<p class="readline">'+mark(title)+'</p>'+pair(first,e.note)+'<p class="stamp">以下为简体试读 · 待细译</p><div class="text">'+mark([...later,...rest].join('\n'))+'</div>';
 }
 if(!s)return '';
 return '<section id="sec'+j+'"><div class="flex"><h3>'+names[j]+'</h3><span class="push"></span>'+links(e.v,p.lo,p.hi)+'</div>'+s+
 '<details class="raw"><summary>对照未加标点的转录</summary><div class="text">'+mark(p.t)+'</div></details></section>';
}
function openReading(){
 const m=/^#read-(\d{1,2})-(\d{1,2})$/.exec(location.hash);
 if(!m||+m[1]>=100||+m[2]>=12||+m[1]%2!==+m[2]%2)return false;
 const k=entries[+m[1]].k;locate(k[0],k[1],Z[+m[2]]);return true
}
