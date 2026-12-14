(function(){
"use strict";
const KEY="dividas.v1",MN=["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
const NOMES=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const brl=new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
const $=id=>document.getElementById(id);
const hoje=new Date();
const BLOCOS={resumo:"Resumo do mês",alertas:"Pra ficar de olho",lancar:"Lançar rápido",lista:"Contas do mês",cartoes:"Cartões",perguntas:"Pergunte",patrimonio:"Seu patrimônio",grafico:"Gráfico do ano"};
const ABAS={inicio:["Início","i-home"],contas:["Contas","i-bank"],cartoes:["Cartões","i-card"],receber:["Receber","i-hand"],metas:["Metas","i-target"],rel:["Relatórios","i-chart"]};
const UI0=()=>({tema:"claro",cores:{},fonte:"figtree",tam:"",nome:"Controle Financeiro",
 blocos:["resumo","alertas","lancar","lista","cartoes","perguntas","patrimonio","grafico"].map(id=>({id,on:true})),
 abas:["inicio","cartoes","contas","metas","receber","rel"].map((id,i)=>({id,on:i<4}))});
let S={itens:[],pago:{},renda:0,tema:"",metas:[],entradas:[],cofre:[],contas:[],rendaNome:"",cartoes:[],receber:[],categorias:["Moradia","Alimentação","Transporte","Saúde","Lazer","Educação","Assinaturas","Outros"],ui:null};
let ano=hoje.getFullYear(),mes=hoje.getMonth()+1,chart=null,editId=null,lixo=null,tt=0;
try{const r=localStorage.getItem(KEY);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
let ref=null,tmr=0,mexeu=false;
function status(t){const c=/conta|Atualizado/.test(t)&&!/Sem|sem/.test(t)?"on":/Salvando|Sincroniz/.test(t)?"busy":"";document.querySelectorAll("[data-stt]").forEach(e=>e.textContent=t);document.querySelectorAll("[data-dot]").forEach(e=>e.className=c);const a=$("ajcs");if(a)a.textContent=t}
function empacotar(){return{itens:S.itens,pago:Object.keys(S.pago),renda:S.renda||0,tema:S.tema||"",metas:S.metas,entradas:S.entradas,cofre:S.cofre,contas:S.contas,rendaNome:S.rendaNome||"",cartoes:S.cartoes,receber:S.receber,categorias:S.categorias,cdi:S.cdi||0,ui:S.ui,_t:Date.now()}}
let sujo=false;
function salvar(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
 if(!ref){mexeu=true;return}clearTimeout(tmr);sujo=true;status("Salvando…");
 tmr=setTimeout(()=>{const d=empacotar();
  Promise.resolve().then(()=>ref&&ref.set(d)).then(()=>{sujo=false;try{localStorage.removeItem(KEY+".pend");localStorage.setItem(KEY+".t",String(d._t))}catch(e){}status("Salvo na sua conta")},
   ()=>{sujo=false;try{localStorage.setItem(KEY+".pend","1")}catch(e){}status("Sem conexão: salvo só neste aparelho")})},500)}
const idx=ym=>{const[a,m]=ym.split("-").map(Number);return a*12+m-1};
const ymStr=(a,m)=>a+"-"+String(m).padStart(2,"0");
const ymI=i=>ymStr(Math.floor(i/12),i%12+1);
const fmtYM=s=>MN[+s.slice(5)-1]+"/"+s.slice(0,4);
function ocorre(d,i){const s=idx(d.inicio);
 if(d.tipo==="fixa")return i>=s&&(!d.fim||i<=idx(d.fim));
 if(d.tipo==="parcelada")return i>=s&&i<s+d.parcelas;
 return i===s}
const doMes=(a,m)=>S.itens.filter(d=>ocorre(d,a*12+m-1));
const doIdx=i=>S.itens.filter(d=>ocorre(d,i));
const chave=(d,a,m)=>d.id+"|"+ymStr(a,m);
const soma=l=>l.reduce((t,d)=>t+d.valor,0);
const rendaMes=i=>(S.renda||0)+soma(S.entradas.filter(d=>ocorre(d,i)));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const somaPago=(l,a,m)=>l.reduce((t,d)=>t+(S.pago[chave(d,a,m)]?d.valor:0),0);
const h0=()=>hoje.getFullYear()*12+hoje.getMonth();
const r2=n=>Math.round(n*100)/100;
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
function rotulo(d,a,m){
 if(d.tipo==="parcelada")return"parcela "+(a*12+m-1-idx(d.inicio)+1)+" de "+d.parcelas;
 if(d.tipo==="unica")return"só este mês";
 return d.fim?"todo mês até "+fmtYM(d.fim):"todo mês"}
function el(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function ico(k){const s=document.createElementNS("http://www.w3.org/2000/svg","svg"),u=document.createElementNS("http://www.w3.org/2000/svg","use");u.setAttribute("href","#i-"+k);s.append(u);s.setAttribute("aria-hidden","true");return s}
function btn(c,t,data){const b=el("button",c,t);b.type="button";if(data)Object.keys(data).forEach(k=>b.dataset[k]=data[k]);return b}
/* dinheiro com centavos menores: a "assinatura" visual do app */
function money(v,sinal){if(Math.abs(v)<0.005)v=0;const s=(sinal&&v>0?"+":"")+brl.format(v),i=s.lastIndexOf(","),f=document.createDocumentFragment();
 if(i<0){f.append(s);return f}f.append(s.slice(0,i));const c=el("span","ct",s.slice(i));f.append(c);return f}
function setMoney(e,v,sinal){e.textContent="";e.append(money(v,sinal))}
function mEl(t,c,v,sinal){const e=el(t,c);e.append(money(v,sinal));return e}

/* ===================== aparência ===================== */
const TEMAS={
 claro:["Claro",{"--bg":"#F5F5F2","--sf":"#FFFFFF","--tx":"#17191C","--tx2":"#5F6670","--ac":"#0E7A6B","--ok":"#1F8A4C","--bad":"#C8462B","--warn":"#A86A00"}],
 escuro:["Escuro",{"--bg":"#111315","--sf":"#1A1D20","--tx":"#ECEEF0","--tx2":"#9AA1A9","--ac":"#4FC3A7","--ok":"#5CC98A","--bad":"#F07A5E","--warn":"#E0A93B"}],
 grafite:["Grafite e lima",{"--bg":"#161718","--sf":"#212325","--tx":"#F2F2EF","--tx2":"#A3A6AA","--ac":"#C6F051","--ok":"#8BD86B","--bad":"#FF8466","--warn":"#E6B54A"}],
 areia:["Areia",{"--bg":"#F3EEE5","--sf":"#FFFCF6","--tx":"#2A241C","--tx2":"#6E6455","--ac":"#B4532A","--ok":"#3E8A55","--bad":"#B5372B","--warn":"#9A6A10"}],
 oceano:["Oceano",{"--bg":"#EEF3F7","--sf":"#FFFFFF","--tx":"#13202B","--tx2":"#566676","--ac":"#1D63C9","--ok":"#16824F","--bad":"#C23B3B","--warn":"#A66A00"}],
 floresta:["Floresta",{"--bg":"#EFF2EC","--sf":"#FFFFFF","--tx":"#18211A","--tx2":"#5B6659","--ac":"#2F6B3A","--ok":"#2F8A47","--bad":"#B8432E","--warn":"#977000"}],
 lavanda:["Lavanda",{"--bg":"#F3F1F8","--sf":"#FFFFFF","--tx":"#1D1A26","--tx2":"#625C70","--ac":"#6A4FC4","--ok":"#23875A","--bad":"#C43D52","--warn":"#9C6A00"}],
 noite:["Noite azul",{"--bg":"#0D1420","--sf":"#152031","--tx":"#E7EDF5","--tx2":"#93A3B8","--ac":"#5AA9FF","--ok":"#4CC38A","--bad":"#FF7A6B","--warn":"#E8B04B"}],
 rosa:["Rosa",{"--bg":"#FAF1F3","--sf":"#FFFFFF","--tx":"#2A1A20","--tx2":"#71606A","--ac":"#B83A68","--ok":"#2B8556","--bad":"#C2362F","--warn":"#9E6B00"}],
 contraste:["Alto contraste",{"--bg":"#FFFFFF","--sf":"#FFFFFF","--tx":"#000000","--tx2":"#2E2E2E","--ac":"#0040A8","--ok":"#00672C","--bad":"#AE0019","--warn":"#7A4E00"}]};
const CORES_ED=[["--bg","Fundo","Atrás de tudo"],["--sf","Blocos","Cartões e janelas"],["--tx","Texto","Valores e títulos"],["--tx2","Texto secundário","Legendas e dicas"],["--ac","Destaque","Botões e seleção"],["--ok","Positivo","Sobra, pago, recebido"],["--bad","Negativo","Atraso, falta, excesso"],["--warn","Atenção","Avisos"]];
const FONTES={figtree:["Figtree (padrão)","Figtree:wght@400;500;600"],atkinson:["Atkinson (mais legível)","Atkinson+Hyperlegible:wght@400;700"],nunito:["Nunito (arredondada)","Nunito:wght@400;500;600"],inter:["Inter","Inter:wght@400;500;600"],sistema:["Fonte do celular",""]};
const FNOME={figtree:"Figtree",atkinson:"Atkinson Hyperlegible",nunito:"Nunito",inter:"Inter",sistema:"system-ui"};
function hexRgb(h){h=String(h||"").replace("#","");if(h.length===3)h=h.split("").map(c=>c+c).join("");const n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255]}
function lum(h){const c=hexRgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function mix(a,b,p){const x=hexRgb(a),y=hexRgb(b);return"rgb("+x.map((v,i)=>Math.round(v*p+y[i]*(1-p))).join(",")+")"}
function alpha(a,p){const x=hexRgb(a);return"rgba("+x.join(",")+","+p+")"}
let P={};
function ensureUI(){const d=UI0();if(!S.ui||typeof S.ui!=="object"){S.ui=d;if(S.tema==="dark")S.ui.tema="escuro"}
 const u=S.ui;Object.keys(d).forEach(k=>{if(u[k]==null)u[k]=d[k]});
 const have=new Set(u.blocos.map(b=>b.id));d.blocos.forEach(b=>{if(!have.has(b.id))u.blocos.push(b)});u.blocos=u.blocos.filter(b=>BLOCOS[b.id]);
 const ha=new Set(u.abas.map(b=>b.id));d.abas.forEach(b=>{if(!ha.has(b.id))u.abas.push(Object.assign({},b,{on:false}))});u.abas=u.abas.filter(b=>ABAS[b.id]);
 if(!TEMAS[u.tema])u.tema="claro";if(!FONTES[u.fonte])u.fonte="figtree"}
function aplicarUI(){ensureUI();const u=S.ui,r=document.documentElement,v=Object.assign({},TEMAS[u.tema][1],u.cores||{});
 const esc=lum(v["--bg"])<.25;v["--onac"]=lum(v["--ac"])>.42?"#111315":"#FFFFFF";
 Object.keys(v).forEach(k=>r.style.setProperty(k,v[k]));r.dataset.escuro=esc?"1":"";
 r.style.setProperty("--ff",'"'+FNOME[u.fonte]+'"');
 const lk=$("fonte");if(FONTES[u.fonte][1])lk.href="https://fonts.googleapis.com/css2?family="+FONTES[u.fonte][1]+"&display=swap";
 if(u.tam)r.dataset.tam=u.tam;else delete r.dataset.tam;
 u.vars=v;u.escuro=esc;
 const mt=document.querySelector('meta[name="theme-color"]');if(mt)mt.content=v["--bg"];
 document.querySelectorAll("[data-nome]").forEach(e=>e.textContent=u.nome||"Controle Financeiro");document.title=u.nome||"Controle Financeiro";
 P={bg:v["--bg"],sf:v["--sf"],tx:v["--tx"],tx2:v["--tx2"],tx3:mix(v["--tx2"],v["--bg"],.55),ln:alpha(v["--tx"],.08),ac:v["--ac"],acs:mix(v["--ac"],v["--sf"],.25),ok:v["--ok"],bad:v["--bad"],warn:v["--warn"],sf3:mix(v["--tx"],v["--sf"],.1)};
 if(chart){chart.destroy();chart=null}Object.keys(CH).forEach(k=>{CH[k].destroy();delete CH[k]});
 if(window.Chart){Chart.defaults.font.family=FNOME[u.fonte]+",system-ui,sans-serif";Chart.defaults.color=P.tx2}}

/* ===================== início ===================== */
const DIA=864e5,d0=()=>{const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())};
const pd=s=>{const[a,m,d]=s.split("-").map(Number);return new Date(a,m-1,d)};
const fmtD=s=>{const[a,m,d]=s.split("-");return d+"/"+m+"/"+a};
const iso=t=>t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0");
const rs=v=>brl.format(v).replace(/\s/g,"\u00a0"),rsT=v=>brl.format(v).replace(/\u00a0/g," ");
const anim=()=>window.gsap&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
const nomeCartao=id=>(S.cartoes.find(c=>c.id===id)||{nome:"cartão excluído"}).nome;
const totIdx=i=>soma(doIdx(i));
const ULT={n:0};
function render(){
 ensureUI();
 const i=ano*12+mes-1,l=doMes(ano,mes),t=soma(l),pg=somaPago(l,ano,mes),R=rendaMes(i),sobra=R-t;
 $("mt").textContent=NOMES[mes-1]+" de "+ano;
 const hv=$("hv"),hf=$("hf"),ha=$("hacts");ha.textContent="";hf.textContent="";
 const np=l.filter(d=>S.pago[chave(d,ano,mes)]).length;
 if(R>0){$("hk").textContent=sobra>=0?"Sobra no mês":"Falta no mês";hv.className="hero-v"+(sobra<0?" neg":"");numAnim(hv,Math.abs(sobra),"hero");
  hf.append("Entram ",el("b","",rs(R))," e saem ",el("b","",rs(t)),". ");
  hf.append(l.length?(np===l.length?"Todas as contas estão pagas.":"Você já pagou "+np+" de "+l.length+(l.length===1?" conta.":" contas.")):"Nenhuma conta lançada neste mês.")}
 else{$("hk").textContent="Contas do mês";hv.className="hero-v";numAnim(hv,t,"hero");
  hf.append(l.length?"Você já pagou "+np+" de "+l.length+(l.length===1?" conta. ":" contas. "):"","Informe sua renda para ver quanto sobra.");
  ha.append(btn("pri","Informar minha renda",{renda:"1"}))}
 barra($("hbar"),t?pg/t*100:0);
 setMoney($("hn1"),R);setMoney($("hn2"),t);setMoney($("hn3"),t-pg);
 if(R>0){const ym=ymStr(ano,mes),gd=S.cofre.find(x=>x.auto===ym);
  if(gd)ha.append(btn("sec","Desfazer: sobra foi para o banco ("+rs(gd.valor)+")",{cu:gd.id}));
  else if(sobra>0.004&&i<=h0())ha.append(btn("sec","Levar a sobra de "+rs(sobra)+" para o banco",{cg:ym}))}
 detalhe(t,R);grafico();metas(R);guardarUI();cofre();cartoes();receber();
 if(tab==="rel")relatorios();alertas();patrimonio();ordenarBlocos();nav();
 if(!$("pqr").hidden&&ULT.q)responder(ULT.q,true);
}
function barra(e,pc){pc=Math.max(0,Math.min(100,pc));e.style.width=pc+"%"}
function detalhe(t,R){
 $("lt").textContent="Contas de "+NOMES[mes-1].toLowerCase();
 const L=$("lista");L.textContent="";const l=doMes(ano,mes).slice().sort((a,b)=>b.valor-a.valor||a.nome.localeCompare(b.nome));
 if(!l.length)L.append(el("div","vazio","Nenhuma conta neste mês. Toque em + para lançar."));
 l.forEach(d=>{const p=!!S.pago[chave(d,ano,mes)],r=el("div","row"+(p?" pago":"")),cb=el("input","ck");
  cb.type="checkbox";cb.checked=p;cb.dataset.k=chave(d,ano,mes);cb.setAttribute("aria-label","Marcar "+d.nome+" como pago");
  const b=btn("rb","",{e:d.id});b.append(el("span","nm",d.nome),el("small","",rotulo(d,ano,mes)+(d.cat?" · "+d.cat:"")+(d.cartao?" · "+nomeCartao(d.cartao):"")));
  r.append(cb,b,mEl("span","v",d.valor));L.append(r)});
 const en=[];if(S.renda)en.push([S.rendaNome||"Renda mensal",S.renda,"todo mês"]);
 S.entradas.filter(d=>ocorre(d,ano*12+mes-1)).forEach(d=>en.push([d.nome,d.valor,d.tipo==="unica"?"entrada extra":"todo mês"]));
 if(en.length){L.append(el("span","sub","Entradas do mês"));en.forEach(([n,v,k])=>{const r=el("div","row semck"),w=el("div","rb");w.append(el("span","nm",n),el("small","",k));r.append(w,mEl("span","v pos",v,true));L.append(r)})}
 const f=$("tot");f.textContent="";const pg=somaPago(doMes(ano,mes),ano,mes);
 const add=(k,v,c)=>{const d=el("div");d.append(el("small","",k),mEl("b",c||"",v));f.append(d)};
 if(doMes(ano,mes).length){add("Total das contas",t);add("Falta pagar",t-pg)}}
function cor(k){return P[k]||"#888"}
function grafico(){
 $("ano").textContent=ano;
 const tot=[],pg=[];for(let m=1;m<=12;m++){const l=doMes(ano,m);tot.push(soma(l));pg.push(somaPago(l,ano,m))}
 const rm=tot.map((_,i)=>rendaMes(ano*12+i)),R=rm.some(x=>x>0);
 const gm=$("meses");gm.textContent="";
 tot.forEach((t,i)=>{const m=i+1,b=btn("m"+(R&&rm[i]>0&&t>rm[i]?" over":"")+(m===mes?" sel":""),"",{mes:m});b.append(el("small","",MN[i]),mEl("b","",t));gm.append(b)});
 const s=gm.querySelector(".sel");if(s)requestAnimationFrame(()=>{if(gm.scrollWidth>gm.clientWidth+4)gm.scrollTo({left:s.offsetLeft-(gm.clientWidth-s.offsetWidth)/2,behavior:ULT.n++?"smooth":"auto"})});
 const T=tot.reduce((a,b)=>a+b,0),PG=pg.reduce((a,b)=>a+b,0),ac=tot.filter((t,i)=>rm[i]>0&&t>rm[i]).length;
 const sm=$("sum");sm.textContent="";[["Total do ano",T],["Já pago",PG],["Falta pagar",T-PG]].forEach(([k,v])=>{const d=el("div");d.append(el("small","",k),mEl("b","",v));sm.append(d)});
 if(R){const d=el("div");d.style.gridColumn="1/-1";d.append(el("small","",ac?ac+(ac===1?" mês passa":" meses passam")+" da renda (marcados com ponto vermelho)":"Nenhum mês passa da renda"));sm.append(d)}
 if(typeof Chart==="undefined")return;
 const ds=[{type:"bar",label:"Contas",data:tot,backgroundColor:tot.map((t,i)=>i+1===mes?P.ac:R&&rm[i]>0&&t>rm[i]?alpha(P.bad,.75):P.sf3),borderRadius:6,borderSkipped:false,maxBarThickness:22,order:2}];
 if(R)ds.push({type:"line",label:"Entradas",data:rm,borderColor:P.ok,borderDash:[5,4],pointRadius:0,borderWidth:2,tension:0,order:1});
 const cfg={data:{labels:MN.map(m=>m[0]),datasets:ds},options:{responsive:true,maintainAspectRatio:false,animation:{duration:anim()?700:0},
  onClick:(e,a)=>{if(a&&a.length){mes=a[0].index+1;render()}},
  plugins:{legend:{display:false},tooltip:{backgroundColor:P.tx,titleColor:P.bg,bodyColor:P.bg,padding:10,cornerRadius:10,displayColors:false,callbacks:{title:c=>NOMES[c[0].dataIndex],label:c=>c.dataset.label+": "+rs(c.parsed.y)}}},
  scales:{x:{ticks:{color:P.tx2,font:{size:11}},grid:{display:false},border:{display:false}},y:{beginAtZero:true,ticks:{color:P.tx2,font:{size:11},maxTicksLimit:4,callback:v=>v>=1000?"R$ "+(v/1000).toLocaleString("pt-BR")+" mil":"R$ "+v},grid:{color:P.ln},border:{display:false}}}}};
 if(chart){chart.data=cfg.data;chart.options=cfg.options;chart.update()}else chart=new Chart($("cv"),cfg)}
function toast(msg,undo){$("tm").textContent=msg;$("un").style.display=undo?"":"none";const t=$("toast");t.classList.remove("on");void t.offsetWidth;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>{t.classList.remove("on");lixo=null},6000)}
let rT=0;function renderLogo(ms){clearTimeout(rT);rT=setTimeout(render,ms)}
$("lista").addEventListener("change",e=>{const k=e.target.dataset.k;if(!k)return;const on=e.target.checked,row=e.target.closest(".row");
 if(on)S.pago[k]=1;else delete S.pago[k];row.classList.toggle("pago",on);e.target.classList.remove("pop");if(on){void e.target.offsetWidth;e.target.classList.add("pop")}
 salvar();renderLogo(280)});
$("lista").addEventListener("click",e=>{const b=e.target.closest("button");if(b&&b.dataset.e)abrir(b.dataset.e)});
$("un").onclick=()=>{if(lixo){lixo();lixo=null;salvar();render();$("toast").classList.remove("on")}};
$("meses").addEventListener("click",e=>{const b=e.target.closest("button");if(b){mes=+b.dataset.mes;render()}});
$("mant").onclick=()=>{mes--;if(mes<1){mes=12;ano--}render()};
$("mprox").onclick=()=>{mes++;if(mes>12){mes=1;ano++}render()};
$("ant").onclick=()=>{ano--;render()};$("prox").onclick=()=>{ano++;render()};
$("hentra").onclick=()=>abrirD($("drenda"));
$("hacts").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.renda)return abrirD($("drenda"));
 if(b.dataset.cg){const ym=b.dataset.cg,[a,m]=ym.split("-").map(Number),i=a*12+m-1,v=r2(rendaMes(i)-totIdx(i)),nota="Sobra de "+NOMES[m-1].toLowerCase();
  if(v>0&&!S.cofre.some(x=>x.auto===ym)){const bs=bancos();
   if(bs.length===1){S.cofre.push({id:uid(),conta:bs[0].id,ym,valor:v,nota,auto:ym});salvar();render();toast(rs(v)+" foi para "+bs[0].nome+".",false)}
   else{abrirMov("dep");$("mval").value=v;$("ci").value=ym;$("cn").value=nota;autoYm=ym}}}
 if(b.dataset.cu)removerMov(b.dataset.cu)});
