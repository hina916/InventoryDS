layout("issue-return","Issue & Return","Issue stock, track returns, and manage the restock request queue");
const $=id=>document.getElementById(id),today=()=>new Date().toISOString().slice(0,10);
$("due").value=new Date(Date.now()+14*864e5).toISOString().slice(0,10);
function render(){$("bk").innerHTML=S.books.map(b=>`<option value="${esc(b.id)}">${esc(b.title)} (${b.available} in stock)</option>`).join("")||"<option value=''>No books</option>";
  $("qv").innerHTML=S.reserve.size?S.reserve.items.map((r,i)=>`<div style="padding:5px 0">${i+1}. ${esc(r.name)} (${esc(r.sid)}) for ${esc(r.title)}</div>`).join(""):'<div class="empty">No requests. Request restock for an item that is out of stock.</div>';
  const h=S.activity.toArray().filter(a=>/Issued|Returned/.test(a.msg)).slice(0,6);$("hv").innerHTML=h.length?h.map(a=>`<div style="padding:5px 0">${esc(a.msg)}<br><small>${esc(a.time)}</small></div>`).join(""):'<div class="empty">No issue history yet.</div>';
  $("tb").innerHTML=[...S.loans].reverse().map((l,i)=>`<tr><td>${esc(l.title)}</td><td>${esc(l.name)} (${esc(l.sid)})</td><td>${l.issued}</td><td>${l.due}</td><td>${l.returned||'<span class="tag no">Out</span>'}</td><td>${l.returned?"":`<button class="btn sm" data-r="${l.n}">Return</button>`}</td></tr>`).join("")||'<tr><td colspan="6" class="empty">No loans yet. Issue stock above.</td></tr>'}
function who(){const name=$("sn").value.trim(),sid=$("si").value.trim();if(!name||!sid){toast("Enter name and employee ID",1);return null}return{name,sid}}
$("issue").onclick=()=>{const w=who();if(!w)return;const b=S.books.find(x=>x.id==$("bk").value);if(!b)return toast("Select an item",1);
  if(!b.available)return toast("Out of stock. Use Request restock to join the queue",1);if($("due").value<=today())return toast("Return-by date must be after today",1);
  b.available--;S.loans.push({n:Date.now(),id:b.id,title:b.title,...w,issued:today(),due:$("due").value,returned:null});log(`Issued "${b.title}" to ${w.name}`);save();render();toast("Item issued")};
$("rsv").onclick=()=>{const w=who();if(!w)return;const b=S.books.find(x=>x.id==$("bk").value);if(!b)return toast("Select an item",1);
  if(b.available)return toast("This item is in stock, issue it directly",1);S.reserve.enqueue({...w,id:b.id,title:b.title});log(`${w.name} requested restock of "${b.title}"`);save();render();toast("Added to restock queue")};
document.addEventListener("click",e=>{const n=e.target.dataset.r;if(!n)return;const l=S.loans.find(x=>x.n==n),b=S.books.find(x=>x.id==l.id);
  l.returned=today();if(b)b.available++;log(`Returned "${l.title}" from ${l.name}`);
  const i=S.reserve.items.findIndex(r=>r.id==l.id);if(i>=0){const r=S.reserve.items.splice(i,1)[0];toast(`Next in restock queue for this item: ${r.name} (${r.sid})`);log(`Restock request fulfilled for ${r.name}`)}else toast("Item returned");save();render()});
render();
