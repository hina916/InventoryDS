layout("index","Dashboard","Live overview of your inventory");
const total=S.books.reduce((a,b)=>a+b.copies,0),avail=S.books.reduce((a,b)=>a+b.available,0),cats={};S.books.forEach(b=>cats[b.category]=(cats[b.category]||0)+1);
document.getElementById("stats").innerHTML=[["Total items",S.books.length],["Units in stock",avail],["Units issued",total-avail],["Categories",Object.keys(cats).length]].map(s=>`<div class="card stat"><b>${s[1]}</b><span>${s[0]}</span></div>`).join("");
const mx=Math.max(1,...Object.values(cats));
document.getElementById("cats").innerHTML=Object.entries(cats).map(([c,n])=>`<div class="cat"><span style="width:120px;font-size:13px">${esc(c)}</span><i style="width:${n/mx*150}px"></i>${n}</div>`).join("")||'<div class="empty">No items yet.</div>';
document.getElementById("added").innerHTML=[...S.books].sort((a,b)=>b.added-a.added).slice(0,3).map(b=>`<div>${esc(b.title)}</div>`).join("")||'<div class="empty">No items yet.</div>';
const acts=S.activity.toArray().slice(0,8);
document.getElementById("act").innerHTML=acts.length?acts.map(a=>`<div style="padding:5px 0;border-bottom:1px solid #e6ecf7">${esc(a.msg)} <small style="color:#6b7794">${esc(a.time)}</small></div>`).join(""):'<div class="empty">No activity yet. Add or issue an item to get started.</div>';