$("renda").oninput=e=>{S.renda=parseFloat(e.target.value)||0;salvar();render()};
$("rnome").oninput=e=>{S.rendaNome=e.target.value;salvar();render()};
$("frenda").onsubmit=e=>{e.preventDefault();fechar($("drenda"))};

/* ===================== janelas ===================== */
function fechar(d){if(!d||!d.open)return;d.classList.add("fechando");setTimeout(()=>{d.classList.remove("fechando");try{d.close()}catch(e){}},180)}
function segs(root){(root||document).querySelectorAll("select[data-seg]").forEach(s=>{let g=s.nextElementSibling;
 if(!g||!g.classList.contains("seg")){g=el("div","seg");g.setAttribute("role","radiogroup");s.after(g);
  g.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;s.value=b.dataset.v;s.dispatchEvent(new Event("change"));segs(g.parentElement)})}
 g.textContent="";[...s.options].forEach(o=>{const b=btn(o.value===s.value?"on":"",o.textContent,{v:o.value});b.setAttribute("role","radio");b.setAttribute("aria-checked",o.value===s.value);b.disabled=s.disabled;g.append(b)})})}
function abrirD(d){segs(d);if(!d.open)d.showModal();const fa=document.activeElement;if(fa&&fa.classList.contains("fx"))fa.blur();if(d.id==="drenda"){$("renda").value=S.renda||"";$("rnome").value=S.rendaNome||""}}
document.addEventListener("click",e=>{const c=e.target.closest("[data-close]");if(c)fechar(c.closest("dialog"));
 const o=e.target.closest("[data-org]");if(o)organizar(o.dataset.org);
 const g=e.target.closest("[data-ir]");if(g)ir(g.dataset.ir)});
document.querySelectorAll("dialog").forEach(d=>{d.addEventListener("click",e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)fechar(d)}});
 d.addEventListener("cancel",e=>{e.preventDefault();fechar(d)})});
function botaoExcluir(form,fn){const a=form.querySelector(".acts"),b=btn("sec perigo","Excluir");a.prepend(b);b.onclick=fn;return b}

/* ===================== dívidas ===================== */
function resumo(){const t=$("ft").value,r=$("rs"),i=$("fi").value,f=$("ff").value,n=parseInt($("fp").value),v=parseFloat($("fv").value);
 r.hidden=!(t==="parcelada"&&i&&f&&n>0);if(r.hidden)return;
 r.textContent=n+(n===1?" parcela":" parcelas")+(v>0?" de "+rs(v)+" · total "+rs(v*n):"")+" (de "+fmtYM(i)+" até "+fmtYM(f)+")"}
function valida(){const t=$("ft").value,i=$("fi").value,f=$("ff").value;
 $("ff").required=t==="parcelada";
 $("ff").setCustomValidity(t!=="unica"&&i&&f&&idx(f)<idx(i)?"O mês final não pode ser antes do início.":"");resumo()}
function deFim(){const i=$("fi").value,f=$("ff").value;if($("ft").value==="parcelada"&&i&&f&&idx(f)>=idx(i))$("fp").value=idx(f)-idx(i)+1;valida()}
function dePar(){const i=$("fi").value,n=parseInt($("fp").value);if($("ft").value==="parcelada"&&i&&n>0)$("ff").value=ymI(idx(i)+n-1);valida()}
function tipoUI(){const t=$("ft").value;$("wp").hidden=t!=="parcelada";$("wf").hidden=t!=="fixa";
 $("lf").textContent="Termina em (opcional)";
 $("li").textContent=t==="unica"?"Mês da conta":"Começa em";if(t==="parcelada")dePar();valida()}
$("ft").onchange=tipoUI;
$("fi").onchange=()=>{if($("ft").value==="parcelada")dePar();else deFim()};
$("ff").onchange=deFim;$("fp").oninput=dePar;$("fv").oninput=resumo;
const fdel=botaoExcluir($("fm"),()=>{const i=S.itens.findIndex(d=>d.id===editId);if(i<0)return;const d=S.itens[i];S.itens.splice(i,1);lixo=()=>S.itens.splice(i,0,d);fechar($("dlg"));salvar();render();toast("“"+d.nome+"” excluída.",true)});
function abrir(id,pre){editId=id||null;const d=id?S.itens.find(x=>x.id===id):pre||null;
 $("dt").textContent=id?"Editar conta":"Nova conta ou gasto";$("mais").hidden=!!id;fdel.hidden=!id;$("ok").hidden=true;
 $("fn").value=d?d.nome:"";$("fv").value=d?d.valor:"";$("ft").value=d?d.tipo:"fixa";
 $("fi").value=d&&d.inicio?d.inicio:ymStr(ano,mes);$("fp").value=d&&d.parcelas?d.parcelas:2;$("ff").value=d&&d.fim?d.fim:"";
 optsDivida(d&&d.cat,d&&d.cartao);tipoUI();abrirD($("dlg"))}
$("novo").onclick=()=>abrir();$("cx").onclick=()=>fechar($("dlg"));
function gravar(){const t=$("ft").value,o={id:editId||uid(),nome:$("fn").value.trim(),valor:r2(parseFloat($("fv").value)),tipo:t,inicio:$("fi").value,cat:$("fcat").value,cartao:$("fcar").value};
 if(t==="parcelada")o.parcelas=Math.max(1,parseInt($("fp").value)||idx($("ff").value)-idx(o.inicio)+1);
 if(t==="fixa"&&$("ff").value&&idx($("ff").value)>=idx(o.inicio))o.fim=$("ff").value;
 if(editId){const i=S.itens.findIndex(d=>d.id===editId);S.itens[i]=o}else S.itens.push(o);
 const[a,m]=o.inicio.split("-").map(Number);ano=a;mes=m;salvar();render();return o}
$("fm").onsubmit=e=>{e.preventDefault();try{const o=gravar();fechar($("dlg"));if(!editId)toast("“"+o.nome+"” lançada em "+NOMES[mes-1].toLowerCase()+".",false)}catch(err){$("ok").className="erro";$("ok").textContent="Não foi possível salvar: "+err.message;$("ok").hidden=false}};
$("mais").onclick=()=>{if(!$("fm").reportValidity())return;
 try{const o=gravar();editId=null;$("ok").className="okmsg";$("ok").textContent="Lançada: "+o.nome+". Pode lançar a próxima.";$("ok").hidden=false;
  $("fn").value="";$("fv").value="";$("rs").hidden=true;$("fn").focus()}catch(e){$("ok").className="erro";$("ok").textContent="Confira os campos.";$("ok").hidden=false}};

/* ===================== compras planejadas ===================== */
function nper(pv,pmt,j){if(pv<=0)return 0;if(!j)return Math.ceil(pv/pmt-1e-9);if(pmt<=pv*j)return Infinity;return Math.ceil(-Math.log(1-pv*j/pmt)/Math.log(1+j)-1e-9)}
function simular(g){const n=nper(g.total-(g.entrada||0),g.parcela,(g.juros||0)/100),H=h0(),L=[];
 if(!isFinite(n)||n<1)return{n,L};
 const T=[];for(let i=0;i<48+n;i++)T[i]=rendaMes(H+i)-totIdx(H+i);
 for(let s=0;s<48;s++){let pior=Infinity;for(let k=s;k<s+n;k++)pior=Math.min(pior,T[k]);
  const sobra=pior-g.parcela;L.push({i:H+s,sobra,st:sobra>=folgaDe(g)?"ok":sobra>=0?"aperto":"nao"})}
 return{n,L,best:L.find(x=>x.st==="ok")||L.find(x=>x.st==="aperto")}}
function cabMeta(c,t,s){const h=el("div","mh");h.append(el("b","",t));c.append(h,el("div","ms",s));return h}
function metas(R){const box=$("lm");box.textContent="";
 const MP=S.metas.filter(g=>g.kind!=="guardar");
 if(!MP.length){box.append(el("div","vazio","Nenhuma compra planejada. Ex.: uma moto de R$ 20.000 pagando R$ 500 por mês."));return}
 MP.forEach(g=>{if(g.modo==="avista"){box.append(cardVista(g,R));return}const r=simular(g),c=el("div","meta");
  cabMeta(c,g.nome,rs(g.total)+(g.entrada?" · entrada "+rs(g.entrada):"")+" · "+(isFinite(r.n)?r.n+" × "+rs(g.parcela):"parcela menor que os juros")+(g.juros?" · "+g.juros+"% a.m.":""));
  const m=el("div","res");
  if(!R)m.textContent="Informe a renda mensal para descobrir o melhor mês.";
  else if(!isFinite(r.n))m.textContent="Aumente a parcela: ela não cobre os juros do mês.";
  else if(!r.best)m.textContent="Nos próximos 4 anos nenhum mês comporta essa parcela junto com as contas atuais.";
  else m.append(r.best.st==="ok"?"Melhor mês para começar: ":"Primeiro mês possível (apertado): ",el("b","",fmtYM(ymI(r.best.i)))," · termina em "+fmtYM(ymI(r.best.i+r.n-1))+" · sobra mínima "+rs(r.best.sobra));
  c.append(m);
  if(R&&r.L.length){const dt=document.createElement("details"),tb=el("div","mm");dt.append(el("summary","","Ver os próximos meses"));
   r.L.slice(0,12).forEach(x=>tb.append(el("span","st "+x.st,fmtYM(ymI(x.i))+" · sobra "+rs(x.sobra))));
   dt.append(tb,el("p","dica","Sobra no mês mais pesado se você começar naquele mês. Verde: cabe com folga. Amarelo: apertado. Vermelho: não cabe."));c.append(dt)}
  const ac=el("div","acts");
  if(R&&r.best)ac.append(btn("pri mini","Lançar em "+fmtYM(ymI(r.best.i)),{l:g.id}));
  ac.append(btn("sec mini","Editar",{me:g.id}));c.append(ac);box.append(c)})}
function folgaDe(g){return g.folga!=null?g.folga:(g.margem||0)*(S.renda||0)/100}
function simularVista(g){const H=h0(),f=folgaDe(g),L=[];
 for(let s=0;s<36;s++){const i=H+s,livre=rendaMes(i)-totIdx(i)-f;L.push({i,livre,st:livre>=g.total?"ok":"nao"})}
 return{L,best:L.find(x=>x.st==="ok")}}
function fundos(g){const o={bancos:[],fluxo:[],juntar:[]};
 S.contas.forEach(c=>{const s=saldoDe(c.id);if(s<=0.001)return;(c.tipo==="banco"?o.bancos:c.fluxo?o.fluxo:o.juntar).push({nome:c.nome,s,cobre:s>=g.total})});
 o.soma=o.bancos.reduce((a,x)=>a+x.s,0);return o}
function cardVista(g,R){const r=simularVista(g),f=fundos(g),c=el("div","meta");
 cabMeta(c,g.nome,"À vista · "+rs(g.total)+(folgaDe(g)?" · folga de "+rs(folgaDe(g)):""));
 const cob=f.bancos.filter(x=>x.cobre).concat(f.fluxo.filter(x=>x.cobre)),sm=f.bancos.length>1&&f.soma>=g.total&&!f.bancos.some(x=>x.cobre);
 if(cob.length||sm)c.append(el("div","aviso",(cob.length?"Você já tem esse dinheiro em "+cob.map(x=>x.nome+" ("+rs(x.s)+")").join(", "):"Somando os bancos você já tem "+rs(f.soma))+"."));
 const m=el("div","res");
 if(!R&&!S.entradas.length)m.textContent="Informe a renda mensal para descobrir o melhor mês.";
 else if(!r.best)m.textContent="Nos próximos 3 anos nenhum mês tem sobra livre para pagar "+rs(g.total)+".";
 else m.append("Melhor mês de compra: ",el("b","",fmtYM(ymI(r.best.i)))," · sobra livre "+rs(r.best.livre));
 c.append(m);
 f.juntar.filter(x=>x.cobre).forEach(x=>c.append(el("p","dica","O cofrinho "+x.nome+" tem "+rs(x.s)+", mas é só para juntar: não é recomendado usar nesta compra.")));
 if((R||S.entradas.length)&&r.L.length){const dt=document.createElement("details"),tb=el("div","mm");dt.append(el("summary","","Ver os próximos meses"));
  r.L.slice(0,12).forEach(x=>tb.append(el("span","st "+x.st,fmtYM(ymI(x.i))+" · livre "+rs(x.livre))));
  dt.append(tb,el("p","dica","Livre = entradas do mês, menos as contas, menos a folga."));c.append(dt)}
 const ac=el("div","acts");ac.append(btn("sec mini","Editar",{me:g.id}));c.append(ac);return c}
let metaId=null;
function gmUI(){const a=$("gm").value==="avista";$("gwp").hidden=a;$("gwj").hidden=a;$("gwe").hidden=a;$("gp").required=!a}
$("gm").onchange=gmUI;
const gdel=botaoExcluir($("fg"),()=>{S.metas=S.metas.filter(x=>x.id!==metaId);fechar($("dg"));salvar();render()});
function abrirMeta(id){metaId=id||null;const g=id?S.metas.find(x=>x.id===id):null;$("gerr").hidden=true;gdel.hidden=!g;
 $("gdt").textContent=g?"Editar compra":"Nova compra planejada";
 $("gn").value=g?g.nome:"";$("gt").value=g?g.total:"";$("ge").value=g&&g.entrada?g.entrada:"";$("gp").value=g&&g.parcela?g.parcela:"";$("gj").value=g&&g.juros?g.juros:"";$("gg").value=g?r2(folgaDe(g)):0;$("gm").value=g&&g.modo?g.modo:"parc";gmUI();abrirD($("dg"))}
$("nmeta").onclick=()=>abrirMeta();$("gcx").onclick=()=>fechar($("dg"));
$("fg").onsubmit=e=>{e.preventDefault();const av=$("gm").value==="avista";
 const g={id:metaId||uid(),nome:$("gn").value.trim(),total:parseFloat($("gt").value),entrada:av?0:parseFloat($("ge").value)||0,modo:$("gm").value,parcela:av?0:parseFloat($("gp").value),juros:av?0:parseFloat($("gj").value)||0,folga:parseFloat($("gg").value)||0};
 if(g.entrada>=g.total){$("gerr").textContent="A entrada precisa ser menor que o valor total.";$("gerr").hidden=false;return}
 if(metaId){const i=S.metas.findIndex(x=>x.id===metaId);S.metas[i]=g}else S.metas.push(g);
 fechar($("dg"));salvar();render()};
$("lm").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.me)abrirMeta(b.dataset.me);
 if(b.dataset.l){const g=S.metas.find(x=>x.id===b.dataset.l),r=g&&simular(g);if(!r||!r.best)return;
  S.itens.push({id:uid(),nome:g.nome,valor:g.parcela,tipo:"parcelada",inicio:ymI(r.best.i),parcelas:r.n,cat:"",cartao:""});
  S.metas=S.metas.filter(x=>x.id!==g.id);ano=Math.floor(r.best.i/12);mes=r.best.i%12+1;salvar();render();toast("Lançada como parcelada a partir de "+fmtYM(ymI(r.best.i))+".",false)}});

/* ===================== contas (bancos e cofrinhos) ===================== */
const BANCO="banco";
const saldoDe=id=>S.cofre.filter(x=>x.conta===id).reduce((a,x)=>a+x.valor,0);
const nomeConta=id=>(S.contas.find(c=>c.id===id)||{nome:id===BANCO?"Banco":"Conta excluída"}).nome;
const bancos=()=>S.contas.filter(c=>c.tipo==="banco");
const CORES_CONTA=["#0E7A6B","#820AD1","#EC7000","#CC092F","#005CA9","#21A35B","#1F2A37","#B8860B","#D6336C","#0891B2"];
function corConta(c,i){return c.cor||CORES_CONTA[(i||0)%CORES_CONTA.length]}
function migrar(){S.contas=S.contas||[];S.cofre=S.cofre||[];
 S.contas.forEach(c=>{if(!c.tipo){c.tipo="cofrinho";c.fluxo=false}});
 const sem=S.cofre.filter(x=>!x.conta);
 if(sem.length){let c=S.contas.find(x=>x.tipo==="cofrinho");if(!c){c={id:uid(),nome:"Principal",tipo:"cofrinho",fluxo:false};S.contas.push(c)}sem.forEach(x=>{x.conta=c.id})}
 if(!bancos().length)S.contas.unshift({id:BANCO,nome:"Banco",tipo:"banco"});
 if(!S.categorias.includes("Assinaturas"))S.categorias.splice(Math.max(0,S.categorias.length-1),0,"Assinaturas");
 ensureUI()}
