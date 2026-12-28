layout("visualizer","Algorithm Visualizer","Enter your own numbers, watch each step and compare algorithms");
const $=id=>document.getElementById(id);
// name: [best, average, worst, space]
const INFO={"Linear Search":["O(1)","O(n)","O(n)","O(1)"],"Binary Search":["O(1)","O(log n)","O(log n)","O(1)"],"Bubble Sort":["O(n)","O(n²)","O(n²)","O(1)"],"Selection Sort":["O(n²)","O(n²)","O(n²)","O(1)"],"Merge Sort":["O(n log n)","O(n log n)","O(n log n)","O(n)"],"Quick Sort":["O(n log n)","O(n log n)","O(n²)","O(log n) avg, O(n) worst"]};
// run an algorithm on a copy, recording every step
function solve(name,input,key){const a=[...input],steps=[];let c=0,s=0,found=-1;
 const snap=h=>steps.push({a:[...a],h,c,s});
 const swap=(i,j)=>{if(i!=j){[a[i],a[j]]=[a[j],a[i]];s++;snap([i,j])}};
 if(name=="Linear Search"){for(let i=0;i<a.length;i++){c++;snap([i]);if(a[i]==key){found=i;break}}}
 else if(name=="Binary Search"){a.sort((x,y)=>x-y);let l=0,h=a.length-1;while(l<=h){const m=(l+h)>>1;c++;snap([m]);if(a[m]==key){found=m;break}a[m]<key?l=m+1:h=m-1}}
 else if(name=="Bubble Sort"){for(let i=0;i<a.length-1;i++){let sw=false;for(let j=0;j<a.length-1-i;j++){c++;snap([j,j+1]);if(a[j]>a[j+1]){swap(j,j+1);sw=true}}if(!sw)break}}
 else if(name=="Selection Sort"){for(let i=0;i<a.length-1;i++){let m=i;for(let j=i+1;j<a.length;j++){c++;snap([m,j]);if(a[j]<a[m])m=j}swap(i,m)}}
 else if(name=="Merge Sort"){const ms=(l,h)=>{if(l>=h)return;const m=(l+h)>>1;ms(l,m);ms(m+1,h);const L=a.slice(l,m+1),R=a.slice(m+1,h+1);let i=0,j=0,p=l;while(i<L.length||j<R.length){if(i<L.length&&j<R.length)c++;a[p]=j>=R.length||(i<L.length&&L[i]<=R[j])?L[i++]:R[j++];s++;snap([p]);p++}};ms(0,a.length-1)}
 else{const qs=(l,h)=>{if(l>=h)return;let i=l;for(let j=l;j<h;j++){c++;snap([j,h]);if(a[j]<a[h])swap(i++,j)}swap(i,h);qs(l,i-1);qs(i+1,h)};qs(0,a.length-1)}
 return{a,steps,c,s,found}}
// average of many runs without animation delay
function time(name,d,key){const t=performance.now();for(let i=0;i<200;i++)solve(name,d,key);return(performance.now()-t)/200}
function read(){const p=$("data").value.split(",").map(x=>x.trim()).filter(x=>x!=="");const d=p.map(Number);if(d.length<2||d.length>40||d.some(x=>!Number.isFinite(x))){toast("Enter 2 to 40 numbers separated by commas",1);return null}return d}
function draw(a,h=[],cls="cmp"){const lo=Math.min(0,...a),mx=Math.max(...a)-lo||1;$("bars").innerHTML=a.map((v,i)=>`<div class="bar ${h.includes(i)?cls:""}" style="height:${5+(v-lo)/mx*85}%"><small style="position:absolute;top:-16px;font-size:10px">${v}</small></div>`).join("")}
let run=0;
$("run").onclick=async()=>{const d=read();if(!d)return;const n=$("alg").value,search=n.includes("Search"),k=$("key").value;if(search&&k==="")return toast("Enter a search value",1);
 const id=++run,r=solve(n,d,+k);$("res").textContent="Running...";
 for(const st of r.steps){if(id!=run)return;draw(st.a,st.h);$("res").textContent=`Comparisons: ${st.c} | Swaps/Writes: ${st.s}`;await new Promise(f=>setTimeout(f,+$("sp").value))}
 if(id!=run)return;draw(r.a,search?[r.found]:r.a.map((_,i)=>i),"done");
 $("res").textContent=`${search?(r.found<0?"Not found":"Found at index "+r.found):"Sorted"} | Comparisons: ${r.c} | Swaps/Writes: ${r.s} | Time: ${time(n,d,+k).toFixed(4)} ms`};
$("cmpb").onclick=()=>{const d=read();if(!d)return;const k=$("key").value===""?d[d.length-1]:+$("key").value;
 const rows=Object.keys(INFO).map(n=>({n,...solve(n,d,k),t:time(n,d,k)}));
 $("chart").innerHTML=[["c","Comparisons"],["s","Swaps/Writes"],["t","Time (ms)"]].map(([f,l])=>{const mx=Math.max(...rows.map(r=>r[f]))||1;return`<h4>${l}</h4>`+rows.map(r=>`<div class="cat"><span style="width:105px;font-size:12px">${r.n}</span><i style="width:${r[f]/mx*40}%"></i>${f=="t"?r.t.toFixed(4):r[f]}</div>`).join("")}).join("")+`<p class="sub">Search value used: ${k}. Binary Search sorting time is included in Time.</p>`};
$("alg").innerHTML=Object.keys(INFO).map(n=>`<option>${n}</option>`).join("");
$("cx").innerHTML="<tr><th>Algorithm</th><th>Best</th><th>Average</th><th>Worst</th><th>Space</th></tr>"+Object.entries(INFO).map(([n,v])=>`<tr><td>${n}</td>${v.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("");
$("rnd").onclick=()=>{$("data").value=Array.from({length:12},()=>Math.ceil(Math.random()*99)).join(",");run++;draw(read())};
$("data").onchange=()=>{run++;const d=read();if(d)draw(d)};
draw(read());
