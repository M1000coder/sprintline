
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert";
import vm from "node:vm";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
let checks = 0; const ok = (c, m) => { assert.ok(c, m); checks++; };
// assets: exist, valid PNG, expected dimensions
function pngSize(rel) {
  const b = readFileSync(new URL(rel, import.meta.url));
  assert.deepEqual([...b.subarray(0, 8)], [137,80,78,71,13,10,26,10], rel + " not PNG");
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}
for (const f of ["../README.md","../LICENSE","../docs/PARITY_AND_LIMITS.md","../manifest.webmanifest","../sw.js","../assets/logo.svg","../assets/logo.png","../assets/hero.png","../assets/hero-art.png","../assets/social-preview.png"])
  ok(existsSync(new URL(f, import.meta.url)), "missing " + f);
assert.deepEqual(pngSize("../assets/hero.png","../assets/hero-art.png"), [1600,900]); checks++;
assert.deepEqual(pngSize("../assets/social-preview.png"), [1280,640]); checks++;
assert.deepEqual(pngSize("../assets/logo.png"), [512,512]); checks++;
ok(readme.includes("assets/hero.png"), "README must show hero image");
ok(html.includes("assets/hero-art.png") && html.includes("assets/social-preview.png"), "app must reference hero art + social preview");
ok(/Content-Security-Policy/.test(html) && html.includes("connect-src 'none'"), "strict CSP required");
ok(!/https?:\/\/(?!www\.w3\.org)/.test(html.replace(/https?:\/\/[^\s"']*example[^\s"']*/g,"")), "no external network references");
// personal-data / credential scan of shipped text files
const shipped = html + readme + readFileSync(new URL("../docs/PARITY_AND_LIMITS.md", import.meta.url), "utf8");
for (const pat of [new RegExp('os'+'car','i'), new RegExp('M1000'+'coder','i'), new RegExp('api[_-]?'+'key\\s*[:=]','i'), new RegExp('pass'+'w','i'), new RegExp('BEGIN [A-Z ]*'+'PRIVATE'), new RegExp('gh'+'p_[A-Za-z0-9]'), /sk-[A-Za-z0-9]{16}/])
  ok(!pat.test(shipped), "scan hit: " + pat);
// load the real app script in a DOM stub and exercise its logic
function loadApp(expose) {
  const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
  const els = new Map(), store = new Map();
  const makeEl = () => ({ value:"", innerHTML:"", textContent:"", checked:false, style:{}, dataset:{}, open:false,
    classList:{add(){},remove(){},toggle(){},contains:()=>false}, addEventListener(){},
    querySelectorAll:()=>[], querySelector:()=>null, closest:()=>null, focus(){}, select(){},
    close(){}, showModal(){}, click(){}, setSelectionRange(){}, setRangeText(){}, scrollIntoView(){} });
  const ctx = { console, performance, URL, Blob, setTimeout, clearTimeout,
    confirm:()=>true, alert:()=>{}, prompt:()=>"x",
    navigator:{ clipboard:{ writeText:async()=>{} } },
    localStorage:{ getItem:k=>store.get(k)??null, setItem:(k,v)=>store.set(k,String(v)), removeItem:k=>store.delete(k) },
    document:{ querySelector:s=>{ if(!els.has(s)) els.set(s,makeEl()); return els.get(s); },
      querySelectorAll:()=>[], addEventListener(){}, activeElement:{tagName:"BODY"}, createElement:()=>makeEl() } };
  ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
  vm.runInContext(script + "\n;globalThis.__api={" + expose + "};", ctx);
  return ctx.__api;
}

const api = loadApp("normalizeState,csvCell,triageList,isBlocked,riskScore,wouldCreateCycle,criticalPath,duplicateCandidates,burndownSeries,parseCSV,csvToIssues,state:()=>state");
ok(api.state().issues.length >= 8, "seed issues load");
ok(api.triageList().length >= 1, "triage queue finds urgent/overdue/blocked work");
ok(api.csvCell("=SUM(A1:A9)").startsWith("\"'="), "CSV formula injection neutralised");
ok(api.csvCell('a"b') === '"a""b"', "CSV quoting");
const bad = api.normalizeState({ projects:[{id:"x",name:"P",color:"red;evil"}],
  issues:[{id:"i1",title:"T",status:"Hacked",priority:"P0",project:"nope",estimate:9999,blockedBy:"i1",
           checklist:[{text:"a",done:1}],labels:"not-array"}] });
ok(bad.projects[0].color === "#7c6cff", "hostile colour replaced");
ok(bad.issues[0].status === "Todo" && bad.issues[0].priority === "Medium", "enums whitelisted");
ok(bad.issues[0].estimate === 100 && bad.issues[0].blockedBy === "", "estimate clamped, self-block dropped");
ok(bad.issues[0].checklist[0].done === true, "checklist normalised");
assert.throws(() => api.normalizeState({nope:1})); checks++;
for (const s of ["Triage queue","Command palette","Saved views","WIP","Cycle forecast","btnArchiveDone","showArchived","iChecklist","iBlockedBy"])
  ok(html.includes(s), "missing feature marker: " + s);

// --- v2 engines ---
const st = api.state();
const urgent = st.issues.find(i => i.priority === "Urgent");
const calm = st.issues.find(i => i.priority === "Low");
ok(api.riskScore(urgent).score > api.riskScore(calm).score, "risk score ranks urgent above low");
ok(api.riskScore(urgent).reasons.length >= 1, "risk score explains itself");
ok(api.riskScore({...urgent, status:"Done"}).score === 0, "done issues carry no risk");
const tri = api.triageList();
ok(tri.every((x,i) => i===0 || api.riskScore(tri[i-1]).score >= api.riskScore(x).score), "triage sorted by risk");
const blocked = st.issues.find(i => i.blockedBy);
ok(blocked && api.wouldCreateCycle(blocked.blockedBy, blocked.id), "dependency cycle detected");
ok(!api.wouldCreateCycle(blocked.id, ""), "no blocker, no cycle");
ok(api.isBlocked({...blocked, blockedBy:"ghost"}) === false, "dangling blocker is not blocked (regression)");
const cycState = api.normalizeState({projects:[{id:"p",name:"P"}],
  issues:[{id:"a",title:"A",blockedBy:"b"},{id:"b",title:"B",blockedBy:"a"}]});
ok(cycState.issues.some(i => i.blockedBy === ""), "imported dependency cycle broken");
const cp = api.criticalPath();
ok(cp.chain.length >= 2 && cp.points >= 8, "critical path sums the dependency chain");
st.issues.push({id:"dup1",title:"Fix session refresh race again",status:"Todo",priority:"Low",project:st.projects[0].id,assignee:"",labels:[],estimate:1,due:"",cycle:"Current",created:Date.now(),updated:Date.now(),comments:[],checklist:[],blockedBy:"",archived:false,history:[]});
ok(api.duplicateCandidates().length >= 1, "near-duplicate titles detected");
st.issues.pop();
const bd = api.burndownSeries();
ok(bd.length >= 10 && bd[0].remaining >= bd.at(-1).remaining && bd.at(-1).ideal === 0, "burndown series with ideal pace");
const csvIssues = api.csvToIssues('title,status,priority,project,assignee,labels,estimate,due\n"Fix, please",Todo,High,Aurora Platform,Alex,bug;api,3,2026-02-01\nSecond,Done,Low,New Proj,,x,2,');
ok(csvIssues.length === 2 && csvIssues[0].title === "Fix, please" && csvIssues[0].labels.length === 2, "CSV import parses quoted fields + labels");
assert.throws(() => api.csvToIssues("a,b\n1,2"), /title/); checks++;
ok(JSON.stringify(api.parseCSV('a,b\n"x\ny",2')) === '[["a","b"],["x\\ny","2"]]', "CSV parser handles embedded newline");
for (const s of ["Risk radar","Critical path","burndown","btnImportCsv","btnNav","manifest.webmanifest","serviceWorker"])
  ok(html.includes(s), "missing v2 marker: " + s);
const manifest = JSON.parse(readFileSync(new URL("../manifest.webmanifest", import.meta.url), "utf8"));
ok(manifest.display === "standalone" && manifest.icons.length >= 1, "PWA manifest valid");
ok(readFileSync(new URL("../sw.js", import.meta.url), "utf8").includes("caches.open"), "service worker caches shell");
console.log("Sprintline: " + checks + " checks passed (" + html.length + " bytes)");