function fillSel(s,sel,menos){const ant=sel||s.value;s.textContent="";S.contas.forEach(c=>{if(c.id===menos)return;const o=document.createElement("option");o.value=c.id;o.textContent=c.nome+(c.tipo==="banco"?"":" (cofrinho)")+" · "+rs(saldoDe(c.id));s.append(o)});
 if(ant&&[...s.options].some(o=>o.value===ant))s.value=ant}
let movTodos=false;
function avatar(c,i){const a=el("span","av");a.style.background=corConta(c,i);if(c.tipo==="banco")a.textContent=(c.nome||"?").trim().slice(0,1).toUpperCase();else a.append(ico("coin"));return a}
function cofre(){const H=h0(),box=$("cs");box.textContent="";
 let proj=0;for(let m=1;m<=12;m++){const i=ano*12+m-1;if(i<H||S.cofre.some(x=>x.auto===ymStr(ano,m)))continue;proj+=Math.max(0,rendaMes(i)-totIdx(i))}
 const sb=bancos().reduce((a,c)=>a+saldoDe(c.id),0),sc=S.contas.filter(c=>c.tipo!=="banco").reduce((a,c)=>a+saldoDe(c.id),0);
 $("cdi").value=cdiAa();$("cdis").textContent="CDI de "+fmtPct(cdiAa())+"% ao ano";
 const rend=S.contas.reduce((a,c)=>a+rendeMes(c,saldoDe(c.id)).liq,0),temR=S.contas.some(c=>+c.pcdi>0);
 dz(box,"Disponível nos bancos",sb,"grande");dz(box,"Nos cofrinhos",sc);
 if(temR)dz(box,"Rende por mês (aprox.)",rend);else dz(box,"Em dez/"+ano+" com a sobra",sb+proj);
 const A=$("lca");A.textContent="";
 S.contas.forEach((c,i)=>{const b=btn("it","",{ke:c.id});b.append(avatar(c,i),el("span","t",c.nome),mEl("span","v",saldoDe(c.id)),el("span","s",subConta(c)));A.append(b)});
 const M=$("lcm");M.textContent="";
 const mv=S.cofre.slice().sort((a,b)=>b.ym.localeCompare(a.ym)),vis=movTodos?mv:mv.slice(0,8);
 if(!mv.length)M.append(el("div","vazio","Nada ainda. Use Depositar ou guarde a sobra do mês pelo Início."));
 let ult="";
 vis.forEach(x=>{if(x.ym!==ult){ult=x.ym;M.append(el("div","grp",fmtYM(x.ym)))}
  const r=el("div","it noi");r.append(el("span","t",x.nota||(x.valor>0?"Depósito":"Retirada")),mEl("span","v "+(x.valor<0?"neg":"pos"),x.valor,true),el("span","s",nomeConta(x.conta)));
  const d=btn("lk","Excluir",{cd:x.id});d.className="lk x";d.style.minHeight="28px";r.append(d);M.append(r)});
 if(mv.length>vis.length)M.append(btn("mostra","Mostrar todos ("+mv.length+")",{mt:"1"}));
 const lr=$("lrenda");lr.textContent="";const w=el("span");w.append(el("small","",S.rendaNome||"Renda mensal"),el("span","",S.renda?"todo mês":"Toque para informar"));lr.append(w,mEl("b","",S.renda||0));
 const E=$("lce");E.textContent="";
 S.entradas.forEach(x=>{const b=btn("it noi","",{ee:x.id});b.append(el("span","t",x.nome),mEl("span","v pos",x.valor,true),el("span","s",x.tipo==="unica"?"Só em "+fmtYM(x.inicio):"Todo mês desde "+fmtYM(x.inicio)+(x.fim?" até "+fmtYM(x.fim):"")));E.append(b)});
 if(!S.entradas.length)E.append(el("p","dica","Use para 13º, bônus, vendas ou meses em que você recebe mais."))}
function dz(box,k,v,c,txt){const d=el("div","dz"+(c?" "+c:""));d.append(el("small","",k));if(txt!=null)d.append(el("b","",txt));else d.append(mEl("b","",v));box.append(d);return d}
$("lrenda").onclick=()=>abrirD($("drenda"));
function removerMov(id){const x=S.cofre.find(m=>m.id===id);if(!x)return;const antes=S.cofre;
 S.cofre=antes.filter(m=>m.id!==id&&!(x.par&&m.par===x.par));
 if(S.contas.some(c=>saldoDe(c.id)<-0.001)){S.cofre=antes;toast("Não dá para excluir: algum saldo ficaria negativo.",false);return}
 lixo=()=>{S.cofre=antes};salvar();render();toast("Movimento excluído.",true)}
let entId=null;
function entUI(){$("ewf").hidden=$("et").value!=="fixa";$("eli").textContent=$("et").value==="unica"?"Mês da entrada":"Começa em"}
const edel=botaoExcluir($("fe"),()=>{S.entradas=S.entradas.filter(x=>x.id!==entId);fechar($("de"));salvar();render()});
function abrirEnt(id,pre){entId=id||null;const x=id?S.entradas.find(e=>e.id===id):pre||null;$("edt").textContent=id?"Editar entrada":"Nova entrada";edel.hidden=!id;
 $("en").value=x?x.nome:"";$("ev").value=x?x.valor:"";$("et").value=x?x.tipo:"unica";$("ei").value=x&&x.inicio?x.inicio:ymStr(ano,mes);$("ef").value=x&&x.fim?x.fim:"";entUI();abrirD($("de"))}
$("et").onchange=entUI;$("nent").onclick=()=>abrirEnt();$("ecx").onclick=()=>fechar($("de"));
$("fe").onsubmit=e=>{e.preventDefault();const t=$("et").value,o={id:entId||uid(),nome:$("en").value.trim(),valor:r2(parseFloat($("ev").value)),tipo:t,inicio:$("ei").value};
 if(t==="fixa"&&$("ef").value&&idx($("ef").value)>=idx(o.inicio))o.fim=$("ef").value;
 if(entId){const i=S.entradas.findIndex(x=>x.id===entId);S.entradas[i]=o}else S.entradas.push(o);
 fechar($("de"));salvar();render()};
let kid=null,kcorSel="";
function kUI(){$("kwu").hidden=$("kt").value!=="cofrinho"}
function swatches(box,lista,sel,fn){box.textContent="";lista.forEach(c=>{const b=btn(c===sel?"on":"","",{c});b.style.background=c;b.setAttribute("aria-label","Cor "+c);box.append(b)});box.onclick=e=>{const b=e.target.closest("button");if(!b)return;fn(b.dataset.c);[...box.children].forEach(x=>x.classList.toggle("on",x===b))}}
const kdel=botaoExcluir($("fk"),()=>{const c=S.contas.find(x=>x.id===kid);if(!c)return;
 if(Math.abs(saldoDe(c.id))>0.001){toast("Transfira o saldo dessa conta antes de excluir.",false);return}
 if(c.tipo==="banco"&&bancos().length<2){toast("Mantenha pelo menos um banco.",false);return}
 S.contas=S.contas.filter(x=>x.id!==c.id);fechar($("dk"));salvar();render()});
function abrirK(id,tipo){kid=id||null;const c=id?S.contas.find(x=>x.id===id):null;$("kdt").textContent=c?"Editar "+c.nome:(tipo==="banco"?"Novo banco":"Novo cofrinho");kdel.hidden=!c;
 $("kn").value=c?c.nome:"";$("kt").value=c?c.tipo:(tipo||"cofrinho");$("kt").disabled=false;$("ku").value=c&&c.fluxo?"fluxo":"juntar";$("kc").value=c&&c.pcdi?c.pcdi:"";$("ki").value=c&&c.ir?String(c.ir):"0";
 kcorSel=c?corConta(c,S.contas.indexOf(c)):CORES_CONTA[S.contas.length%CORES_CONTA.length];swatches($("kcor"),CORES_CONTA,kcorSel,v=>kcorSel=v);kUI();abrirD($("dk"))}
$("kt").onchange=kUI;$("nk").onclick=()=>abrirK(null,"cofrinho");$("nb").onclick=()=>abrirK(null,"banco");$("kcx").onclick=()=>fechar($("dk"));
$("fk").onsubmit=e=>{e.preventDefault();const t=$("kt").value,atual=kid&&S.contas.find(x=>x.id===kid);
 if(atual&&atual.tipo==="banco"&&t!=="banco"&&bancos().length<2){toast("Mantenha pelo menos um banco. Crie outro banco antes de transformar este em cofrinho.",false);return}
 if(atual&&atual.tipo!=="banco"&&t==="banco"){const m=S.metas.filter(g=>g.kind==="guardar"&&g.conta===kid);if(m.length){toast("A meta “"+m[0].nome+"” guarda neste cofrinho. Troque o cofrinho da meta antes.",false);return}}
 const o={nome:$("kn").value.trim(),tipo:t,fluxo:t==="cofrinho"&&$("ku").value==="fluxo",pcdi:parseFloat($("kc").value)||0,ir:parseFloat($("ki").value)||0,cor:kcorSel};
 if(kid)Object.assign(S.contas.find(x=>x.id===kid),o);else S.contas.push(Object.assign({id:uid()},o));fechar($("dk"));salvar();render()};
let autoYm=null;
function movUI(){const t=$("mtp").value,de=$("mco").value;
 if(t==="trf"){const p=$("mpa").value;fillSel($("mpa"),p&&p!==de?p:(S.contas.find(c=>c.id!==de)||{}).id,de)}
 const sd=saldoDe(de),box=$("msaldo");box.hidden=t==="dep";box.textContent="";
 if(t!=="dep"){const w=el("span");w.append(el("small","","Saldo em "+nomeConta(de)),mEl("b",sd<0.005?"neg":"",sd));box.append(w);
  const b=btn("sec mini",t==="trf"?"Enviar todo o saldo":"Retirar tudo",{tudo:"1"});b.disabled=sd<0.005;box.append(b)}
 const ds=$("mdest");ds.hidden=t!=="trf";if(t==="trf"){const p=$("mpa").value;ds.textContent="";ds.append("Saldo atual em "+nomeConta(p)+": ",mEl("b","",saldoDe(p)))}
$("mwp").hidden=t!=="trf";$("mcl").textContent=t==="trf"?"De":"Conta";$("cdt").textContent=t==="dep"?"Depositar":t==="ret"?"Retirar":"Transferir"}
function abrirMov(t){autoYm=null;$("mtp").value=t;const a=(bancos()[0]||S.contas[0]).id;fillSel($("mco"),a);fillSel($("mpa"),(S.contas.find(c=>c.id!==a)||S.contas[0]).id);movUI();$("mval").value="";$("cn").value="";$("ci").value=ymStr(hoje.getFullYear(),hoje.getMonth()+1);$("cerr").hidden=true;abrirD($("dc"))}
$("mtp").onchange=movUI;$("mco").onchange=movUI;$("mpa").onchange=movUI;
$("msaldo").addEventListener("click",e=>{const b=e.target.closest("[data-tudo]");if(!b)return;const v=r2(saldoDe($("mco").value));if(v>0){$("mval").value=v.toFixed(2);$("cerr").hidden=true;const n=$("cn");if(!n.value&&$("mtp").value==="trf")n.value="Todo o saldo";$("mval").classList.remove("realce");void $("mval").offsetWidth;$("mval").classList.add("realce")}});
$("dep").onclick=()=>abrirMov("dep");$("ret").onclick=()=>abrirMov("ret");
$("trf").onclick=()=>{if(S.contas.length<2){toast("Crie outra conta (banco ou cofrinho) antes de transferir.",false);return}abrirMov("trf")};
$("ccx").onclick=()=>fechar($("dc"));
$("fmv").onsubmit=e=>{e.preventDefault();const t=$("mtp").value,c=$("mco").value,v=r2(parseFloat($("mval").value)),ym=$("ci").value,nota=$("cn").value.trim(),err=m=>{$("cerr").textContent=m;$("cerr").hidden=false};
 if(t!=="dep"&&v>saldoDe(c)+0.001)return err("Saldo insuficiente em "+nomeConta(c)+" ("+rs(saldoDe(c))+").");
 if(t==="trf"){const p=$("mpa").value;if(p===c)return err("Escolha contas diferentes.");const par=uid();
  S.cofre.push({id:uid(),conta:c,ym,valor:-v,nota:nota||"Transferência para "+nomeConta(p),par},{id:uid(),conta:p,ym,valor:v,nota:nota||"Transferência de "+nomeConta(c),par})}
 else{const o={id:uid(),conta:c,ym,valor:t==="dep"?v:-v,nota};if(autoYm&&t==="dep")o.auto=autoYm;S.cofre.push(o)}
 autoYm=null;fechar($("dc"));salvar();render()};
$("lc").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.mt){movTodos=true;render();return}
 if(b.dataset.cd)return removerMov(b.dataset.cd);
 if(b.dataset.ee)return abrirEnt(b.dataset.ee);
 if(b.dataset.ke)return abrirK(b.dataset.ke)});

/* ===================== rendimento e metas de guardar ===================== */
const CDI_PADRAO=13.65;
const cdiAa=()=>S.cdi>0?S.cdi:CDI_PADRAO;
const fmtPct=n=>String(Math.round(n*100)/100).replace(".",",");
function taxaMes(c){const p=+(c&&c.pcdi)||0;return p>0?Math.pow(1+cdiAa()/100*p/100,1/12)-1:0}
function rendeMes(c,saldo){const br=Math.max(0,saldo)*taxaMes(c);return{bruto:br,liq:br*(1-(+c.ir||0)/100)}}
function subConta(c){const base=c.tipo==="banco"?"Banco":c.fluxo?"Cofrinho · pode usar em compras":"Cofrinho · só para juntar";
 if(!(+c.pcdi>0))return base;const s=saldoDe(c.id),r=rendeMes(c,s);
 return base+" · "+fmtPct(c.pcdi)+"% do CDI"+(s>0?" · rende ≈ "+rs(r.liq)+"/mês":"")}
$("cdi").onchange=()=>{S.cdi=parseFloat($("cdi").value)||0;salvar();render()};
$("cdibc").onclick=async()=>{const m=$("cdim");m.textContent="Buscando no Banco Central…";
 try{const r=await fetch("https://api.bcb.gov.br/dados/serie/bcdata.sgs.4389/dados/ultimos/1?formato=json"),j=await r.json(),v=parseFloat(j[0].valor);
  if(!(v>0))throw 0;S.cdi=v;salvar();render();m.textContent="CDI de "+j[0].data+": "+fmtPct(v)+"% ao ano (Banco Central)."}
 catch(e){m.textContent="Não consegui buscar agora. Digite o valor do CDI no campo acima."}};
const guardarMetas=()=>S.metas.filter(g=>g.kind==="guardar");
const sobraDe=i=>rendaMes(i)-totIdx(i);
const guardadoMes=(g,ym)=>S.cofre.filter(x=>x.meta===g.id&&x.ym===ym&&x.valor>0).reduce((a,x)=>a+x.valor,0);
const guardadoTotal=g=>S.cofre.filter(x=>x.meta===g.id&&x.valor>0).reduce((a,x)=>a+x.valor,0);
function planoGuardar(i){const ym=ymI(i),L=guardarMetas().filter(g=>idx(g.inicio)<=i);
 let resto=sobraDe(i)-L.reduce((a,g)=>a+guardadoMes(g,ym),0);
 return L.map(g=>{const ja=guardadoMes(g,ym),falta=Math.max(0,r2(g.valor-ja)),disp=Math.max(0,r2(resto));
  const st=falta<=0.004?"feito":disp>=falta-0.004?"ok":disp>0.004?"aperto":"nao";
  if(st==="ok")resto-=falta;else if(st==="aperto")resto-=disp;
  return{g,ym,ja,falta,disp,st,sobra:sobraDe(i)}})}
function mesesParaAlvo(g,cof){const tx=cof?taxaMes(cof)*(1-(+cof.ir||0)/100):0;let s=guardadoTotal(g),n=0;
 if(s>=g.alvo)return 0;while(s<g.alvo&&n<1200){s=s*(1+tx)+g.valor;n++}return n<1200?n:Infinity}
function guardarMeta(gid,ym,v){const g=S.metas.find(x=>x.id===gid);if(!g)return;
 const cof=S.contas.find(c=>c.id===g.conta&&c.tipo!=="banco");
 if(!cof){toast("O cofrinho dessa meta não existe mais. Edite a meta e escolha outro.",false);return}
 v=r2(v);const [a,m]=ym.split("-").map(Number),i=a*12+m-1,bs=bancos();
 let o=bs.find(b=>saldoDe(b.id)>=v-0.001);
 if(!o&&bs.length===1&&!S.cofre.some(x=>x.auto===ym)){const s=r2(sobraDe(i));
  if(s>0&&saldoDe(bs[0].id)+s>=v-0.001){S.cofre.push({id:uid(),conta:bs[0].id,ym,valor:s,nota:"Sobra de "+NOMES[m-1].toLowerCase(),auto:ym});o=bs[0]}}
 if(!o){toast("Nenhum banco tem saldo para guardar "+rs(v)+". Deposite antes ou guarde a sobra do mês no banco.",false);return}
 const par=uid(),nota="Guardar: "+g.nome;
 S.cofre.push({id:uid(),conta:o.id,ym,valor:-v,nota,par,meta:g.id},{id:uid(),conta:cof.id,ym,valor:v,nota,par,meta:g.id});
 salvar();render();toast("Guardado "+rs(v)+" em "+cof.nome+".",false)}
const dispensados=()=>{try{return JSON.parse(localStorage.getItem(KEY+".alg")||"[]")}catch(e){return[]}};
function dispensar(k){const l=dispensados();l.push(k);try{localStorage.setItem(KEY+".alg",JSON.stringify(l.slice(-80)))}catch(x){}}
function guardarUI(){const box=$("lgu");box.textContent="";const L=guardarMetas(),H=h0();
 if(!L.length){box.append(el("div","vazio","Nenhuma meta ainda. Ex.: guardar R$ 100 por mês na reserva de emergência."));return}
 L.forEach(g=>{const c=el("div","meta"),cof=S.contas.find(x=>x.id===g.conta);
  cabMeta(c,g.nome,rs(g.valor)+" por mês · "+(cof?cof.nome:"cofrinho excluído")+(g.alvo>0?" · meta de "+rs(g.alvo):""));
  if(g.alvo>0){const gt=guardadoTotal(g),pc=Math.min(100,gt/g.alvo*100),pb=el("div","pb"),bi=el("i");bi.style.width=pc+"%";pb.append(bi);c.append(pb);
   const res=el("div","res"),n=mesesParaAlvo(g,cof),n0=mesesParaAlvo(g,null);
   res.append("Guardado ",el("b","",rs(gt))," de "+rs(g.alvo)+" ("+Math.floor(pc)+"%). ");
   if(n===0)res.append(el("b","","Meta atingida."));
   else if(isFinite(n)){res.append("Nesse ritmo você chega lá em ",el("b","",n+(n===1?" mês":" meses"))," ("+fmtYM(ymI(H+n))+").");
    if(cof&&+cof.pcdi>0&&isFinite(n0)&&n0>n)res.append(" O rendimento adianta "+(n0-n)+(n0-n===1?" mês.":" meses."))}
   c.append(res)}
  const p=idx(g.inicio)>H?null:planoGuardar(H).find(x=>x.g.id===g.id),m=el("div","res");
  if(!S.renda)m.textContent="Informe a renda mensal no Início para saber se sobra dinheiro.";
  else if(!p)m.textContent="Começa em "+fmtYM(g.inicio)+".";
  else if(p.st==="feito")m.append(el("b","pos","Este mês você já guardou "+rs(p.ja)+"."));
  else if(p.st==="ok")m.append("Este mês sobram "+rs(p.disp)+": ",el("b","","dá para guardar "+rs(p.falta)+"."));
  else if(p.st==="aperto")m.append("Este mês sobram só "+rs(p.disp)+". Faltam "+rs(r2(p.falta-p.disp))+" para a meta.");
  else m.textContent="Este mês não sobra dinheiro depois das contas.";
  c.append(m);
  if(S.renda){const dt=document.createElement("details"),tb=el("div","mm");dt.append(el("summary","","Ver os próximos meses"));
   for(let k=0;k<6;k++){const i=H+k;if(i<idx(g.inicio))continue;const q=planoGuardar(i).find(x=>x.g.id===g.id);if(!q)continue;
    tb.append(el("span","st "+(q.st==="nao"?"nao":q.st==="aperto"?"aperto":"ok"),fmtYM(ymI(i))+" · sobra "+rs(q.sobra)))}
   dt.append(tb,el("p","dica","Verde: cabe guardar a meta. Amarelo: só parte. Vermelho: não sobra."));c.append(dt)}
  const ac=el("div","acts");
  if(p&&(p.st==="ok"||p.st==="aperto"))ac.append(btn("pri mini","Guardar "+rs(p.st==="ok"?p.falta:p.disp),{gg:g.id}));
  ac.append(btn("sec mini","Editar",{ge:g.id}));c.append(ac);box.append(c)})}
