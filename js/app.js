/* Shared core: data structures, storage, layout, toasts */
class Node{constructor(v){this.value=v;this.next=null}}
class LinkedList{ // singly linked list: newest activity inserted at head
  constructor(){this.head=null;this.size=0}
  addFirst(v){const n=new Node(v);n.next=this.head;this.head=n;this.size++;if(this.size>50)this.removeLast()}
  removeLast(){if(!this.head)return;if(!this.head.next){this.head=null;this.size=0;return}let c=this.head;while(c.next.next)c=c.next;c.next=null;this.size--}
  toArray(){const a=[];for(let c=this.head;c;c=c.next)a.push(c.value);return a}
  static from(a){const l=new LinkedList();[...a].reverse().forEach(v=>l.addFirst(v));return l}}
class Queue{constructor(a=[]){this.items=a}enqueue(x){this.items.push(x)}dequeue(){return this.items.shift()}peek(){return this.items[0]}get size(){return this.items.length}} // FIFO
class Stack{constructor(a=[]){this.items=a}push(x){this.items.push(x);if(this.items.length>20)this.items.shift()}pop(){return this.items.pop()}peek(){return this.items[this.items.length-1]}get size(){return this.items.length}} // LIFO

const SAMPLE=[["I101","Dell Latitude Laptop","Dell Pakistan","Electronics",2023,"EL-LAP-001",12],["I102","Wireless Mouse","Logitech","Electronics",2022,"EL-MOU-002",40],["I103","Mechanical Keyboard","Keychron","Electronics",2023,"EL-KEY-003",25],["I104","A4 Paper Ream","PaperOne","Stationery",2024,"ST-PAP-004",120],["I105","Ballpoint Pens (box)","Dollar","Stationery",2024,"ST-PEN-005",60],["I106","Office Chair","Interwood","Furniture",2021,"FU-CHR-006",18],["I107","Standing Desk","Boss","Furniture",2022,"FU-DSK-007",8],["I108","Whiteboard Markers","Dollar","Stationery",2024,"ST-MRK-008",75],["I109","Network Switch 24-port","TP-Link","Networking",2023,"NW-SWT-009",6],["I110","Cat6 Cable Roll","D-Link","Networking",2022,"NW-CAB-010",10],["I111","Projector","Epson","Electronics",2021,"EL-PRJ-011",5],["I112","First Aid Kit","Safeguard","Safety",2023,"SF-FAK-012",15]]
.map(([id,title,author,category,year,isbn,copies])=>({id,title,author,category,year,isbn,copies,available:copies,cover:"",added:Date.now()}));
const S={books:[],loans:[],reserve:new Queue(),activity:new LinkedList(),undo:new Stack()};
function load(){const g=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
  S.books=localStorage.getItem("ims_books")?g("ims_books",[]):JSON.parse(JSON.stringify(SAMPLE));
  S.loans=g("ims_loans",[]);S.reserve=new Queue(g("ims_queue",[]));S.activity=LinkedList.from(g("ims_activity",[]));S.undo=new Stack(g("ims_undo",[]));save()}
function save(){localStorage.setItem("ims_books",JSON.stringify(S.books));localStorage.setItem("ims_loans",JSON.stringify(S.loans));
  localStorage.setItem("ims_queue",JSON.stringify(S.reserve.items));localStorage.setItem("ims_activity",JSON.stringify(S.activity.toArray()));localStorage.setItem("ims_undo",JSON.stringify(S.undo.items))}
function log(msg){S.activity.addFirst({msg,time:new Date().toLocaleString()});save()}
function resetData(){["books","loans","queue","activity","undo"].forEach(k=>localStorage.removeItem("ims_"+k));load();toast("Sample data restored")}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(m,err){const t=document.createElement("div");t.className="toast"+(err?" err":"");t.textContent=m;document.getElementById("toasts").append(t);setTimeout(()=>t.remove(),3200)}
function confirmBox(text,onYes){const d=document.getElementById("dlg");d.innerHTML=`<h3>Confirm</h3><p>${esc(text)}</p><div class="row"><button class="btn del" id="y">Yes, continue</button><button class="btn alt" id="n">Cancel</button></div>`;d.showModal();d.querySelector("#y").onclick=()=>{d.close();onYes()};d.querySelector("#n").onclick=()=>d.close()}
function showHTML(h){const d=document.getElementById("dlg");d.innerHTML=h+`<div class="row"><button class="btn alt" onclick="this.closest('dialog').close()">Close</button></div>`;d.showModal()}
const NAV=[["index","fa-gauge","Dashboard"],["items","fa-box","Items"],["searching","fa-magnifying-glass","Searching"],["sorting","fa-arrow-down-a-z","Sorting"],["visualizer","fa-chart-column","Visualizer"],["issue-return","fa-right-left","Issue & Return"]];
function layout(page,title,sub){load();const cur=page;
  document.body.insertAdjacentHTML("afterbegin",`<button id="menu" aria-label="Menu"><i class="fa-solid fa-bars"></i></button><aside id="side"><h2><i class="fa-solid fa-boxes-stacked"></i> InventoryDS</h2>${NAV.map(n=>`<a href="${n[0]}.html" class="${n[0]==cur?"on":""}"><i class="fa-solid ${n[1]}"></i>${n[2]}</a>`).join("")}<a href="#" id="rst"><i class="fa-solid fa-rotate-left"></i>Reset sample data</a></aside><div id="toasts"></div><dialog id="dlg"></dialog>`);
  document.querySelector("main").insertAdjacentHTML("afterbegin",`<h1>${title}</h1><p class="sub">${sub}</p>`);
  document.getElementById("menu").onclick=()=>document.getElementById("side").classList.toggle("open");
  document.getElementById("rst").onclick=e=>{e.preventDefault();confirmBox("Delete all changes and restore the sample items?",()=>{resetData();setTimeout(()=>location.reload(),600)})}}
