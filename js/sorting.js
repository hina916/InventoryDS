layout("sorting","Sorting","Animated Bubble, Selection, Merge and Quick Sort driven by the real algorithm steps");
const $=id=>document.getElementById(id);
const KEYS={titleAZ:b=>b.title.toLowerCase(),titleZA:b=>b.title.toLowerCase(),year:b=>b.year,id:b=>b.id.toLowerCase()};
let data=[],gen=null,timer=null,paused=false,cmp=0,swp=0,t0=0,elapsed=0;
// Each algorithm is a generator: yields {a:[indices compared],s:[indices swapped/written],m:text}
function less(x,y,k,desc){cmp++;const a=KEYS[k](x),b=KEYS[k](y);return desc?a>b:a<b}
function* bubble(a,k,d){let n=a.length;for(let i=0;i<n-1;i++){let sw=false;for(let j=0;j<n-i-1;j++){yield{c:[j,j+1],m:`Compare ${j} and ${j+1}`};if(less(a[j+1],a[j],k,d)){[a[j],a[j+1]]=[a[j+1],a[j]];swp++;sw=true;yield{s:[j,j+1],m:`Swap ${j} and ${j+1}`}}}if(!sw)break}}
function* selection(a,k,d){for(let i=0;i<a.length-1;i++){let m=i;for(let j=i+1;j<a.length;j++){yield{c:[m,j],m:`Compare min(${m}) with ${j}`};if(less(a[j],a[m],k,d))m=j}if(m!=i){[a[i],a[m]]=[a[m],a[i]];swp++;yield{s:[i,m],m:`Swap ${i} and ${m}`}}}}
function* merge(a,k,d,lo=0,hi=a.length-1){if(lo>=hi)return;const mid=(lo+hi)>>1;yield*merge(a,k,d,lo,mid);yield*merge(a,k,d,mid+1,hi);
  const L=a.slice(lo,mid+1),R=a.slice(mid+1,hi+1);let i=0,j=0,p=lo;
  while(i<L.length&&j<R.length){yield{c:[lo+i,mid+1+j],m:`Merge ${lo}-${hi}: compare`};a[p]=less(R[j],L[i],k,d)?R[j++]:L[i++];swp++;yield{s:[p],m:`Write to position ${p}`};p++}
  while(i<L.length){a[p]=L[i++];swp++;yield{s:[p],m:`Write to position ${p}`};p++}while(j<R.length){a[p]=R[j++];swp++;yield{s:[p],m:`Write to position ${p}`};p++}}
function* quick(a,k,d,lo=0,hi=a.length-1){if(lo>=hi)return;const pv=a[hi];let i=lo-1;yield{m:`Pivot ${pv.title} at ${hi}`};
  for(let j=lo;j<hi;j++){yield{c:[j,hi],m:`Compare ${j} with pivot`};if(less(a[j],pv,k,d)){i++;if(i!=j){[a[i],a[j]]=[a[j],a[i]];swp++;yield{s:[i,j],m:`Swap ${i} and ${j}`}}}}
  if(i+1!=hi){[a[i+1],a[hi]]=[a[hi],a[i+1]];swp++;yield{s:[i+1,hi],m:`Place pivot: swap ${i+1} and ${hi}`}}
  yield*quick(a,k,d,lo,i);yield*quick(a,k,d,i+2,hi)}
const ALG={bubble,selection,merge,quick};
function draw(c=[],s=[],done=false){const vals=data.map(b=>$("by").value=="year"?b.year:null);const mx=Math.max(1,...data.map(b=>b.year));
  $("bars").innerHTML=data.map((b,i)=>{const h=$("by").value=="year"?(b.year-1700)/(mx-1700)*100:(100-i*0)*0+ (30+[...b.title].reduce((x,y)=>x+y.charCodeAt(0),0)%70);
    return`<div class="bar ${done?"done":s.includes(i)?"swp":c.includes(i)?"cmp":""}" style="height:${Math.max(8,h)}%" title="${esc(b.title)} (${b.year})"></div>`}).join("")||'<div class="empty">No items to sort.</div>'}
function say(m){const d=document.createElement("div");d.textContent=m;const l=$("log");l.append(d);if(l.children.length>300)l.firstChild.remove();l.scrollTop=1e9}
function counts(){$("cc").textContent=cmp;$("sc").textContent=swp;$("tm").textContent=elapsed.toFixed(2)}
function reset(){clearTimeout(timer);gen=null;paused=false;cmp=swp=0;elapsed=0;data=[...S.books];$("log").innerHTML="";$("out").innerHTML="";$("st").textContent="";$("pause").textContent="Pause";draw();counts()}
function tick(){if(paused||!gen)return;const t=performance.now();const r=gen.next();elapsed+=performance.now()-t;
  if(r.done){draw([],[],true);counts();$("st").textContent="Sorted!";gen=null;
    $("out").innerHTML=`<ol>${data.map(b=>`<li>${esc(b.title)} (${b.year}, ${esc(b.id)})</li>`).join("")}</ol>`;say(`Done: ${cmp} comparisons, ${swp} swaps/writes`);return}
  const v=r.value;draw(v.c||[],v.s||[]);counts();say(v.m);timer=setTimeout(tick,+$("sp").value)}
$("start").onclick=()=>{if(!S.books.length)return toast("Add items before sorting",1);reset();const k=$("by").value;gen=ALG[$("alg").value](data,k,k=="titleZA");$("st").textContent="Sorting...";tick()};
$("pause").onclick=()=>{if(!gen)return;paused=!paused;$("pause").textContent=paused?"Resume":"Pause";if(!paused)tick()};
$("reset").onclick=reset;$("by").onchange=reset;$("alg").onchange=reset;reset();