$("lgu").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.gg){const p=planoGuardar(h0()).find(x=>x.g.id===b.dataset.gg);if(!p||(p.st!=="ok"&&p.st!=="aperto"))return;guardarMeta(p.g.id,p.ym,p.st==="ok"?p.falta:p.disp)}
 if(b.dataset.ge)abrirGu(b.dataset.ge)});
let guId=null;
const gudel=botaoExcluir($("fgu"),()=>{S.metas=S.metas.filter(x=>x.id!==guId);fechar($("dgu"));salvar();render()});
function abrirGu(id){guId=id||null;const g=id?S.metas.find(x=>x.id===id):null,cs=S.contas.filter(c=>c.tipo!=="banco"),s=$("guc");$("guerr").hidden=true;gudel.hidden=!g;
 $("gudt").textContent=g?"Editar meta":"Nova meta de guardar";s.textContent="";
 cs.forEach(c=>{const o=document.createElement("option");o.value=c.id;o.textContent=c.nome;s.append(o)});
 if(!cs.length){const o=document.createElement("option");o.value="";o.textContent="Nenhum cofrinho: crie um em Contas";s.append(o)}
 else if(g&&cs.some(c=>c.id===g.conta))s.value=g.conta;
 $("gun").value=g?g.nome:"";$("guv").value=g?g.valor:"";$("gua").value=g&&g.alvo?g.alvo:"";$("gui").value=g?g.inicio:ymStr(hoje.getFullYear(),hoje.getMonth()+1);abrirD($("dgu"))}
$("ngu").onclick=()=>abrirGu();$("gucx").onclick=()=>fechar($("dgu"));
$("fgu").onsubmit=e=>{e.preventDefault();const conta=$("guc").value,er=m=>{$("guerr").textContent=m;$("guerr").hidden=false};
 if(!S.contas.some(c=>c.id===conta&&c.tipo!=="banco"))return er("Crie um cofrinho em Contas para guardar o dinheiro.");
 const g={id:guId||uid(),kind:"guardar",nome:$("gun").value.trim(),valor:r2(parseFloat($("guv").value)),conta,alvo:parseFloat($("gua").value)||0,inicio:$("gui").value};
 if(!g.nome||!(g.valor>0))return er("Informe o nome e quanto pretende guardar por mês.");
 if(g.alvo&&g.alvo<=g.valor)return er("O valor que quer juntar precisa ser maior que o guardado por mês.");
 if(guId){const i=S.metas.findIndex(x=>x.id===guId);S.metas[i]=g}else S.metas.push(g);
 fechar($("dgu"));salvar();render()};

/* ===================== categorias ===================== */
function optsLista(sel,lista,vazio,atual){sel.textContent="";
 if(vazio!==null){const o=document.createElement("option");o.value="";o.textContent=vazio;sel.append(o)}
 lista.forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;sel.append(o)});
 sel.value=atual||(vazio===null&&lista[0]?lista[0][0]:"")}
function optsDivida(cat,car){optsLista($("fcat"),S.categorias.map(c=>[c,c]),"Sem categoria",cat);optsLista($("fcar"),S.cartoes.map(c=>[c.id,c.nome]),"Sem cartão",car)}
$("ncat").onclick=()=>{$("cnm").value="";abrirD($("dcat"))};$("catx").onclick=()=>fechar($("dcat"));
$("fcatf").onsubmit=e=>{e.preventDefault();const n=$("cnm").value.trim();if(n&&!S.categorias.includes(n))S.categorias.push(n);fechar($("dcat"));salvar();optsDivida(n,$("fcar").value)};

/* ===================== cartões ===================== */
const PRESETS=[["Grafite","#1F2A37","#475569"],["Roxo","#820AD1","#3F0A75"],["Laranja","#FF7A00","#D9480F"],["Vermelho","#D0021B","#7A0019"],["Azul","#0B5ED7","#062F6E"],["Marinho","#0A2A5E","#1D4E9E"],["Verde","#0C8A55","#044D31"],["Preto","#141416","#3A3A40"],["Dourado","#C9A227","#8A6A12"],["Prata","#D4D8DE","#8C95A3"],["Rosa","#D6336C","#7E1440"],["Amarelo","#FFD43B","#F59F00"]];
const TEXTURAS=[["lisa","Lisa"],["metal","Metal"],["linhas","Linhas"],["pontos","Pontos"],["ondas","Ondas"],["grade","Grade"]];
const BAND={visa:"VISA",master:"mastercard",elo:"elo",amex:"AMEX",hiper:"Hipercard"};
function visual(c,i){const p=PRESETS[(i||0)%PRESETS.length];return{c1:c.cor1||p[1],c2:c.cor2||p[2],est:c.estilo||(c.cor1?"solido":"grad"),tex:c.tex||"lisa"}}
function ccNode(c,o){o=o||{};const v=visual(c,S.cartoes.indexOf(c)),d=el("div","cc"+(v.est==="grad"?" grad":"")+(v.tex!=="lisa"?" t-"+v.tex:"")+(o.mini?" mini":""));
 d.style.setProperty("--c1",v.c1);d.style.setProperty("--c2",v.c2);
 const L=v.est==="grad"?(lum(v.c1)+lum(v.c2))/2:lum(v.c1);if(L>.45)d.classList.add("escuro-txt");
 const top=el("div","cc-top"),n=el("div","cc-n",c.nome||"Cartão");if(c.apelido)n.append(el("span","cc-ap",c.apelido));top.append(n,el("div","cc-chip"));
 const mid=el("div","cc-mid");if(o.valor!=null){mid.append(el("small","",o.label||"Fatura do mês"),mEl("div","cc-v",o.valor))}
 const bot=el("div","cc-bot");bot.append(el("span","cc-fi",c.fim?"•••• "+c.fim:""),el("span","cc-bd "+(c.band||""),BAND[c.band]||""));
 d.append(top,mid,bot);if(o.aria)d.setAttribute("aria-label",o.aria);return d}
function usoCartao(id){const H=h0();let usado=0,mesv=0;const it=[];
 S.itens.filter(d=>d.cartao===id).forEach(d=>{const s=idx(d.inicio),fim=d.tipo==="parcelada"?s+d.parcelas-1:d.tipo==="unica"?s:H;let rest=0,n=0;
  for(let i=Math.max(H,s);i<=fim;i++){if(!ocorre(d,i))continue;if(i===H)mesv+=d.valor;if(!S.pago[d.id+"|"+ymI(i)]){rest+=d.valor;n++}}
  if(rest>0)it.push({d,rest,n});usado+=rest});
 return{usado,mes:mesv,it}}
const faturaIdx=(c,i)=>soma(S.itens.filter(d=>d.cartao===c.id&&ocorre(d,i)));
const faturaAberta=(c,i)=>S.itens.filter(d=>d.cartao===c.id&&ocorre(d,i)&&!S.pago[d.id+"|"+ymI(i)]).reduce((a,d)=>a+d.valor,0);
function estadoFatura(c){const d=hoje.getDate(),f=+c.fech||0,v=+c.venc||0;
 if(!v)return null;const ate=n=>{const x=n-d;return x===0?"hoje":x===1?"amanhã":"em "+x+" dias"};
 if(!f)return d<=v?{t:"Vence dia "+v+" ("+ate(v)+")",c:v-d<=3?"vence":"aberta",dias:v-d}:{t:"Vence dia "+v+" do próximo mês",c:"aberta",dias:99};
 if(v>f){if(d<=f)return{t:"Fatura aberta · fecha dia "+f,c:"aberta",dias:v-d};
  if(d<=v)return{t:"Fatura fechada · pague até dia "+v+" ("+ate(v)+")",c:v-d<=3?"vence":"fechada",dias:v-d};
  return{t:"Fatura aberta · fecha dia "+f+" do próximo mês",c:"aberta",dias:99}}
 if(d<=v)return{t:"Fatura fechada · pague até dia "+v+" ("+ate(v)+")",c:v-d<=3?"vence":"fechada",dias:v-d};
 if(d<=f)return{t:"Fatura aberta · fecha dia "+f,c:"aberta",dias:99};
 return{t:"Fatura fechada · vence dia "+v+" do próximo mês",c:"fechada",dias:99}}
function cartoes(){const box=$("lcar"),sm=$("csm"),hc=$("hcar");box.textContent="";sm.textContent="";hc.textContent="";let L=0,U=0;
 const H=h0(),dados=S.cartoes.map(c=>{const u=usoCartao(c.id);L+=c.limite;U+=u.usado;return{c,u}});
 dz(sm,"Disponível nos cartões",L-U,"grande");dz(sm,"Limite total",L);dz(sm,"Você deve nos cartões",U);
 if(!S.cartoes.length){box.append(el("div","vazio","Nenhum cartão ainda. Cadastre e depois escolha o cartão ao lançar uma conta."));
  const b=btn("sec largo","Cadastrar cartão");b.onclick=()=>abrirCar();hc.append(b);hc.style.display="block"}else hc.style.display="";
 dados.forEach(({c,u})=>{const pc=c.limite?Math.min(100,u.usado/c.limite*100):0,fat=faturaIdx(c,H);
  const mini=ccNode(c,{mini:true,valor:fat,label:"Fatura de "+NOMES[hoje.getMonth()].toLowerCase(),aria:"Abrir cartão "+c.nome});mini.dataset.cv=c.id;mini.tabIndex=0;mini.setAttribute("role","button");hc.append(mini);
  const w=el("article","cart"),card=ccNode(c,{valor:fat,label:"Fatura de "+NOMES[hoje.getMonth()].toLowerCase()});card.dataset.ce=c.id;card.style.cursor="pointer";w.append(card);
  const inf=el("div","cart-i"),l1=el("div","cart-l");l1.append(el("small","","Limite usado"),el("small","",Math.round(pc)+"%"));
  const pb=el("div","pb"),f=el("i",pc>=80?"alto":"");f.style.width=pc+"%";pb.append(f);
  const l2=el("div","cart-l"),a=el("span");a.append(mEl("b","",c.limite-u.usado));a.append(el("small",""," disponível"));l2.append(a,el("small","","de "+rs(c.limite)));
  inf.append(l1,pb,l2);
  const ds=el("div","datas");[["Fecha dia",c.fech?String(c.fech):"—"],["Vence dia",c.venc?String(c.venc):"—"],["Melhor compra",c.fech?"dia "+(c.fech>=28?1:+c.fech+1):"—"]].forEach(([k,v])=>{const x=el("div");x.append(el("small","",k),el("b","",v));ds.append(x)});inf.append(ds);
  const st=estadoFatura(c);if(st){const e=el("div","estado "+st.c);e.append(el("i"),el("span","",st.t));inf.append(e)}
  if(u.it.length){const dt=document.createElement("details");dt.append(el("summary","","O que está no cartão ("+u.it.length+")"));
   u.it.forEach(x=>{const r=el("div","row semck"),wd=el("div","rb");wd.append(el("span","nm",x.d.nome),el("small","",x.d.tipo==="parcelada"?x.n+(x.n===1?" parcela em aberto":" parcelas em aberto"):x.d.tipo==="fixa"?"todo mês (este mês)":"só uma vez"));r.append(wd,mEl("span","v",x.rest));dt.append(r)});inf.append(dt)}
  const ac=el("div","acts");ac.append(btn("sec","Personalizar",{ce:c.id}));inf.append(ac);w.append(inf);box.append(w)})}
$("lcar").addEventListener("click",e=>{const b=e.target.closest("[data-ce]");if(b)abrirCar(b.dataset.ce)});
$("hcar").addEventListener("click",e=>{const b=e.target.closest("[data-cv]");if(b){ir("cartoes");setTimeout(()=>{const c=document.querySelector('#lcar [data-ce="'+b.dataset.cv+'"]');if(c)c.scrollIntoView({block:"center",behavior:"smooth"})},80)}});
$("hcar").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.dataset.cv)e.target.click()});
let carId=null,CV={};
const cdel=botaoExcluir($("fcard"),()=>{const c=S.cartoes.find(x=>x.id===carId);if(!c)return;const antes=JSON.stringify({c:S.cartoes,i:S.itens});
 S.cartoes=S.cartoes.filter(x=>x.id!==carId);S.itens.forEach(d=>{if(d.cartao===carId)d.cartao=""});lixo=()=>{const a=JSON.parse(antes);S.cartoes=a.c;S.itens=a.i};fechar($("dcard"));salvar();render();toast("Cartão "+c.nome+" excluído.",true)});
function lerCartao(){return{nome:$("cdn").value.trim()||"Cartão",apelido:$("cdap").value.trim(),limite:parseFloat($("cdl").value)||0,venc:parseInt($("cdv").value)||0,fech:parseInt($("cdf").value)||0,fim:($("cdfi").value||"").replace(/\D/g,"").slice(0,4),band:$("cdb").value,cor1:$("cc1").value,cor2:$("cc2").value,estilo:$("cde").value,tex:CV.tex||"lisa"}}
function prevCartao(){const c=lerCartao(),p=$("cprev");p.textContent="";const n=ccNode(Object.assign({id:carId||"_"},c),{valor:carId?faturaIdx({id:carId},h0()):0,label:"Fatura do mês"});p.append(n);
 $("cw2").hidden=c.estilo!=="grad";
 const tx=$("ctex");tx.textContent="";TEXTURAS.forEach(([k,t])=>{const b=btn(k===c.tex?"on":"","",{tex:k}),m=ccNode(Object.assign({},c,{tex:k,nome:"",fim:"",band:"",apelido:""}));m.textContent="";b.append(m,el("span","",t));tx.append(b)});
 const ps=$("cpres");if(!ps.children.length){PRESETS.forEach(([n,a,b])=>{const x=btn("","",{a,b});x.style.background="linear-gradient(135deg,"+a+" 50%,"+b+" 50%)";x.setAttribute("aria-label",n);x.title=n;ps.append(x)})}}
$("cpres").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$("cc1").value=b.dataset.a;$("cc2").value=b.dataset.b;prevCartao()});
$("ctex").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;CV.tex=b.dataset.tex;prevCartao()});
["cdn","cdap","cdl","cdv","cdf","cdfi","cc1","cc2"].forEach(k=>$(k).addEventListener("input",prevCartao));
["cdb","cde"].forEach(k=>$(k).addEventListener("change",prevCartao));
document.querySelectorAll("#dcard .abas button").forEach(b=>b.onclick=()=>{document.querySelectorAll("#dcard .abas button").forEach(x=>x.classList.toggle("on",x===b));document.querySelectorAll("#dcard [data-cp]").forEach(p=>p.hidden=p.dataset.cp!==b.dataset.ca)});
function abrirCar(id,aba){carId=id||null;const c=id?S.cartoes.find(x=>x.id===id):null,v=c?visual(c,S.cartoes.indexOf(c)):{c1:PRESETS[S.cartoes.length%PRESETS.length][1],c2:PRESETS[S.cartoes.length%PRESETS.length][2],est:"grad",tex:"lisa"};
 $("crt").textContent=c?"Personalizar cartão":"Novo cartão";cdel.hidden=!c;
 $("cdn").value=c?c.nome:"";$("cdap").value=c&&c.apelido||"";$("cdl").value=c?c.limite:"";$("cdv").value=c&&c.venc?c.venc:"";$("cdf").value=c&&c.fech?c.fech:"";$("cdfi").value=c&&c.fim||"";$("cdb").value=c&&c.band||"";
 $("cc1").value=v.c1;$("cc2").value=v.c2;$("cde").value=v.est;CV={tex:v.tex};
 const ab=aba||"dados";document.querySelectorAll("#dcard .abas button").forEach(x=>x.classList.toggle("on",x.dataset.ca===ab));document.querySelectorAll("#dcard [data-cp]").forEach(p=>p.hidden=p.dataset.cp!==ab);
 abrirD($("dcard"));prevCartao()}
$("ncar").onclick=()=>abrirCar();$("crx").onclick=()=>fechar($("dcard"));
$("fcard").onsubmit=e=>{e.preventDefault();const o=lerCartao();if(!(o.limite>0)){document.querySelector('#dcard [data-ca="dados"]').click();$("cdl").reportValidity();return}
 if(carId)Object.assign(S.cartoes.find(x=>x.id===carId),o);else S.cartoes.push(Object.assign({id:uid()},o));fechar($("dcard"));salvar();render();
 if(anim())requestAnimationFrame(()=>{const n=document.querySelector('#lcar [data-ce="'+(carId||S.cartoes[S.cartoes.length-1].id)+'"]');if(n){n.classList.remove("brilho");void n.offsetWidth;n.classList.add("brilho")}})};

/* ===================== a receber ===================== */
let recId=null;
function recInfo(r){if(r.rec)return{t:"Recebido"+(r.rdata?" em "+fmtD(r.rdata):""),c:"ok",o:3};
 const n=Math.round((pd(r.data)-d0())/DIA);
 if(n<0)return{t:"Atrasado há "+(-n)+(n===-1?" dia":" dias"),c:"nao",o:0};
 if(n===0)return{t:"Vence hoje",c:"aperto",o:1};
 return{t:n===1?"Amanhã":"Em "+n+" dias",c:n<=7?"aperto":"",o:2}}
const rdel=botaoExcluir($("fr"),()=>{const i=S.receber.findIndex(x=>x.id===recId);if(i<0)return;const r=S.receber[i];S.receber.splice(i,1);lixo=()=>S.receber.splice(i,0,r);fechar($("drec"));salvar();render();toast("Excluído.",true)});
function abrirRec(id,pre){recId=id||null;const r=id?S.receber.find(x=>x.id===id):pre||null;$("rct").textContent=id?"Editar conta a receber":"Nova conta a receber";rdel.hidden=!id;
 $("rn").value=r?r.nome:"";$("rv").value=r?r.valor:"";$("rd").value=r&&r.data?r.data:iso(new Date());$("ro").value=r&&r.obs?r.obs:"";abrirD($("drec"))}
$("nrec").onclick=()=>abrirRec();$("rcx").onclick=()=>fechar($("drec"));
$("fr").onsubmit=e=>{e.preventDefault();const o={nome:$("rn").value.trim(),valor:r2(parseFloat($("rv").value)),data:$("rd").value,obs:$("ro").value.trim()};
 if(recId)Object.assign(S.receber.find(x=>x.id===recId),o);else S.receber.push(Object.assign({id:uid(),rec:false},o));fechar($("drec"));salvar();render()};
