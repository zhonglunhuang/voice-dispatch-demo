/* 離線示範引擎的 Node 測試 —— 與 index.html 內的邏輯保持一致。
   用法：node test_engine.js   （不需任何套件） */

/* ===== 與 index.html 相同的資料與引擎 ===== */
const DB = [
  { name:"固態行動隊員", note:"專案代號", files:[
      {fn:"隊員名單與分工.xlsx", ext:"XLSX"},
      {fn:"行動計畫書_v3.docx",  ext:"DOCX"},
      {fn:"提案簡報.pptx",       ext:"PPTX"},
      {fn:"預算與報價單.xlsx",   ext:"XLSX"} ]},
  { name:"Q3社群行銷企劃", note:"行銷專案", files:[
      {fn:"社群內容行事曆.xlsx", ext:"XLSX"},
      {fn:"KOL合作名單.xlsx",    ext:"XLSX"},
      {fn:"廣告素材包.zip",      ext:"ZIP"},
      {fn:"上季成效報告.pdf",    ext:"PDF"} ]},
  { name:"永豐建設官網改版", note:"客戶專案", files:[
      {fn:"網站架構圖.pdf",   ext:"PDF"},
      {fn:"視覺設計稿.fig",   ext:"FIG"},
      {fn:"改版報價單.pdf",   ext:"PDF"},
      {fn:"需求清單.docx",    ext:"DOCX"} ]},
  { name:"鼎泰會計師事務所", note:"客戶", files:[
      {fn:"服務合約.pdf",       ext:"PDF"},
      {fn:"需求訪談紀錄.docx",  ext:"DOCX"},
      {fn:"系統規格書.pdf",     ext:"PDF"} ]},
];
const ALIAS = {
  "固態行動隊員":["固態行動隊員","固態行動","固態","行動隊員"],
  "Q3社群行銷企劃":["Q3社群行銷企劃","Q3社群行銷","社群行銷","Q3行銷","社群"],
  "永豐建設官網改版":["永豐建設官網改版","永豐官網","永豐建設","永豐","官網改版","官網"],
  "鼎泰會計師事務所":["鼎泰會計師事務所","鼎泰會計","鼎泰","會計師事務所"],
};
const RECIPIENTS = ["小明","王經理","Amy","怡君","設計部"];
const FILLERS = ["呃","嗯","欸","齁","喔","耶","那個","就是說","就是","然後就","你看","對對對","啦"];
const FILE_KW = ["報價","簡報","合約","名單","規格","報告","設計","行事曆","計畫","架構","訪談","素材","預算","成效","KOL"];

function localCleanup(raw){
  let t=raw, removed=[];
  FILLERS.forEach(f=>{ if(t.includes(f)){ removed.push(f); t=t.split(f).join(''); }});
  t=t.replace(/[…、，。\s]+/g,m=>m.includes('，')||m.includes('。')?'，':'').replace(/^[，、…\s]+/,'').replace(/[，、…\s]+$/,'').trim();
  if(!t) t=raw;
  return {cleaned:t, removed:[...new Set(removed)]};
}
function localMatchEntity(text){
  let best=null,len=0;
  for(const [name,aliases] of Object.entries(ALIAS))
    for(const a of aliases) if(text.includes(a)&&a.length>len){best=name;len=a.length;}
  if(!best) return {entity:null};
  const conf = (best===text||best.includes(text)||len>=best.length)?'high':(len>=4?'high':len>=3?'medium':'low');
  return {entity:best, conf, alias:Object.entries(ALIAS).find(([n])=>n===best)[1].find(a=>text.includes(a))};
}
function localRecipient(text){
  let pick=null,idx=-1;
  RECIPIENTS.forEach(r=>{const i=text.lastIndexOf(r);if(i>idx){idx=i;pick=r;}});
  return pick;
}
function localPickFiles(entity,text){
  const all=DB.find(e=>e.name===entity).files.map(f=>f.fn);
  let hits=[];
  FILE_KW.forEach(k=>{ if(text.includes(k)) hits.push(...all.filter(fn=>fn.includes(k)||(k==='報告'&&fn.includes('報告'))||(k==='成效'&&fn.includes('成效')))); });
  hits=[...new Set(hits)];
  if(hits.length) return hits;
  if(/全部|都|所有|整包|通通|全|整份/.test(text)) return all;
  if(/重要|重點|挑|幾份|關鍵|主要/.test(text)) return all.slice(0,2);
  return all;
}
function localDispatch(raw){
  const {cleaned,removed}=localCleanup(raw);
  const m=localMatchEntity(cleaned);
  if(!m.entity) return {cleaned,removed,matched:false,files:[]};
  const recipient=localRecipient(cleaned);
  const files=localPickFiles(m.entity,cleaned);
  return {cleaned,removed,matched:true,entity:m.entity,confidence:m.conf,recipient,files};
}

/* ===== 測試 ===== */
let pass=0, fail=0;
function check(name, cond){ if(cond){pass++; console.log("  ✓ "+name);} else {fail++; console.log("  ✗ "+name);} }

console.log("情境 1：固態行動隊員 → 小明（挑重要的）");
let r=localDispatch("呃…你把那個 固態行動隊員 的資料，挑重要的給 小明");
check("命中固態行動隊員", r.entity==="固態行動隊員");
check("收件人是小明", r.recipient==="小明");
check("『挑重要』→ 2 份", r.files.length===2);
check("去掉了贅字", r.removed.length>0);

console.log("情境 2：永豐官網 報價單 → 王經理");
r=localDispatch("永豐官網 那個報價單，寄一份給 王經理");
check("命中永豐建設官網改版", r.entity==="永豐建設官網改版");
check("收件人是王經理", r.recipient==="王經理");
check("關鍵字『報價』挑到改版報價單", r.files.includes("改版報價單.pdf"));

console.log("情境 3：Q3 社群行銷 全部 → Amy");
r=localDispatch("就是…Q3 社群行銷 的東西，全部丟給 Amy 啦");
check("命中Q3社群行銷企劃", r.entity==="Q3社群行銷企劃");
check("收件人是Amy", r.recipient==="Amy");
check("『全部』→ 4 份全選", r.files.length===4);

console.log("情境 4：模糊代號『固態』也要認得");
r=localDispatch("固態 的東西給怡君");
check("簡稱固態也命中", r.entity==="固態行動隊員");
check("收件人是怡君", r.recipient==="怡君");

console.log("情境 5：知識庫沒有的東西要安全回退");
r=localDispatch("把火星基地的資料給小明");
check("找不到時 matched=false", r.matched===false);
check("找不到時 files 為空", r.files.length===0);

console.log("\n結果："+pass+" 通過 / "+fail+" 失敗");
process.exit(fail?1:0);
