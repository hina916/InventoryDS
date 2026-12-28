layout("searching","Searching","Linear and Binary Search over inventory items, every step shown");
const $=id=>document.getElementById(id);let run=0;
let view=[...S.books];function draw(hl,cls,rows=view){$("tb").innerHTML=rows.map((b,i)=>`<tr class="${i==hl?cls:""}"><td>${i}</td><td>${esc(b.id)}</td><td>${esc(b.title)}</td><td>${esc(b.author)}</td></tr>`).join("")||'<tr><td colspan="4" class="empty">No items to search.</td></tr>'}
function say(m){const d=document.createElement("div");d.textContent=m;$("log").append(d);$("log").scrollTop=1e9}
const wait=()=>new Promise(r=>setTimeout(r,+$("sp").value));
function suggest(){$("sg").innerHTML=S.books.map(b=>`<option value="${esc($("by").value=="id"?b.id:b.title)}">`).join("")}
const norm=(b,by)=>String(b[by]).toLowerCase();
async function search(){const id=++run,by=$("by").value,key=$("key").value.trim().toLowerCase();$("log").innerHTML="";$("res").textContent="";
  if(!key)return toast("Enter a value to search",1);if(!S.books.length)return toast("No items to search",1);
  let cmp=0,found=-1;
  if($("alg").value=="linear"){view=[...S.books];draw(-1);
    for(let i=0;i<view.length;i++){if(id!=run)return;cmp++;draw(i,"hit");const ok=norm(view[i],by)==key;say(`Step ${cmp}: index ${i} (${view[i][by]}) ${ok?"= match":"≠ "+key}`);await wait();if(ok){found=i;break}}}
  else{view=[...S.books].sort((a,b)=>norm(a,by)<norm(b,by)?-1:norm(a,by)>norm(b,by)?1:0);say(`Data sorted by ${by} before searching`);draw(-1);await wait();
    let lo=0,hi=view.length-1;
    while(lo<=hi){if(id!=run)return;const mid=Math.floor((lo+hi)/2);cmp++;draw(mid,"hit");const v=norm(view[mid],by);
      say(`Step ${cmp}: low=${lo}, high=${hi}, mid=${mid} (${view[mid][by]})`);await wait();
      if(v==key){found=mid;break}else if(v<key){say(`  ${v} < ${key}: low = ${mid+1}`);lo=mid+1}else{say(`  ${v} > ${key}: high = ${mid-1}`);hi=mid-1}}}
  if(found>=0){draw(found,"found");$("res").textContent=`Found at index ${found} after ${cmp} comparisons`;say("Result: FOUND")}
  else{draw(-1);$("res").textContent=`Not found after ${cmp} comparisons`;say("Result: NOT FOUND")}}
$("go").onclick=search;$("key").onkeydown=e=>{if(e.key=="Enter")search()};$("by").onchange=suggest;
$("cl").onclick=()=>{run++;$("key").value="";$("log").innerHTML="";$("res").textContent="";view=[...S.books];draw(-1)};
suggest();draw(-1);