function receber(){const box=$("lrec"),sm=$("rsm");box.textContent="";sm.textContent="";
 const L=S.receber.map(r=>({r,i:recInfo(r)})).sort((a,b)=>a.i.o-b.i.o||a.r.data.localeCompare(b.r.data)),pend=L.filter(x=>!x.r.rec),atr=pend.filter(x=>x.i.o===0);
 dz(sm,"Para receber",soma(pend.map(x=>x.r)),"grande");const a=dz(sm,"Atrasado",soma(atr.map(x=>x.r)));if(atr.length)a.lastChild.classList.add("neg");dz(sm,"Já recebido",soma(L.filter(x=>x.r.rec).map(x=>x.r)));
 if(!L.length)box.append(el("div","vazio","Ninguém te devendo. Anote quem deve e a data combinada."));
 L.forEach(({r,i})=>{const row=el("div","row"+(r.rec?" pago":"")),cb=el("input","ck");
  cb.type="checkbox";cb.checked=!!r.rec;cb.dataset.rc=r.id;cb.setAttribute("aria-label","Marcar "+r.nome+" como recebido");
  const b=btn("rb","",{re:r.id});b.append(el("span","nm",r.nome),el("small","",fmtD(r.data)+(r.obs?" · "+r.obs:"")));
  const v=mEl("span","v",r.valor);const s=el("small","",i.t);if(i.c==="nao")s.className="neg";v.append(s);
  row.append(cb,b,v);box.append(row)})}
$("lrec").addEventListener("change",e=>{const id=e.target.dataset.rc;if(!id)return;const r=S.receber.find(x=>x.id===id);r.rec=e.target.checked;r.rdata=r.rec?iso(new Date()):"";e.target.closest(".row").classList.toggle("pago",r.rec);e.target.classList.remove("pop");if(r.rec){void e.target.offsetWidth;e.target.classList.add("pop")}salvar();renderLogo(280)});
$("lrec").addEventListener("click",e=>{const b=e.target.closest("button");if(b&&b.dataset.re)abrirRec(b.dataset.re)});

/* ===================== alertas (estilo assistente) ===================== */
const SUBS=["netflix","spotify","amazon prime","prime video","disney","hbo","max","globoplay","youtube","deezer","apple","icloud","google one","chatgpt","gympass","wellhub","smart fit","smartfit","paramount","crunchyroll","xbox","playstation","psn","ifood clube","uber one","canva","microsoft 365","office","telecine","star+","mubi","tidal","audible","kindle"];
const ehAssinatura=d=>d.tipo==="fixa"&&(d.cat==="Assinaturas"||SUBS.some(s=>new RegExp("(^|\\W)"+s.replace("+","\\+")+"(\\W|$)").test(norm(d.nome))));
function calcAlertas(){const H=h0(),ym=ymI(H),A=[],dis=new Set(dispensados()),hm=NOMES[hoje.getMonth()].toLowerCase();
 const push=(o)=>{if(!dis.has(ym+"|"+o.id))A.push(o)};
 planoGuardar(H).filter(p=>p.st==="ok"||p.st==="aperto").forEach(p=>{const v=p.st==="ok"?p.falta:p.disp;
  push({id:"g"+p.g.id,tipo:"ok",ico:"piggy",t:p.st==="ok"?"Dá para guardar "+rs(v)+" em “"+p.g.nome+"”":"Sobram só "+rs(v)+" para “"+p.g.nome+"”",x:p.st==="ok"?"Depois das contas, sobram "+rs(p.disp)+" este mês.":"A meta é "+rs(p.g.valor)+". Quer guardar o que dá?",acts:[["pri mini","Guardar "+rs(v),{ga:p.g.id}]]})});
 const pr=S.receber.filter(r=>!r.rec).map(r=>({r,i:recInfo(r)})),at=pr.filter(x=>x.i.o===0),hj=pr.filter(x=>x.i.o===1);
 if(at.length)push({id:"ra",tipo:"bad",ico:"hand",t:at.length===1?at[0].r.nome+" está atrasado com "+rs(at[0].r.valor):at.length+" pessoas atrasadas · "+rs(soma(at.map(x=>x.r))),x:at.length===1?at[0].i.t+". Que tal mandar uma mensagem?":"Veja quem está devendo em Receber.",acts:[["sec mini","Ver",{ir:"receber"}]]});
 if(hj.length)push({id:"rh",tipo:"warn",ico:"clock",t:hj.map(x=>x.r.nome).join(", ")+(hj.length===1?" deve te pagar hoje":" devem te pagar hoje"),x:rs(soma(hj.map(x=>x.r)))+" combinados para hoje.",acts:[["sec mini","Ver",{ir:"receber"}]]});
 S.cartoes.forEach(c=>{const st=estadoFatura(c),ab=faturaAberta(c,H);if(st&&st.dias<=5&&ab>0)push({id:"fv"+c.id,tipo:st.dias<=2?"bad":"warn",ico:"card",t:"Fatura do "+c.nome+" vence "+(st.dias===0?"hoje":st.dias===1?"amanhã":"em "+st.dias+" dias"),x:rs(ab)+" ainda não marcados como pagos este mês.",acts:[["sec mini","Ver cartão",{ir:"cartoes"}]]})});
 const R=rendaMes(H),tH=totIdx(H);
 if(R>0&&tH>R)push({id:"mr",tipo:"bad",ico:"scale",t:"As contas de "+hm+" passam da renda",x:"Faltam "+rs(tH-R)+". Veja o que dá para adiar ou cortar."});
 if(R>0){const prox=[1,2,3].map(k=>H+k).filter(i=>rendaMes(i)>0&&totIdx(i)>rendaMes(i));if(prox.length)push({id:"mp",tipo:"warn",ico:"scale",t:(prox.length===1?NOMES[prox[0]%12]+" vai apertar":prox.length+" dos próximos 3 meses vão apertar"),x:prox.map(i=>MN[i%12]+": faltam "+rs(totIdx(i)-rendaMes(i))).join(" · ")})}
 S.cartoes.forEach(c=>{const u=usoCartao(c.id);if(c.limite&&u.usado/c.limite>=.8)push({id:"cl"+c.id,tipo:"warn",ico:"card",t:"Você já usou "+Math.round(u.usado/c.limite*100)+"% do limite do "+c.nome,x:"Sobram "+rs(c.limite-u.usado)+" de limite."})});
 const l=doIdx(H),grp={};l.forEach(d=>{const k=norm(d.nome)+"|"+d.valor;(grp[k]=grp[k]||[]).push(d)});
 Object.values(grp).filter(g=>g.length>1).forEach(g=>push({id:"dp"+g.map(d=>d.id).join(""),tipo:"warn",ico:"repeat",t:"“"+g[0].nome+"” aparece "+g.length+" vezes este mês",x:g.length+" × "+rs(g[0].valor)+". Se foi lançado em dobro, toque para revisar.",acts:[["sec mini","Revisar",{e:g[1].id}]]}));
 const ass=S.itens.filter(d=>ehAssinatura(d)&&ocorre(d,H));if(ass.length)push({id:"as",tipo:"ac",ico:"repeat",t:"Você paga "+rs(soma(ass))+" por mês em assinaturas",x:ass.length+(ass.length===1?" assinatura":" assinaturas")+" ("+ass.slice(0,4).map(d=>d.nome).join(", ")+(ass.length>4?"…":"")+"). São "+rs(soma(ass)*12)+" por ano."});
 const catM=i=>{const o={};doIdx(i).forEach(d=>{const c=d.cat||"Sem categoria";o[c]=(o[c]||0)+d.valor});return o},agora=catM(H),ant=[1,2,3].map(k=>catM(H-k));
 Object.keys(agora).forEach(c=>{const vs=ant.map(o=>o[c]||0).filter(v=>v>0);if(vs.length<2)return;const md=vs.reduce((a,b)=>a+b,0)/vs.length,dif=agora[c]-md;
  if(dif>=50&&dif/md>=.3)push({id:"ga"+c,tipo:"warn",ico:"trend",t:c+" está "+rs(dif)+" acima do normal",x:"Este mês: "+rs(agora[c])+". Média dos meses anteriores: "+rs(md)+"."})});
 S.itens.filter(d=>d.tipo==="parcelada").forEach(d=>{const fim=idx(d.inicio)+d.parcelas-1;
  if(fim===H)push({id:"pf"+d.id,tipo:"ok",ico:"flag",t:"Última parcela de “"+d.nome+"” é este mês",x:"A partir de "+NOMES[(H+1)%12].toLowerCase()+" sobram "+rs(d.valor)+" a mais por mês."});
  else if(fim===H+1)push({id:"pn"+d.id,tipo:"ok",ico:"flag",t:"“"+d.nome+"” termina no mês que vem",x:"Faltam 2 parcelas de "+rs(d.valor)+"."})});
 if(!instalado()&&!dis.has("inst|"+NOV_VER)&&!(function(){try{return localStorage.getItem(KEY+".inst")}catch(e){return 0}})())A.push({id:"inst",tipo:"ac",ico:"phone",t:"Coloque o app na tela inicial",x:"Abre com um toque, em tela cheia, como um aplicativo.",acts:[["sec mini","Mostrar como",{inst:"1"}]],perm:true});
 return A}
let alTodos=false;
function alertas(){const box=$("alertas"),A=calcAlertas();box.textContent="";$("alq").textContent=A.length?A.length+(A.length===1?" aviso":" avisos"):"";
 if(!A.length){box.append(el("div","vazio","Tudo em ordem por aqui."));return}
 (alTodos?A:A.slice(0,3)).forEach(a=>{const d=el("div","al "+a.tipo),i=el("span","ai");i.append(ico(a.ico));const w=el("div");w.append(el("p","at",a.t),el("p","ax",a.x));
  const f=btn("fechar","",{dx:a.id});f.setAttribute("aria-label","Dispensar aviso");f.append(ico("x"));
  const ac=el("div","aa");(a.acts||[]).forEach(([c,t,dt])=>ac.append(btn(c,t,dt)));d.append(i,w,f,ac);box.append(d)});
 if(A.length>3)box.append(btn("mais",alTodos?"Mostrar menos":"Ver mais "+(A.length-3)+(A.length-3===1?" aviso":" avisos"),{at:"1"}))}
$("alertas").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.at){alTodos=!alTodos;alertas();return}
 if(b.dataset.inst){abrirInstalar();return}
 if(b.dataset.dx){if(b.dataset.dx==="inst"){try{localStorage.setItem(KEY+".inst","1")}catch(x){}}else dispensar(ymI(h0())+"|"+b.dataset.dx);const n=b.closest(".al");if(anim()){gsap.to(n,{opacity:0,height:0,paddingTop:0,paddingBottom:0,marginTop:-8,duration:.25,ease:"power2.in",onComplete:alertas})}else alertas();return}
 if(b.dataset.ga){const p=planoGuardar(h0()).find(x=>x.g.id===b.dataset.ga);if(p&&(p.st==="ok"||p.st==="aperto"))guardarMeta(p.g.id,p.ym,p.st==="ok"?p.falta:p.disp);return}
 if(b.dataset.e){const H=h0();ano=Math.floor(H/12);mes=H%12+1;abrir(b.dataset.e)}});

/* ===================== patrimônio ===================== */
function patrimonio(){const box=$("patr");box.textContent="";const H=h0();
 const contas=S.contas.reduce((a,c)=>a+Math.max(0,saldoDe(c.id)),0),rec=soma(S.receber.filter(r=>!r.rec));
 let parc=0,mesA=0;S.itens.forEach(d=>{if(d.tipo==="parcelada"){for(let i=Math.max(H,idx(d.inicio));i<idx(d.inicio)+d.parcelas;i++)if(!S.pago[d.id+"|"+ymI(i)])parc+=d.valor}
  else if(ocorre(d,H)&&!S.pago[d.id+"|"+ymI(H)])mesA+=d.valor;else if(d.tipo==="unica"&&idx(d.inicio)>H)parc+=d.valor});
 const tem=contas+rec,deve=parc+mesA,liq=tem-deve,g=el("div","pat");
 const a=el("div");a.append(el("small","","Você tem"),mEl("b","pos",tem));const b=el("div");b.append(el("small","","Você deve"),mEl("b","neg",deve));
 const bar=el("div","barra2"),x1=el("i"),x2=el("i"),tt=tem+deve||1;x1.style.width=tem/tt*100+"%";x2.style.width=deve/tt*100+"%";bar.append(x1,x2);
 const ls=el("div","pat-l");[["Em bancos e cofrinhos",contas],["Para receber",rec],["Parcelas e compras futuras",-parc],["Contas deste mês em aberto",-mesA]].forEach(([k,v])=>{const r=el("div");r.append(el("span","",k),mEl("span","",v,true));ls.append(r)});
 const lq=el("div","pat-liq");lq.append(el("span","",liq>=0?"Sobra se pagasse tudo hoje":"Faltaria se pagasse tudo hoje"),mEl("b",liq>=0?"":"neg",Math.abs(liq)));
 g.append(a,b,bar,ls,lq);box.append(g)}

/* ===================== perguntas rápidas ===================== */
const PERG=[["sobra","Quanto sobra este mês?"],["onde","Para onde vai meu dinheiro?"],["maior","Qual meu maior gasto?"],["assin","Quanto pago de assinaturas?"],["parc","Quando acabam minhas parcelas?"],["devo","Quanto devo no total?"],["aperto","Qual mês vai apertar?"],["guard","Quanto tenho guardado?"],["fatura","Quanto dá a fatura dos cartões?"]];
function chipsPerg(){const b=$("pqs");b.textContent="";PERG.forEach(([k,t])=>b.append(btn("chip",t,{q:k})))}
function responder(q,quieto){ULT.q=q;const H=h0(),r={q:"",v:null,t:"",li:[]},hm=NOMES[H%12].toLowerCase();
 const base=PERG.find(p=>p[0]===q);r.q=base?base[1]:"“"+q+"”";
 const l=doIdx(H),tot=soma(l),R=rendaMes(H);
 if(q==="sobra"){if(!R){r.t="Informe sua renda (toque em Entra, no resumo) para eu calcular.";}else{r.v=R-tot;r.t=(R>=tot?"Sobram":"Faltam")+" em "+hm+": entram "+rs(R)+" e as contas somam "+rs(tot)+".";r.v=Math.abs(r.v)}}
 else if(q==="onde"){const o={};l.forEach(d=>{const c=d.cat||"Sem categoria";o[c]=(o[c]||0)+d.valor});const ks=Object.keys(o).sort((a,b)=>o[b]-o[a]);
  if(!ks.length)r.t="Nenhuma conta lançada em "+hm+".";else{r.t="Em "+hm+", a maior parte vai para "+ks[0].toLowerCase()+" ("+Math.round(o[ks[0]]/tot*100)+"%).";r.li=ks.slice(0,6).map(k=>[k,o[k]])}}
 else if(q==="maior"){const s=l.slice().sort((a,b)=>b.valor-a.valor);if(!s.length)r.t="Nenhuma conta neste mês.";else{r.v=s[0].valor;r.t="“"+s[0].nome+"” é a maior conta de "+hm+" ("+rotulo(s[0],Math.floor(H/12),H%12+1)+").";r.li=s.slice(1,4).map(d=>[d.nome,d.valor])}}
 else if(q==="assin"){const a=S.itens.filter(d=>ehAssinatura(d)&&ocorre(d,H));if(!a.length)r.t="Não encontrei assinaturas. Use a categoria Assinaturas para eu reconhecer.";else{r.v=soma(a);r.t="Por mês, em "+a.length+(a.length===1?" assinatura":" assinaturas")+". No ano são "+rs(soma(a)*12)+".";r.li=a.map(d=>[d.nome,d.valor])}}
 else if(q==="parc"){const p=S.itens.filter(d=>d.tipo==="parcelada"&&idx(d.inicio)+d.parcelas-1>=H).map(d=>({d,f:idx(d.inicio)+d.parcelas-1})).sort((a,b)=>b.f-a.f);
  if(!p.length)r.t="Você não tem parcelas em andamento.";else{r.t="A última termina em "+fmtYM(ymI(p[0].f))+" ("+p[0].d.nome+"). Juntas, as parcelas somam "+rs(soma(p.map(x=>x.d)))+" por mês.";r.li=p.slice(0,6).map(x=>[x.d.nome+" · até "+fmtYM(ymI(x.f)),x.d.valor])}}
 else if(q==="devo"){let t=0;const o=[];S.itens.forEach(d=>{let s=0;if(d.tipo==="parcelada"){for(let i=Math.max(H,idx(d.inicio));i<idx(d.inicio)+d.parcelas;i++)if(!S.pago[d.id+"|"+ymI(i)])s+=d.valor}else if(ocorre(d,H)&&!S.pago[d.id+"|"+ymI(H)])s+=d.valor;else if(d.tipo==="unica"&&idx(d.inicio)>H)s+=d.valor;if(s>0){t+=s;o.push([d.nome,s])}});
  r.v=t;r.t="Somando as parcelas que faltam e as contas deste mês ainda em aberto.";r.li=o.sort((a,b)=>b[1]-a[1]).slice(0,5)}
 else if(q==="aperto"){const m=[];for(let k=0;k<12;k++){const i=H+k;m.push({i,s:rendaMes(i)-totIdx(i)})}
  if(!R&&!S.entradas.length)r.t="Informe sua renda para eu comparar os meses.";else{const p=m.slice().sort((a,b)=>a.s-b.s)[0];r.t=NOMES[p.i%12]+(p.s<0?" é o mais apertado: faltam "+rs(-p.s)+".":" é o mais apertado, mas ainda sobram "+rs(p.s)+".");r.li=m.slice().sort((a,b)=>a.s-b.s).slice(0,4).map(x=>[fmtYM(ymI(x.i)),x.s])}}
 else if(q==="guard"){const cs=S.contas.filter(c=>c.tipo!=="banco");r.v=cs.reduce((a,c)=>a+saldoDe(c.id),0);r.t=cs.length?"Nos seus cofrinhos. Nos bancos você tem mais "+rs(bancos().reduce((a,c)=>a+saldoDe(c.id),0))+".":"Você ainda não tem cofrinhos. Crie um em Contas.";r.li=cs.map(c=>[c.nome,saldoDe(c.id)])}
 else if(q==="fatura"){if(!S.cartoes.length)r.t="Nenhum cartão cadastrado.";else{r.v=S.cartoes.reduce((a,c)=>a+faturaIdx(c,H),0);r.t="Total das faturas de "+hm+".";r.li=S.cartoes.map(c=>[c.nome,faturaIdx(c,H)])}}
 else{const n=norm(q),alvo=n.replace(/^.*?\b(com|de|no|na|em|do|da)\s+/,"").replace(/[?!.]/g,"").trim();
  const hit=Object.entries({sobra:/sobr|livre|resta/,assin:/assinatura|streaming/,parc:/parcela|acaba|termin/,devo:/devo|divida|deve/,aperto:/apert|pior|pesad|dificil/,guard:/guardad|cofrinho|reserva|poupan|economi/,fatura:/fatura|cartao|cartoes/,maior:/maior|mais caro/,onde:/onde vai|categoria|distribu/}).find(([k,re])=>re.test(n)&&!/gastei com|gasto com|pago de|pago com/.test(n));
  if(hit)return responder(hit[0],quieto);
  const it=S.itens.filter(d=>alvo&&(norm(d.nome).includes(alvo)||norm(d.cat).includes(alvo)));
  if(alvo&&it.length){const ma=soma(it.filter(d=>ocorre(d,H))),aa=it.reduce((a,d)=>{let s=0;for(let k=0;k<12;k++)if(ocorre(d,Math.floor(H/12)*12+k))s+=d.valor;return a+s},0);
   r.v=ma;r.t="Com “"+alvo+"” em "+hm+". No ano de "+Math.floor(H/12)+" são "+rs(aa)+".";r.li=it.filter(d=>ocorre(d,H)).map(d=>[d.nome,d.valor])}
  else{r.t="Ainda não sei responder isso. Tente uma das perguntas acima ou algo como “quanto gastei com mercado?”."}}
 const box=$("pqr");box.hidden=false;box.textContent="";box.append(el("p","rq",r.q));if(r.v!=null)box.append(mEl("p","rv",r.v));box.append(el("p","rt",r.t));
 if(r.li.length){const ul=el("ul");r.li.forEach(([k,v])=>{const li=el("li");li.append(el("span","",k),mEl("span",v<0?"neg":"",v));ul.append(li)});box.append(ul)}
 document.querySelectorAll("#pqs .chip").forEach(c=>c.classList.toggle("on",c.dataset.q===q));
 if(!quieto&&anim())gsap.fromTo(box,{opacity:0,y:6},{opacity:1,y:0,duration:.3,ease:"power2.out"})}
