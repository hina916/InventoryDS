layout("items","Items","Add, edit, view and delete inventory items");
const $=id=>document.getElementById(id),F=["id","title","author","category","year","isbn","copies","cover"];let editing=null,page=1;const PER=6;
function refill(){const cs=[...new Set(S.books.map(b=>b.category))].sort();$("cl").innerHTML=cs.map(c=>`<option>${esc(c)}`).join("");const v=$("cf").value;$("cf").innerHTML='<option value="">All categories</option>'+cs.map(c=>`<option ${c==v?"selected":""}>${esc(c)}</option>`).join("")}
function render(){refill();const q=$("q").value.toLowerCase(),c=$("cf").value;
  const l=S.books.filter(b=>(!c||b.category==c)&&(b.title+b.author).toLowerCase().includes(q));const pages=Math.max(1,Math.ceil(l.length/PER));if(page>pages)page=pages;
  $("tb").innerHTML=l.slice((page-1)*PER,page*PER).map(b=>`<tr><td>${b.cover?`<img class="cover" src="${esc(b.cover)}" alt="" onerror="this.style.visibility='hidden'">`:'<div class="cover"></div>'}</td><td>${esc(b.id)}</td><td>${esc(b.title)}</td><td>${esc(b.author)}</td><td>${esc(b.category)}</td><td>${b.year}</td><td><span class="tag ${b.available?"ok":"no"}">${b.available?b.available+"/"+b.copies+" in stock":"Out of stock"}</span></td><td><button class="btn sm alt" data-v="${esc(b.id)}">View</button> <button class="btn sm alt" data-e="${esc(b.id)}">Edit</button> <button class="btn sm del" data-d="${esc(b.id)}">Delete</button></td></tr>`).join("")||`<tr><td colspan="8" class="empty">No books match. Add an item above or clear the filters.</td></tr>`;
  $("pg").innerHTML=Array.from({length:pages},(_,i)=>`<button class="btn sm ${i+1==page?"":"alt"}" data-p="${i+1}">${i+1}</button>`).join("")}
function clear(){F.forEach(f=>$(f).value="");editing=null;$("id").disabled=false;$("ft").textContent="Add an item"}
$("save").onclick=()=>{const v={};F.forEach(f=>v[f]=$(f).value.trim());
  if(!v.id||!v.title||!v.author||!v.category)return toast("ID, name, supplier and category are required",1);
  const yr=+v.year,cp=+v.copies;if(!(yr>=1000&&yr<=new Date().getFullYear()))return toast("Enter a valid year",1);
  if(!(cp>=1&&Number.isInteger(cp)))return toast("Quantity must be a whole number of at least 1",1);
  if(v.isbn&&!/^[A-Za-z0-9-]{3,20}$/.test(v.isbn))return toast("SKU must be 3-20 letters, digits or dashes",1);
  if(editing){const b=S.books.find(x=>x.id==editing);S.undo.push({t:"edit",old:{...b}});const used=b.copies-b.available;if(cp<used)return toast(used+" units are issued; quantity cannot go below that",1);
    Object.assign(b,{title:v.title,author:v.author,category:v.category,year:yr,isbn:v.isbn,copies:cp,available:cp-used,cover:v.cover});log("Edited "+b.title);toast("Item updated")}
  else{if(S.books.some(b=>b.id.toLowerCase()==v.id.toLowerCase()))return toast("Item ID already exists",1);
    const b={id:v.id,title:v.title,author:v.author,category:v.category,year:yr,isbn:v.isbn,copies:cp,available:cp,cover:v.cover,added:Date.now()};S.books.push(b);S.undo.push({t:"add",id:b.id});log("Added "+b.title);toast("Item added")}
  save();clear();render()};
$("clr").onclick=clear;$("qc").onclick=()=>{$("q").value="";$("cf").value="";render()};$("q").oninput=()=>{page=1;render()};$("cf").onchange=()=>{page=1;render()};
$("undo").onclick=()=>{const a=S.undo.pop();if(!a)return toast("Nothing to undo",1);
  if(a.t=="add")S.books=S.books.filter(b=>b.id!=a.id);else if(a.t=="edit"){const i=S.books.findIndex(b=>b.id==a.old.id);S.books[i]=a.old}else S.books.push(a.old);
  log("Undid "+a.t);save();render();toast("Undid last "+a.t+" (stack pop)")};
document.addEventListener("click",e=>{const t=e.target;if(t.dataset.p){page=+t.dataset.p;render()}
  const find=id=>S.books.find(b=>b.id==id);
  if(t.dataset.v){const b=find(t.dataset.v);showHTML(`<h3>${esc(b.title)}</h3>${b.cover?`<img src="${esc(b.cover)}" alt="" style="max-height:160px;border-radius:6px">`:""}<p>${esc(b.author)}<br>${esc(b.category)}, ${b.year}<br>SKU: ${esc(b.isbn||"n/a")}<br>ID: ${esc(b.id)}<br>Units: ${b.available}/${b.copies} in stock</p>`)}
  if(t.dataset.e){const b=find(t.dataset.e);F.forEach(f=>$(f).value=b[f]||"");$("id").disabled=true;editing=b.id;$("ft").textContent="Edit item "+b.id;scrollTo({top:0,behavior:"smooth"})}
  if(t.dataset.d){const b=find(t.dataset.d);if(b.available<b.copies)return toast("Return all issued units before deleting this item",1);
    confirmBox(`Delete "${b.title}"?`,()=>{S.books=S.books.filter(x=>x!=b);S.undo.push({t:"delete",old:b});log("Deleted "+b.title);save();render();toast("Item deleted")})}});
render();