$("pqs").addEventListener("click",e=>{const b=e.target.closest("button");if(b)responder(b.dataset.q)});
$("pqf").onsubmit=e=>{e.preventDefault();const v=$("pqi").value.trim();if(v){responder(v);$("pqi").blur()}};

/* ===================== lançar digitando ===================== */
const CATK={Alimentação:["mercado","supermercado","padaria","acougue","feira","ifood","restaurante","lanche","pizza","hamburguer","cafe","comida","almoco","janta","sacolao","hortifruti"],Transporte:["uber","99","gasolina","combustivel","onibus","metro","moto","carro","estacionamento","pedagio","oficina","pneu","ipva","seguro"],Moradia:["aluguel","luz","energia","agua","internet","condominio","gas","iptu","casa","reforma","conta de luz"],Saúde:["farmacia","remedio","medico","consulta","exame","dentista","plano de saude","academia","hospital"],Lazer:["cinema","show","bar","viagem","passeio","festa","jogo","balada"],Educação:["curso","escola","faculdade","livro","material","mensalidade","ingles"],Assinaturas:SUBS};
const MESN=["janeiro","fevereiro","marco","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
function toNum(s){if(/\d\.\d{3}(\D|$)/.test(s)&&!/,/.test(s))return+s.replace(/\./g,"");return+s.replace(/\./g,"").replace(",",".")}
function interpretar(txt){const o={raw:txt},n=" "+norm(txt)+" ";if(!n.trim())return null;
 o.kind=/\b(me deve|deve me|vai me pagar|me paga|me pagar|emprestei)\b|^\s*receber\b/.test(n)?"receber":/^\s*(recebi|ganhei|entrou|vendi|bonus|salario extra|freela)\b/.test(n)?"entrada":"divida";
 let s=n;const pm=s.match(/\b(\d{1,3})\s*(x|vezes|parcelas)\b(\s*de\s*(r\$\s*)?(\d[\d.,]*))?/);
 let parc=0,parcV=0;if(pm){parc=+pm[1];if(pm[5])parcV=toNum(pm[5]);s=s.replace(pm[0]," ")}
 const dm=s.match(/\bdia\s+(\d{1,2})\b/);let dia=0;if(dm){dia=+dm[1];s=s.replace(dm[0]," ")}
 const nums=[...s.matchAll(/(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)/g)];
 if(!nums.length&&!parcV)return{erro:"Faltou o valor. Ex.: mercado 120"};
 let v=nums.length?toNum(nums[0][1]):parcV;nums.forEach(m=>s=s.replace(m[0]," "));
 const H=h0();let mi=H;if(/\b(mes que vem|proximo mes)\b/.test(s)){mi=H+1;s=s.replace(/\b(mes que vem|proximo mes)\b/," ")}
 MESN.forEach((m,k)=>{const re=new RegExp("\\b(em |de )?"+m+"\\b");if(re.test(s)){let y=Math.floor(H/12);if(k<H%12)y++;mi=y*12+k;s=s.replace(re," ")}});
 o.inicio=ymI(mi);
 if(o.kind==="divida"){o.tipo=parc>1?"parcelada":/\b(todo mes|todos os meses|mensal|fixo|fixa|por mes|assinatura|mensalidade)\b/.test(s)?"fixa":"unica";
  if(o.tipo==="parcelada"){o.parcelas=parc;o.valor=r2(parcV||v/parc);o.total=r2(o.valor*parc)}else o.valor=r2(v);
  o.cartao="";S.cartoes.forEach(c=>{[c.nome,c.apelido].filter(Boolean).forEach(x=>{const k=norm(x);if(k&&new RegExp("\\b"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b").test(s)){o.cartao=c.id;s=s.replace(k," ")}})});
  if(!o.cartao&&/\b(no cartao|credito)\b/.test(s)&&S.cartoes.length===1)o.cartao=S.cartoes[0].id;
  o.cat="";const sc=" "+s+" ";S.categorias.forEach(c=>{if(sc.includes(" "+norm(c)+" "))o.cat=c});
  if(!o.cat)Object.keys(CATK).some(c=>{if(CATK[c].some(k=>sc.includes(" "+k+" "))){o.cat=S.categorias.includes(c)?c:(c==="Assinaturas"?"Lazer":"");return true}});
 }else o.valor=r2(v);
 if(o.kind==="receber"){const sw=new Set(["receber","de","do","da","emprestei","pra","para","dia","r$","reais","me","deve","vai","pagar","paga","em","no","na"]);
  let quem=txt.split(/\s+/).filter(w=>{const k=norm(w);return k&&!sw.has(k)&&!/\d/.test(k)&&!MESN.includes(k)&&!["que","vem","proximo","mes"].includes(k)}).join(" ");
  o.nome=cap(quem||"Alguém");
  const dd=new Date();if(dia){dd.setDate(dia);if(dd<d0())dd.setMonth(dd.getMonth()+1)}else if(mi>H){dd.setMonth(mi%12);dd.setFullYear(Math.floor(mi/12));dd.setDate(10)}o.data=iso(dd);return o}
 const stop=/\b(de|do|da|dos|das|no|na|nos|nas|em|com|por|pra|para|o|a|os|as|um|uma|reais|real|r\$|todo|todos|mes|meses|mensal|fixo|fixa|por mes|parcelado|parcelada|cartao|credito|debito|pix|dinheiro|recebi|ganhei|entrou|gastei|paguei|comprei|que vem|proximo)\b/g;
 let nome=s.replace(stop," ").replace(/[^\p{L}\p{N}\s+]/gu," ").replace(/\s+/g," ").trim();
 const words=nome.split(" ").filter(Boolean);const orig=txt.split(/\s+/).filter(w=>words.includes(norm(w)));
 nome=(orig.length?orig.join(" "):nome);
 o.nome=cap(nome||(o.kind==="entrada"?"Entrada extra":o.cat||"Gasto"));
 if(o.kind==="entrada")o.tipo=/\b(todo mes|mensal|fixo|fixa)\b/.test(n)?"fixa":"unica";
 return o}
const cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
let QL=null;
function previa(){const t=$("qli").value,p=$("qlp");p.textContent="";QL=t.trim()?interpretar(t):null;if(!QL)return;
 if(QL.erro){p.append(el("p","dica",QL.erro));return}
 const h=el("div","pvh");h.append(el("b","",QL.nome),mEl("span","v "+(QL.kind==="divida"?"":"pos"),QL.valor,QL.kind!=="divida"));p.append(h);
 const tg=el("div","tags"),tag=(k,v)=>{const s=el("span","tag",k+" ");s.append(el("b","",v));tg.append(s)};
 if(QL.kind==="divida"){tag("Tipo",QL.tipo==="fixa"?"todo mês":QL.tipo==="parcelada"?QL.parcelas+"x (total "+rs(QL.total)+")":"só uma vez");tag(QL.tipo==="unica"?"Mês":"Começa",fmtYM(QL.inicio));if(QL.cat)tag("Categoria",QL.cat);if(QL.cartao)tag("Cartão",nomeCartao(QL.cartao))}
 else if(QL.kind==="entrada"){tag("Entrada",QL.tipo==="fixa"?"todo mês":"só uma vez");tag("Mês",fmtYM(QL.inicio))}
 else{tag("A receber de",QL.nome);tag("Data",fmtD(QL.data))}
 p.append(tg);const ac=el("div","acts");ac.append(btn("sec mini","Ajustar antes",{qa:"edit"}),btn("pri mini","Lançar",{qa:"ok"}));p.append(ac)}
$("qli").addEventListener("input",previa);
document.querySelectorAll(".exq").forEach(b=>b.onclick=()=>{$("qli").value=b.textContent;previa();$("qli").focus()});
function lancarQL(editar){if(!QL||QL.erro)return;const o=QL;
 if(o.kind==="divida"){const d={id:uid(),nome:o.nome,valor:o.valor,tipo:o.tipo,inicio:o.inicio,cat:o.cat||"",cartao:o.cartao||""};if(o.tipo==="parcelada")d.parcelas=o.parcelas;
  if(editar){abrir(null,d);return}S.itens.push(d);const[a,m]=o.inicio.split("-").map(Number);ano=a;mes=m;lixo=()=>{S.itens=S.itens.filter(x=>x.id!==d.id)}}
 else if(o.kind==="entrada"){const d={id:uid(),nome:o.nome,valor:o.valor,tipo:o.tipo,inicio:o.inicio};if(editar){abrirEnt(null,d);return}S.entradas.push(d);lixo=()=>{S.entradas=S.entradas.filter(x=>x.id!==d.id)}}
 else{const d={id:uid(),nome:o.nome,valor:o.valor,data:o.data,obs:"",rec:false};if(editar){abrirRec(null,d);return}S.receber.push(d);lixo=()=>{S.receber=S.receber.filter(x=>x.id!==d.id)}}
 $("qli").value="";$("qlp").textContent="";QL=null;salvar();render();toast(o.kind==="divida"?"“"+o.nome+"” lançada.":o.kind==="entrada"?"Entrada de "+rs(o.valor)+" lançada.":o.nome+" deve "+rs(o.valor)+": anotado.",true)}
$("qlp").addEventListener("click",e=>{const b=e.target.closest("button");if(b)lancarQL(b.dataset.qa==="edit")});
$("ql").onsubmit=e=>{e.preventDefault();previa();if(QL&&!QL.erro)lancarQL(false)};

/* ===================== relatórios ===================== */
const CH={};
function palCat(i){const base=[P.ac,"#D9822B","#3D8F6A","#7C5CC4","#C2477A","#C9A227","#3B82C4","#7A8594","#2BA3A3","#A0632E"];return base[i%base.length]}
function mk(k,id,cfg){if(typeof Chart==="undefined")return;if(CH[k]){CH[k].data=cfg.data;CH[k].options=cfg.options;CH[k].update()}else CH[k]=new Chart($(id),cfg)}
function relCalc(){const H=h0(),per=$("rper").value||"ano",cat=$("rcat").value||"";
 const idxs=per==="mes"?[ano*12+mes-1]:per==="12"?Array.from({length:12},(_,k)=>H+k):Array.from({length:12},(_,k)=>ano*12+k);
 const rot=per==="mes"?NOMES[mes-1]+" de "+ano:per==="12"?"Próximos 12 meses":"Ano de "+ano,porCat={},dv={},meses=[];
 idxs.forEach(i=>{const m={i,tot:0,ent:rendaMes(i),rec:soma(S.receber.filter(r=>idx(r.data.slice(0,7))===i)),cat:{}};
  S.itens.forEach(d=>{if(!ocorre(d,i))return;m.tot+=d.valor;const c=d.cat||"Sem categoria";if(cat&&c!==cat)return;
   m.cat[c]=(m.cat[c]||0)+d.valor;porCat[c]=(porCat[c]||0)+d.valor;dv[d.id]=dv[d.id]||{d,t:0};dv[d.id].t+=d.valor});
  meses.push(m)});
 const total=Object.values(porCat).reduce((a,b)=>a+b,0);
 return{rot,cat,porCat,meses,total,dv:Object.values(dv),cats:Object.keys(porCat).sort((a,b)=>porCat[b]-porCat[a])}}
function relatorios(){const ps=$("rper"),pc=$("rcat");
 optsLista(ps,[["ano","Ano de "+ano],["mes",NOMES[mes-1]+" de "+ano],["12","Próximos 12 meses"]],null,ps.value||"ano");
 optsLista(pc,S.categorias.concat(["Sem categoria"]).map(c=>[c,c]),"Todas",pc.value);
 const r=relCalc(),n=r.meses.length||1,pior=r.meses.reduce((a,m)=>m.tot>a.tot?m:a,{tot:0,i:0});
 const sm=$("rsum");sm.textContent="";
 dz(sm,"Total no período",r.total,"grande");dz(sm,"Média por mês",r.total/n);dz(sm,"Mês mais pesado",0,"",pior.tot?MN[pior.i%12]+" · "+rs(pior.tot):"—");
 const tb=$("rtab");tb.textContent="";
 r.cats.forEach((c,i)=>{const l=el("div","rtr"),a=el("span"),dot=el("i","cat");dot.style.background=palCat(i);a.append(dot,c);
  const bar=el("div","bar"),bi=el("i");bi.style.width=(r.total?r.porCat[c]/r.porCat[r.cats[0]]*100:0)+"%";bi.style.background=palCat(i);bar.append(bi);
  l.append(a,mEl("b","",r.porCat[c]),el("small","",r.total?Math.round(r.porCat[c]/r.total*100)+"%":""),bar);tb.append(l)});
 if(!r.cats.length)tb.append(el("div","vazio","Sem contas neste período."));
 const tk={color:P.tx2,font:{size:11}},ax={x:{ticks:tk,grid:{display:false},border:{display:false}},y:{beginAtZero:true,ticks:Object.assign({maxTicksLimit:4,callback:v=>v>=1000?(v/1000).toLocaleString("pt-BR")+" mil":v},tk),grid:{color:P.ln},border:{display:false}}},
  tip={backgroundColor:P.tx,titleColor:P.bg,bodyColor:P.bg,padding:10,cornerRadius:10},lg={display:false};
 mk("cat","cc",{type:"doughnut",data:{labels:r.cats,datasets:[{data:r.cats.map(c=>r.porCat[c]),backgroundColor:r.cats.map((_,i)=>palCat(i)),borderWidth:2,borderColor:P.sf,hoverOffset:4}]},options:{responsive:true,maintainAspectRatio:false,cutout:"68%",plugins:{legend:lg,tooltip:Object.assign({callbacks:{label:c=>c.label+": "+rs(c.parsed)}},tip)}}});
 mk("mes","cs2",{type:"bar",data:{labels:r.meses.map(m=>MN[m.i%12][0]),datasets:r.cats.map((c,i)=>({label:c,data:r.meses.map(m=>m.cat[c]||0),backgroundColor:palCat(i),stack:"s",borderRadius:2,maxBarThickness:22}))},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:lg,tooltip:Object.assign({callbacks:{label:c=>c.dataset.label+": "+rs(c.parsed.y)}},tip)},scales:Object.assign({},ax,{x:Object.assign({},ax.x,{stacked:true}),y:Object.assign({},ax.y,{stacked:true})})}});
 mk("flx","cf",{data:{labels:r.meses.map(m=>MN[m.i%12][0]),datasets:[{type:"bar",label:"Contas",data:r.meses.map(m=>m.tot),backgroundColor:P.sf3,borderRadius:6,maxBarThickness:22,order:2},{type:"line",label:"Entradas + a receber",data:r.meses.map(m=>m.ent+m.rec),borderColor:P.ok,backgroundColor:P.ok,tension:.35,pointRadius:0,borderWidth:2,order:1}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:lg,tooltip:Object.assign({callbacks:{label:c=>c.dataset.label+": "+rs(c.parsed.y)}},tip)},scales:ax}});
 const mx=$("rmix");mx.textContent="";mx.append(el("span","sub","Cartões"));
 if(!S.cartoes.length)mx.append(el("div","vazio","Nenhum cartão cadastrado."));
 S.cartoes.forEach(c=>{const u=usoCartao(c.id),row=el("div","row semck"),w=el("div","rb");w.append(el("span","nm",c.nome),el("small","","limite "+rs(c.limite)));row.append(w,mEl("span","v",u.usado));mx.append(row)});
 mx.append(el("span","sub","Contas a receber"));const pend=S.receber.filter(x=>!x.rec),atr=pend.filter(x=>recInfo(x).o===0);
 [["Pendente",soma(pend),""],["Atrasado ("+atr.length+")",soma(atr),"neg"]].forEach(([k,v,c])=>{const row=el("div","row semck"),w=el("div","rb");w.append(el("span","nm",k));row.append(w,mEl("span","v "+c,v));mx.append(row)})}
function txtRel(){const r=relCalc(),L=[],sec=t=>{L.push("",t.toUpperCase(),"-".repeat(t.length))},n=r.meses.length||1;
 L.push("RELATÓRIO FINANCEIRO","Período: "+r.rot+(r.cat?" | Categoria: "+r.cat:""),"Gerado em "+fmtD(iso(new Date())));
 sec("Resumo");L.push("Total de contas: "+rsT(r.total),"Média por mês: "+rsT(r.total/n));
 sec("Por categoria");r.cats.forEach(c=>L.push(c.padEnd(22)+rsT(r.porCat[c]).padStart(14)+"  "+(r.total?Math.round(r.porCat[c]/r.total*100):0)+"%"));
 sec("Mês a mês (contas, entradas, a receber, sobra)");r.meses.forEach(m=>L.push((MN[m.i%12]+"/"+Math.floor(m.i/12)).padEnd(10)+rsT(m.tot).padStart(14)+rsT(m.ent).padStart(14)+rsT(m.rec).padStart(14)+rsT(m.ent+m.rec-m.tot).padStart(14)));
 sec("Cartões");if(!S.cartoes.length)L.push("Nenhum cartão cadastrado.");S.cartoes.forEach(c=>{const u=usoCartao(c.id);L.push(c.nome.padEnd(22)+"limite "+rsT(c.limite)+" | devendo "+rsT(u.usado)+" | disponível "+rsT(c.limite-u.usado))});
 sec("Contas a receber");if(!S.receber.length)L.push("Nenhuma conta a receber.");S.receber.slice().sort((a,b)=>a.data.localeCompare(b.data)).forEach(x=>L.push(fmtD(x.data)+"  "+x.nome.padEnd(22)+rsT(x.valor).padStart(14)+"  "+recInfo(x).t));
 sec("Contas do período");if(!r.dv.length)L.push("Nenhuma conta.");r.dv.forEach(x=>L.push(x.d.nome.padEnd(24)+(x.d.cat||"-").padEnd(16)+(x.d.cartao?nomeCartao(x.d.cartao):"-").padEnd(14)+rsT(x.t).padStart(14)));
 return L.join("\n")}
function pdfRel(){const J=window.jspdf;if(!J||!J.jsPDF)throw new Error("PDF indisponível");const doc=new J.jsPDF({unit:"pt",format:"a4"}),r=relCalc(),n=r.meses.length||1;let y=44;
 const ac=hexRgb(P.ac);
 doc.setFontSize(18);doc.text(S.ui.nome||"Relatório financeiro",40,y);doc.setFontSize(10);doc.setTextColor(90);
 doc.text("Período: "+r.rot+(r.cat?"  |  Categoria: "+r.cat:"")+"  |  Gerado em "+fmtD(iso(new Date())),40,y+16);doc.setTextColor(0);y+=34;
 const tb=(t,head,body)=>{if(!body.length)return;doc.setFontSize(12);doc.text(t,40,y+16);doc.autoTable({startY:y+22,head:[head],body,styles:{fontSize:9,cellPadding:4},headStyles:{fillColor:ac},margin:{left:40,right:40}});y=doc.lastAutoTable.finalY+10};
 tb("Resumo",["Item","Valor"],[["Total de contas no período",rsT(r.total)],["Média por mês",rsT(r.total/n)]]);
 tb("Por categoria",["Categoria","Total","%"],r.cats.map(c=>[c,rsT(r.porCat[c]),(r.total?Math.round(r.porCat[c]/r.total*100):0)+"%"]));
 tb("Mês a mês",["Mês","Contas","Entradas","A receber","Sobra"],r.meses.map(m=>[MN[m.i%12]+"/"+Math.floor(m.i/12),rsT(m.tot),rsT(m.ent),rsT(m.rec),rsT(m.ent+m.rec-m.tot)]));
 tb("Cartões",["Cartão","Limite","Devendo","Disponível"],S.cartoes.map(c=>{const u=usoCartao(c.id);return[c.nome,rsT(c.limite),rsT(u.usado),rsT(c.limite-u.usado)]}));
 tb("Contas a receber",["Quem","Vencimento","Valor","Situação"],S.receber.slice().sort((a,b)=>a.data.localeCompare(b.data)).map(x=>[x.nome,fmtD(x.data),rsT(x.valor),recInfo(x).t]));
 tb("Contas do período",["Conta","Categoria","Cartão","Total no período"],r.dv.map(x=>[x.d.nome,x.d.cat||"-",x.d.cartao?nomeCartao(x.d.cartao):"-",rsT(x.t)]));
 return doc.output("blob")}
async function baixar(nome,make,tipo){const msg=$("xmsg");
 try{const data=make(),blob=data instanceof Blob?data:new Blob([data],{type:tipo}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);msg.textContent="Arquivo gerado: "+nome}
 catch(e){msg.textContent="Não foi possível gerar o arquivo ("+(e&&e.message||"erro")+")."}}

/* ===================== navegação ===================== */
const TABS=Object.keys(ABAS);let tab="inicio";
function nav(){const n=$("nav"),u=S.ui,on=u.abas.filter(a=>a.on).map(a=>a.id).slice(0,4);while(on.length<4){const x=TABS.find(t=>!on.includes(t));if(!x)break;on.push(x)}
 const ln=$("lnav"),ord=S.ui.abas.map(a=>a.id);const ls=ord.join()+tab;
 if(ln.dataset.sig!==ls){ln.dataset.sig=ls;ln.textContent="";ord.forEach(t=>{const b=btn(t===tab?"on":"","",{t});b.setAttribute("aria-current",t===tab?"page":"false");b.append(ico(ABAS[t][1].slice(2)),el("span","",ABAS[t][0]));ln.append(b)})}
 const sig=on.join()+tab;if(n.dataset.sig===sig)return;n.dataset.sig=sig;n.textContent="";
 const item=t=>{const b=btn(t===tab?"on":"","",{t});b.setAttribute("aria-current",t===tab?"page":"false");const p=el("span","pil");p.append(ico(ABAS[t][1].slice(2)));b.append(p,el("span","",ABAS[t][0]));return b};
 n.append(item(on[0]),item(on[1]));const a=btn("add","",{add:"1"});a.setAttribute("aria-label","Lançar");const p=el("span","pil");p.append(ico("plus"));a.append(p);n.append(a,item(on[2]),item(on[3]));
 const m=btn(on.includes(tab)?"":"on","",{mais:"1"});const pm=el("span","pil");pm.append(ico("more"));m.append(pm,el("span","","Mais"));n.append(m)}
$("lnav").addEventListener("click",e=>{const b=e.target.closest("button");if(b)ir(b.dataset.t)});
$("ladd").onclick=()=>abrirAdd();$("lconta").onclick=()=>abrirConta();$("lajustes").onclick=()=>abrirAj();
document.addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector("dialog[open]"))return;const t=e.target;if(t&&/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))return;
 if(e.key==="n"||e.key==="N"){e.preventDefault();abrirAdd()}
 else if(e.key==="/"){e.preventDefault();if(tab!=="inicio")ir("inicio");const b=S.ui.blocos.find(x=>x.id==="lancar");if(b&&!b.on){b.on=true;render()}setTimeout(()=>{$("qli").focus();$("qli").scrollIntoView({block:"center",behavior:"smooth"})},60)}});
$("nav").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.add)return abrirAdd();if(b.dataset.mais)return abrirMais();ir(b.dataset.t)});
function ir(t){if(!ABAS[t])return;tab=t;TABS.forEach(x=>{$("v-"+x).hidden=x!==t});document.querySelectorAll("dialog[open]").forEach(fechar);
 window.scrollTo(0,0);if(t==="rel")relatorios();nav();animTab(t)}
function animTab(t){const v=$("v-"+t),its=v.querySelectorAll(":scope>*:not(#blocos),#blocos .bloco:not([hidden])");
 if(!anim()){return}
 gsap.fromTo(its,{opacity:0,y:8},{opacity:1,y:0,duration:.36,stagger:.035,ease:"power3.out",overwrite:"auto",clearProps:"transform,opacity"});
 v.querySelectorAll(".pb i,.trilho i").forEach(i=>gsap.fromTo(i,{scaleX:0},{scaleX:1,duration:.8,ease:"power2.out",delay:.15}));
 if(t==="cartoes")v.querySelectorAll(".cart .cc").forEach((c,k)=>{c.classList.remove("brilho");setTimeout(()=>c.classList.add("brilho"),k*90)})}
function numAnim(e,n,k){const de=ULT[k]==null?0:ULT[k];ULT[k]=n;if(!anim()||Math.abs(de-n)<.005){setMoney(e,n);return}const o={v:de};
 gsap.to(o,{v:n,duration:.8,ease:"power2.out",overwrite:true,onUpdate:()=>setMoney(e,Math.round(o.v*100)/100)})}
const ADD=[["Conta ou gasto","Aluguel, mercado, parcela","card",()=>abrir()],["Entrada de dinheiro","13º, venda, bônus","in",()=>abrirEnt()],["Alguém me deve","Conta a receber","hand",()=>abrirRec()],["Depositar ou retirar","Mexer no saldo","swap",()=>abrirMov("dep")],["Cartão de crédito","Limite, cor e fatura","card",()=>abrirCar()],["Meta de guardar","Juntar todo mês","piggy",()=>abrirGu()],["Compra planejada","Melhor mês para comprar","target",()=>abrirMeta()],["Banco ou cofrinho","Onde fica o dinheiro","bank",()=>abrirK(null,"banco")]];
function abrirAdd(){const g=$("addg");if(!g.children.length)ADD.forEach(([t,s,i],k)=>{const b=btn("","",{k});b.append(ico(i),el("b","",t),el("small","",s));g.append(b)});abrirD($("dadd"))}
$("addg").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const f=ADD[+b.dataset.k][3];$("dadd").close();f()});
function abrirMais(){const m=$("mmenu");m.textContent="";const on=S.ui.abas.filter(a=>a.on).map(a=>a.id).slice(0,4);
 TABS.filter(t=>!on.includes(t)).forEach(t=>{const b=btn("","",{ir:t});b.append(ico(ABAS[t][1].slice(2)),el("span","",ABAS[t][0]));const c=ico("r");c.classList.add("ch");b.append(c);m.append(b)});
 [["Ajustes e aparência","gear",()=>abrirAj()],["Conta e nuvem","cloud",()=>abrirConta()],["Backup","box",()=>abrirBk()]].forEach(([t,i,f])=>{const b=btn("","");b.append(ico(i),el("span","",t));const c=ico("r");c.classList.add("ch");b.append(c);b.onclick=()=>{$("dmais").close();f()};m.append(b)});
 abrirD($("dmais"))}

/* ===================== organizar (arrastar e ordenar) ===================== */
let ORG=null;
const ORGS={
 blocos:{t:"Organizar o Início",d:"Arraste pela alça ou use as setas para mudar a ordem. Toque no olho para mostrar ou esconder um bloco.",
  itens:()=>S.ui.blocos.map(b=>({id:b.id,n:BLOCOS[b.id],on:b.on})),ok:L=>{S.ui.blocos=L.map(x=>({id:x.id,on:x.on}))},olho:true},
 abas:{t:"Abas da barra",d:"As 4 primeiras ligadas ficam na barra de baixo. As outras ficam em Mais.",
  itens:()=>S.ui.abas.map(b=>({id:b.id,n:ABAS[b.id][0],on:b.on})),ok:L=>{S.ui.abas=L.map(x=>({id:x.id,on:x.on}))},olho:true,max:4},
 cartoes:{t:"Ordem dos cartões",d:"O primeiro aparece primeiro no Início e na aba Cartões.",
  itens:()=>S.cartoes.map(c=>({id:c.id,n:c.nome,s:c.apelido||""})),ok:L=>{S.cartoes=L.map(x=>S.cartoes.find(c=>c.id===x.id))}},
 contas:{t:"Ordem das contas",d:"Bancos e cofrinhos aparecem nesta ordem.",
  itens:()=>S.contas.map(c=>({id:c.id,n:c.nome,s:c.tipo==="banco"?"Banco":"Cofrinho"})),ok:L=>{S.contas=L.map(x=>S.contas.find(c=>c.id===x.id))}}};
function organizar(k){ORG={k,cfg:ORGS[k],L:ORGS[k].itens()};$("orgt").textContent=ORG.cfg.t;$("orgd").textContent=ORG.cfg.d;
 if($("daj").open)$("daj").close();if($("dmais").open)$("dmais").close();desenharOrg();abrirD($("dorg"))}
function desenharOrg(){const ol=$("orgl");ol.textContent="";if(!ORG.L.length){ol.append(el("li","vazio","Nada para organizar ainda."));return}
 let onN=0;ORG.L.forEach((x,i)=>{const li=el("li",ORG.cfg.olho&&!x.on?"off":"");li.dataset.i=i;
  const h=el("span","alca");h.append(ico("drag"));h.setAttribute("aria-hidden","true");
  const n=el("span","on",x.n);if(x.s)n.append(el("small","",x.s));
  if(ORG.cfg.max&&x.on){onN++;if(onN<=ORG.cfg.max)n.append(el("small","","Na barra"))}
  li.append(h,n);
  if(ORG.cfg.olho){const o=btn("ib","",{o:i});o.setAttribute("aria-label",(x.on?"Esconder ":"Mostrar ")+x.n);o.append(ico(x.on?"eye":"eyeoff"));li.append(o)}
  const u=btn("ib","",{u:i});u.setAttribute("aria-label","Subir "+x.n);u.append(ico("up"));u.disabled=i===0;u.style.opacity=i===0?.3:1;
  const d=btn("ib","",{d:i});d.setAttribute("aria-label","Descer "+x.n);d.append(ico("down"));d.disabled=i===ORG.L.length-1;d.style.opacity=i===ORG.L.length-1?.3:1;
  li.append(u,d);ol.append(li)})}
function commitOrg(){ORG.cfg.ok(ORG.L);salvar();colSig="";render();if(ORG.k==="abas"){$("nav").dataset.sig="";nav()}}
$("orgl").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const L=ORG.L;
 if(b.dataset.o!=null){const x=L[+b.dataset.o];if(ORG.cfg.max&&!x.on&&L.filter(y=>y.on).length>=ORG.cfg.max){toast("A barra tem 4 lugares. Esconda outra aba primeiro.",false);return}
  if(ORG.k==="abas"&&x.on&&L.filter(y=>y.on).length<=1)return;x.on=!x.on}
 else if(b.dataset.u!=null){const i=+b.dataset.u;if(i>0)[L[i-1],L[i]]=[L[i],L[i-1]]}
 else if(b.dataset.d!=null){const i=+b.dataset.d;if(i<L.length-1)[L[i+1],L[i]]=[L[i],L[i+1]]}
 desenharOrg();commitOrg()});
(function(){let drag=null;const ol=$("orgl");
 ol.addEventListener("pointerdown",e=>{const h=e.target.closest(".alca");if(!h)return;const li=h.closest("li");e.preventDefault();
  drag={li,y0:e.clientY,from:+li.dataset.i};li.classList.add("arrastando");ol.setPointerCapture(e.pointerId)});
 ol.addEventListener("pointermove",e=>{if(!drag)return;const dy=e.clientY-drag.y0;drag.li.style.transform="translateY("+dy+"px) scale(1.02)";
  const sibs=[...ol.children].filter(x=>x!==drag.li);let to=sibs.length;for(let k=0;k<sibs.length;k++){const r=sibs[k].getBoundingClientRect();if(e.clientY<r.top+r.height/2){to=k;break}}drag.to=to});
 const fim=()=>{if(!drag)return;const{from,to}=drag;drag.li.classList.remove("arrastando");drag.li.style.transform="";drag=null;
  if(to!=null){const L=ORG.L,[x]=L.splice(from,1);L.splice(to,0,x);desenharOrg();commitOrg()}};
 ol.addEventListener("pointerup",fim);ol.addEventListener("pointercancel",fim)})();
const DESK=matchMedia("(min-width:1024px)");let colSig="";
function ordenarBlocos(forcar){const c=$("blocos"),desk=DESK.matches,sig=desk+"|"+S.ui.blocos.map(b=>b.id+(b.on?1:0)).join();
 if(!forcar&&sig===colSig)return;colSig=sig;
 const nodes=S.ui.blocos.map(b=>{const n=c.querySelector('[data-b="'+b.id+'"]');if(n)n.hidden=!b.on;return n}).filter(Boolean);
 let A=c.querySelector(".colA"),B=c.querySelector(".colB");
 if(!desk){nodes.forEach(n=>c.append(n));if(A)A.remove();if(B)B.remove();c.classList.remove("cols");return}
 if(!A){A=el("div","col colA");B=el("div","col colB")}c.classList.add("cols");c.append(A,B);
 nodes.forEach(n=>A.append(n));let hA=0,hB=0;const v=nodes.filter(n=>!n.hidden),gap=16;
 v.forEach(n=>{const h=n.offsetHeight;if(hA<=hB){A.append(n);hA+=h+gap}else{B.append(n);hB+=h+gap}});
 nodes.filter(n=>n.hidden).forEach(n=>A.append(n))}
let rzT=0;addEventListener("resize",()=>{clearTimeout(rzT);rzT=setTimeout(()=>ordenarBlocos(),150)});
DESK.addEventListener&&DESK.addEventListener("change",()=>{ordenarBlocos(true);if(chart)chart.resize()});

/* ===================== ajustes ===================== */
function abrirAj(){const t=$("temas");t.textContent="";
 Object.keys(TEMAS).forEach(k=>{const[nm,v]=TEMAS[k],b=btn("tema"+(S.ui.tema===k?" on":""),"",{tema:k}),p=el("span","tp");p.style.background=v["--bg"];
  const a=el("span","a");a.style.background=v["--sf"];const i1=el("i");i1.style.cssText="width:40%;background:"+v["--tx"];const i2=el("i");i2.style.cssText="width:22%;background:"+v["--tx2"]+";opacity:.6";a.append(i1,i2);
  const a2=el("span","a");a2.style.background=v["--sf"];const i3=el("i");i3.style.cssText="width:56%;background:"+v["--ac"];a2.append(i3);p.append(a,a2);b.append(p,el("span","",nm));t.append(b)});
 const g=$("corgrid");g.textContent="";const v=Object.assign({},TEMAS[S.ui.tema][1],S.ui.cores);
 CORES_ED.forEach(([k,n,s])=>{const l=el("label"),w=el("span",null,n);w.append(el("small","",s));const i=el("input");i.type="color";i.value=v[k];i.dataset.k=k;l.append(w,i);g.append(l)});
 const f=$("ffont");f.textContent="";Object.keys(FONTES).forEach(k=>{const o=document.createElement("option");o.value=k;o.textContent=FONTES[k][0];f.append(o)});f.value=S.ui.fonte;
 $("ftam").value=S.ui.tam||"";$("fnome").value=S.ui.nome||"";abrirD($("daj"))}
$("temas").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;S.ui.tema=b.dataset.tema;S.ui.cores={};aplicarUI();salvar();render();
 document.querySelectorAll("#temas .tema").forEach(x=>x.classList.toggle("on",x===b));const v=TEMAS[S.ui.tema][1];document.querySelectorAll("#corgrid input").forEach(i=>i.value=v[i.dataset.k])});
let corT=0;$("corgrid").addEventListener("input",e=>{const i=e.target;if(!i.dataset.k)return;S.ui.cores[i.dataset.k]=i.value;document.documentElement.style.setProperty(i.dataset.k,i.value);clearTimeout(corT);corT=setTimeout(()=>{aplicarUI();salvar();render()},120)});
$("corres").onclick=()=>{S.ui.cores={};aplicarUI();salvar();render();const v=TEMAS[S.ui.tema][1];document.querySelectorAll("#corgrid input").forEach(i=>i.value=v[i.dataset.k])};
$("ffont").onchange=e=>{S.ui.fonte=e.target.value;aplicarUI();salvar();setTimeout(render,400)};
$("ftam").onchange=e=>{S.ui.tam=e.target.value;aplicarUI();salvar();render()};
$("fnome").oninput=e=>{S.ui.nome=e.target.value.trim()||"Controle Financeiro";aplicarUI();salvar()};
$("ajustes").onclick=abrirAj;
$("ajconta").onclick=()=>{$("daj").close();abrirConta()};

/* ===================== backup ===================== */
function abrirBk(){$("tx").value=JSON.stringify({itens:S.itens,pago:S.pago,renda:S.renda,metas:S.metas,entradas:S.entradas,cofre:S.cofre,contas:S.contas,rendaNome:S.rendaNome||"",cartoes:S.cartoes,receber:S.receber,categorias:S.categorias,cdi:S.cdi||0,ui:S.ui},null,1);$("msg").textContent="";if($("daj").open)$("daj").close();abrirD($("dbk"))}
$("bk").onclick=abrirBk;
$("fc").onclick=()=>fechar($("dbk"));
$("cp").onclick=async()=>{try{await navigator.clipboard.writeText($("tx").value);$("msg").textContent="Copiado."}catch(e){$("tx").select();$("msg").textContent="Selecione e copie o texto manualmente."}};
$("fl").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$("tx").value=r.result};r.readAsText(f)};
function converter(a){return a.map(d=>{
 const o={id:uid(),nome:String(d.nome||"").trim(),valor:Number(d.valor)||0};
 if(d.tipo==="parcelada"){o.tipo="parcelada";o.inicio=ymStr(ano,d.mes_inicio);o.parcelas=d.mes_fim-d.mes_inicio+1}
 else if(d.tipo==="mensal_unica"||d.tipo==="unica"){o.tipo="unica";o.inicio=ymStr(ano,d.mes)}
 else{o.tipo="fixa";o.inicio=ymStr(ano,1)}
 return o})}
$("im").onclick=()=>{try{const j=JSON.parse($("tx").value);
 if(Array.isArray(j)){S.itens=S.itens.concat(converter(j));$("msg").textContent=j.length+" contas importadas para "+ano+"."}
 else if(j&&Array.isArray(j.itens)){S.itens=j.itens;S.metas=j.metas||[];S.entradas=j.entradas||[];S.cofre=j.cofre||[];S.contas=j.contas||[];S.rendaNome=j.rendaNome||"";S.cartoes=j.cartoes||[];S.receber=j.receber||[];if(j.categorias&&j.categorias.length)S.categorias=j.categorias;if(j.ui)S.ui=j.ui;migrar();S.pago=Array.isArray(j.pago)?Object.fromEntries(j.pago.map(k=>[k,1])):j.pago||{};S.renda=j.renda||0;S.cdi=j.cdi||0;aplicarUI();$("msg").textContent="Backup restaurado."}
 else throw 0;
 salvar();render()}catch(e){$("msg").textContent="Texto inválido. Cole o backup completo."}};

/* ===================== nuvem: login por e-mail + salvamento automático (Firebase) ===================== */
const NV={ok:false,user:null,doc:null,auth:null,db:null};
const copia=x=>JSON.parse(JSON.stringify(x));
const temDados=()=>!!(S.itens.length||S.entradas.length||S.receber.length||S.cartoes.length||S.metas.length||S.cofre.length||S.renda);
function aplicar(d){
 S.itens=copia(d.itens||[]);S.metas=copia(d.metas||[]);S.entradas=copia(d.entradas||[]);S.cofre=copia(d.cofre||[]);S.contas=copia(d.contas||[]);
 S.rendaNome=d.rendaNome||"";S.cartoes=copia(d.cartoes||[]);S.receber=copia(d.receber||[]);
 if(d.categorias&&d.categorias.length)S.categorias=copia(d.categorias);
 S.pago={};(d.pago||[]).forEach(k=>S.pago[k]=1);S.renda=d.renda||0;S.cdi=d.cdi||S.cdi||0;S.tema=d.tema||S.tema||"";if(d.ui)S.ui=copia(d.ui);
 migrar();aplicarUI();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
 if(S.ui&&S.ui.novidades===NOV_VER){try{localStorage.setItem(NOV_KEY,NOV_VER)}catch(e){}if($("dnov").open)fechar($("dnov"))}
 render()}
function mesclar(d){
 const L={itens:S.itens,metas:S.metas,entradas:S.entradas,cofre:S.cofre,contas:S.contas,cartoes:S.cartoes,receber:S.receber},pg=Object.assign({},S.pago),rn=S.renda,rnm=S.rendaNome,cats=S.categorias.slice(),ui=S.ui;
 aplicar(d);
 Object.keys(L).forEach(k=>{const ids=new Set(S[k].map(x=>x.id));L[k].forEach(x=>{if(!ids.has(x.id))S[k].push(copia(x))})});
 Object.assign(S.pago,pg);if(!S.renda&&rn)S.renda=rn;if(!S.rendaNome&&rnm)S.rendaNome=rnm;if(!d.ui&&ui)S.ui=ui;
 cats.forEach(c=>{if(!S.categorias.includes(c))S.categorias.push(c)});
 migrar();aplicarUI();render()}
function lerSnap(s){try{const x=s.data();return x&&x.json?JSON.parse(x.json):null}catch(e){return null}}
function ligar(doc){NV.doc=doc;ref={set:d=>doc.set({v:1,_t:d._t,json:JSON.stringify(d)})}}
const msgC=t=>{$("acm").textContent=t||""};
function erroAuth(e){const c=e&&e.code||"";
 return({"auth/invalid-email":"E-mail inválido.","auth/missing-password":"Digite a senha.","auth/weak-password":"A senha precisa ter pelo menos 6 caracteres.",
 "auth/email-already-in-use":"Este e-mail já tem conta. Toque em Entrar.","auth/invalid-credential":"E-mail ou senha incorretos.","auth/wrong-password":"E-mail ou senha incorretos.",
 "auth/user-not-found":"E-mail ou senha incorretos.","auth/too-many-requests":"Muitas tentativas. Espere alguns minutos e tente de novo.","auth/network-request-failed":"Sem conexão com a internet.",
 "auth/operation-not-allowed":"Login por e-mail não está ativado no Firebase (veja o LEIA-ME-NUVEM.md)."}[c])||("Não deu certo ("+(c||e&&e.message||"erro")+").")}
function atualizarConta(){const u=NV.user;$("conta").classList.toggle("on",!!u);
 $("acoff").hidden=NV.ok;$("acout").hidden=!NV.ok||!!u;$("acin").hidden=!NV.ok||!u;if(u)$("acem").textContent=u.email||""}
function abrirConta(){atualizarConta();msgC("");abrirD($("dacc"))}
async function entrou(u){
 status("Sincronizando…");
 try{
  const doc=NV.db.collection("users").doc(u.uid),snap=await doc.get();
  const vinc=localStorage.getItem(KEY+".uid")===u.uid,pend=localStorage.getItem(KEY+".pend")==="1";
  const d=snap.exists?lerSnap(snap):null;let subir=false;
  if(!d)subir=true;
  else if(vinc&&pend)subir=true;
  else if(!vinc&&temDados()){try{localStorage.setItem(KEY+".bkp",JSON.stringify(S))}catch(e){}mesclar(d);subir=true}
  else{aplicar(d);try{localStorage.setItem(KEY+".t",String(d._t||0))}catch(e){}}
  try{localStorage.setItem(KEY+".uid",u.uid)}catch(e){}
  ligar(doc);
  if(subir)salvar();else status("Salvo na sua conta");
 }catch(e){ref=null;NV.doc=null;
  status(e&&e.code==="permission-denied"?"Conta sem permissão: confira as regras do Firestore":"Sem conexão com a conta: salvo só neste aparelho");
  if(e&&e.code==="permission-denied")msgC("O Firestore recusou o acesso. Confira as regras de segurança no LEIA-ME-NUVEM.md.")}
 atualizarConta()}
async function puxar(){
 if(!NV.doc||sujo||localStorage.getItem(KEY+".pend")==="1")return false;
 try{const s=await NV.doc.get();if(!s.exists)return false;const d=lerSnap(s),t=+localStorage.getItem(KEY+".t")||0;
  if(d&&d._t&&d._t>t){aplicar(d);try{localStorage.setItem(KEY+".t",String(d._t))}catch(e){}status("Atualizado com os dados da sua conta");return true}}catch(e){}
 return false}
async function entrarConta(criar){
 const em=$("ace").value.trim(),sn=$("acs").value;
 if(!em||!sn){msgC("Digite o e-mail e a senha.");return}
 msgC(criar?"Criando conta…":"Entrando…");
 try{if(criar)await NV.auth.createUserWithEmailAndPassword(em,sn);else await NV.auth.signInWithEmailAndPassword(em,sn);
  $("acs").value="";msgC("");fechar($("dacc"))}catch(e){msgC(erroAuth(e))}}
function iniciarNuvem(){
 $("conta").onclick=$("st").onclick=$("st2").onclick=abrirConta;
 $("accx").onclick=()=>fechar($("dacc"));
 const cfg=window.FIREBASE_CONFIG;
 NV.ok=!!(cfg&&cfg.apiKey&&cfg.projectId&&window.firebase&&firebase.initializeApp);
 if(NV.ok){try{firebase.initializeApp(cfg);NV.auth=firebase.auth();NV.db=firebase.firestore()}catch(e){NV.ok=false}}
 atualizarConta();if(!NV.ok){status("Salvo neste aparelho");return}
 $("facc").onsubmit=e=>{e.preventDefault();entrarConta(false)};
 $("accr").onclick=()=>entrarConta(true);
 $("acfg").onclick=async()=>{const em=$("ace").value.trim();if(!em){msgC("Digite seu e-mail acima e toque em Esqueci a senha.");return}
  try{await NV.auth.sendPasswordResetEmail(em);msgC("Enviamos um e-mail para criar uma nova senha. Olhe também o spam.")}catch(e){msgC(erroAuth(e))}};
 $("acsync").onclick=async()=>{msgC("Atualizando…");if(sujo||localStorage.getItem(KEY+".pend")==="1"){salvar();msgC("Enviando suas alterações…");return}
  msgC(await puxar()?"Pronto: dados atualizados.":"Você já está com os dados mais recentes.")};
 $("acsair").onclick=async()=>{
  if(sujo||localStorage.getItem(KEY+".pend")==="1"){msgC("Ainda há alterações sem enviar. Conecte-se à internet e espere \"Salvo na sua conta\" antes de sair.");return}
  if(!confirm("Sair da conta? Os dados serão apagados deste aparelho (continuam salvos na sua conta)."))return;
  try{await NV.auth.signOut()}catch(e){}
  ["",".uid",".t",".pend",".bkp"].forEach(s=>{try{localStorage.removeItem(KEY+s)}catch(e){}});location.reload()};
 NV.auth.onAuthStateChanged(u=>{NV.user=u;
  if(u)entrou(u);else{ref=null;NV.doc=null;status("Salvo só neste aparelho");atualizarConta()}});
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")puxar()});
 window.addEventListener("online",()=>{if(ref&&localStorage.getItem(KEY+".pend")==="1")salvar()})}

/* ===================== celular: teclado e rolagem ===================== */
if(window.visualViewport){const vv=visualViewport,r=document.documentElement;
 const f=()=>{r.style.setProperty("--vvh",vv.height+"px");r.classList.toggle("kb",window.innerHeight-vv.height>120)};
 vv.addEventListener("resize",f);f()}
document.addEventListener("focusin",e=>{const t=e.target;if(t&&t.closest&&t.closest("dialog")&&/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))setTimeout(()=>{try{t.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){}},350)});
addEventListener("scroll",()=>$("topo").classList.toggle("rolou",scrollY>4),{passive:true});

/* ===================== novidades (aparece uma vez por versão) ===================== */
const NOV_VER="2026-12",NOV_KEY=KEY+".novidades";
const NOVIDADES=[["home","Resumo do mês","Logo no início: quanto sobra (ou falta), quanto entra, quanto sai e quanto falta pagar.","resumo"],
 ["send","Lançar rápido","Escreva do seu jeito, como “mercado 120 nubank” ou “João me deve 300”, e o app entende.","lancar"],
 ["bell","Pra ficar de olho","Avisos automáticos: assinaturas, conta lançada duas vezes, fatura vencendo, gasto acima do normal e mais.","alertas"],
 ["msg","Pergunte","Toque numa pergunta, como “Qual mês vai apertar?”, e veja a resposta na hora.","perguntas"],
 ["scale","Seu patrimônio","Tudo o que você tem menos o que deve, em um só lugar.","patrimonio"],
 ["plus","Botão + no meio da barra","Tudo o que dá para lançar fica nele. No computador, use a tecla N.","add"]];
const PERSONALIZA=[["pal","Tema e cores","10 temas prontos e cada cor do app","tema"],["card","Seus cartões","Cor, textura, bandeira e final","cartao"],
 ["type","Fonte e tamanho","Letra maior ou mais legível","fonte"],["layout","Ordem do Início","Mostre só o que importa","blocos"],
 ["more","Abas da barra","Escolha as 4 de baixo","abas"],["sliders","Nome no topo","Coloque o seu nome","nome"]];
const novVisto=()=>{try{if(localStorage.getItem(NOV_KEY)===NOV_VER)return true}catch(e){}return!!(S.ui&&S.ui.novidades===NOV_VER)};
let novSessao=false;
function realcar(id){const b=S.ui.blocos.find(x=>x.id===id);if(b&&!b.on){b.on=true;colSig="";salvar();render()}
 if(tab!=="inicio")ir("inicio");setTimeout(()=>{const n=document.querySelector('[data-b="'+id+'"]');if(!n)return;n.scrollIntoView({block:"center",behavior:"smooth"});n.classList.remove("realce");void n.offsetWidth;n.classList.add("realce")},240)}
function verAjuste(alvo){abrirAj();setTimeout(()=>{const d=$("daj");if(alvo==="avc")$("avc").open=true;const n=$(alvo==="fonte"?"ffont":alvo==="nome"?"fnome":"temas");if(n){n.scrollIntoView({block:"center",behavior:"smooth"});const w=n.closest(".f")||n;w.classList.remove("realce");void w.offsetWidth;w.classList.add("realce");if(alvo==="nome")setTimeout(()=>n.focus(),400)}},260)}
const NOV_ACAO={resumo:()=>realcar("resumo"),lancar:()=>{realcar("lancar");setTimeout(()=>$("qli").focus({preventScroll:true}),700)},alertas:()=>realcar("alertas"),perguntas:()=>realcar("perguntas"),patrimonio:()=>realcar("patrimonio"),
 add:()=>abrirAdd(),tema:()=>verAjuste("tema"),fonte:()=>verAjuste("fonte"),nome:()=>verAjuste("nome"),blocos:()=>organizar("blocos"),abas:()=>organizar("abas"),
 cartao:()=>{ir("cartoes");setTimeout(()=>S.cartoes.length?abrirCar(S.cartoes[0].id,"visual"):abrirCar(null,"visual"),260)},inst:()=>abrirInstalar()};
function abrirNovidades(){const l=$("novl");l.textContent="";
 NOVIDADES.forEach(([i,t,x,a])=>{const li=el("li"),b=btn("nov-b","",{na:a}),c=el("span","nov-i");c.append(ico(i));const w=el("div");w.append(el("b","",t),el("p","",x));const v=el("span","nov-v","Ver");v.append(ico("r"));b.append(c,w,v);li.append(b);l.append(li)});
 const p=$("novp");p.textContent="";PERSONALIZA.forEach(([i,t,x,a])=>{const b=btn("nov-t","",{na:a}),c=el("span","nov-i");c.append(ico(i));b.append(c,el("b","",t),el("small","",x));p.append(b)});
 $("novinst").hidden=instalado();
 $("novdepois").hidden=novVisto();$("novok").textContent=novVisto()?"Fechar":"Entendi, não ver novamente";abrirD($("dnov"));$("dnov").scrollTop=0;
 if(anim())gsap.fromTo("#novl li,#novp .nov-t,#novinst",{opacity:0,y:10},{opacity:1,y:0,duration:.4,stagger:.035,delay:.1,ease:"power3.out",clearProps:"transform,opacity"})}
function novNaoVer(){try{localStorage.setItem(NOV_KEY,NOV_VER)}catch(e){}if(S.ui&&S.ui.novidades!==NOV_VER){S.ui.novidades=NOV_VER;salvar()}fechar($("dnov"))}
$("novok").onclick=novNaoVer;
$("novdepois").onclick=$("novx").onclick=()=>{novSessao=true;fechar($("dnov"))};
$("dnov").addEventListener("click",e=>{const b=e.target.closest("[data-na]");if(!b)return;novSessao=true;const f=NOV_ACAO[b.dataset.na];$("dnov").close();if(f)f()});
$("novinstb").onclick=()=>{novSessao=true;$("dnov").close();abrirInstalar()};
$("ajnov").onclick=()=>{$("daj").close();abrirNovidades()};
function talvezNovidades(){if(novVisto()||novSessao||document.querySelector("dialog[open]"))return;novSessao=true;abrirNovidades()}

/* ===================== tela inicial (instalar como app) ===================== */
let pedidoInstalar=null;
const instalado=()=>matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches||navigator.standalone===true;
const ehIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const ehAndroid=()=>/android/i.test(navigator.userAgent);
const ehSamsung=()=>/samsungbrowser/i.test(navigator.userAgent);
addEventListener("beforeinstallprompt",e=>{e.preventDefault();pedidoInstalar=e;if($("dinst").open)mostrarPlat(platAtual);alertas()});
addEventListener("appinstalled",()=>{pedidoInstalar=null;fechar($("dinst"));toast("Pronto: o app está na sua tela inicial.",false);alertas()});
const II=(k)=>'<svg class="inl-i"><use href="#i-'+k+'"/></svg>';
const PLAT={
 ios:{fone:"ios",passos:["Abra este app no <b>Safari</b> (o navegador da bússola azul).","Toque no botão <b>Compartilhar</b> "+II("share")+" na barra de baixo.","Role a lista e toque em <b>Adicionar à Tela de Início</b> "+II("addsq")+".","Confira o nome e toque em <b>Adicionar</b>, no canto de cima."],
  nota:"No iPad, o botão Compartilhar fica no alto da tela. Se não aparecer “Adicionar à Tela de Início”, toque em “Editar Ações” no fim da lista e ative."},
 android:{fone:"android",passos:["Abra este app no <b>Chrome</b>.","Toque nos <b>três pontinhos</b> "+II("kebab")+" no canto de cima, à direita.","Toque em <b>Adicionar à tela inicial</b> ou <b>Instalar app</b>.","Toque em <b>Instalar</b> (ou Adicionar) para confirmar."],
  nota:"No navegador da Samsung: toque no menu ☰ embaixo, depois em “Adicionar página a” e “Tela inicial”."},
 pc:{fone:"pc",passos:["Abra este app no <b>Chrome</b> ou no <b>Edge</b>.","Clique no ícone de instalar "+II("install")+" no fim da barra de endereço.","Se não aparecer, abra o menu "+II("kebab")+" e procure <b>Instalar</b> (no Chrome fica em “Transmitir, salvar e compartilhar”).","Clique em <b>Instalar</b>. O app ganha um ícone na área de trabalho e no menu Iniciar."],
  nota:"No Firefox não dá para instalar: use o Chrome ou o Edge, ou salve nos favoritos."}};
let platAtual="android";
function desenharFone(k){const f=$("instfone");f.className="fone f-"+k;f.innerHTML=k==="pc"
 ?'<div class="fb"><span class="fdots"><i></i><i></i><i></i></span><span class="furl">seu-app.netlify.app</span><span class="falvo">'+II("install")+'</span><span class="fk">'+II("kebab")+'</span></div><div class="fbody"><i></i><i></i><i></i></div>'
 :k==="ios"?'<div class="ftela"><i></i><i></i><i></i></div><div class="fbar"><span>'+II("l")+'</span><span>'+II("r")+'</span><span class="falvo">'+II("share")+'</span><span>'+II("card")+'</span><span>'+II("more")+'</span></div>'
 :'<div class="fbar topo"><span class="furl">seu-app.netlify.app</span><span class="falvo">'+II("kebab")+'</span></div><div class="ftela"><i></i><i></i><i></i></div>'}
function mostrarPlat(k){platAtual=k;const P=PLAT[k];document.querySelectorAll("#instab button").forEach(b=>b.classList.toggle("on",b.dataset.p===k));
 desenharFone(k);const ol=$("instp");ol.innerHTML="";P.passos.forEach(t=>{const li=el("li");li.innerHTML="<span>"+t+"</span>";ol.append(li)});$("instn").textContent=P.nota;
 const pode=!!pedidoInstalar&&((k==="android"&&ehAndroid())||(k==="pc"&&!ehAndroid()&&!ehIOS()));$("instok").hidden=!pode;
 if(anim())gsap.fromTo("#instp li",{opacity:0,x:-6},{opacity:1,x:0,duration:.3,stagger:.06,ease:"power2.out",clearProps:"transform,opacity"})}
$("instab").addEventListener("click",e=>{const b=e.target.closest("button");if(b)mostrarPlat(b.dataset.p)});
$("instbtn").onclick=async()=>{if(!pedidoInstalar)return;pedidoInstalar.prompt();try{const r=await pedidoInstalar.userChoice;if(r&&r.outcome==="accepted")pedidoInstalar=null}catch(e){}mostrarPlat(platAtual)};
function abrirInstalar(){if($("daj").open)$("daj").close();
 $("instd").textContent=instalado()?"Você já está usando o app pela tela inicial. Use este guia para ensinar outra pessoa.":"Assim o app abre com um toque, em tela cheia, sem precisar digitar o endereço.";
 mostrarPlat(ehIOS()?"ios":ehAndroid()?"android":"pc");abrirD($("dinst"))}
$("ajinst").onclick=abrirInstalar;
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));

/* ===================== início ===================== */
migrar();aplicarUI();chipsPerg();segs();render();iniciarNuvem();
if(anim())gsap.fromTo("#blocos .bloco:not([hidden])",{opacity:0,y:10},{opacity:1,y:0,duration:.45,stagger:.05,ease:"power3.out",clearProps:"transform,opacity"});
setTimeout(talvezNovidades,900);
})();
