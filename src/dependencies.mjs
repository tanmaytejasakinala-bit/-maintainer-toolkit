import { lstat, readFile, realpath } from "node:fs/promises";
import { join, resolve, basename } from "node:path";
import { cleanText } from "./core.mjs";

const GROUPS=["dependencies","devDependencies","optionalDependencies","peerDependencies"];
const NAME=/^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;
const STABLE=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const VERSION=/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const MAX_MANIFEST=2*1024*1024, MAX_LOCK=16*1024*1024, MAX_REGISTRY=1024*1024;
const MAX_DIRECT=1000;
const isObject=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
const own=(object,key)=>isObject(object)&&Object.hasOwn(object,key)?object[key]:undefined;

// Intentionally classify only recognizable registry-like requests; aliases, git,
// files, workspaces and URLs are not queried and their raw specifications are hidden.
function registryLike(spec){
  if(typeof spec!=="string"||spec.length>128||!spec.trim())return false;
  return /^[0-9v^~<>=*xX|.\s-]+$/.test(spec)
    || /^[~^]?v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(spec)
    || /^[a-zA-Z][a-zA-Z0-9._-]{0,63}$/.test(spec);
}
const safeVersion=value=>typeof value==="string"&&value.length<=128&&VERSION.test(value)?value:null;

export function compareStable(locked,latest){
  const a=typeof locked==="string"&&locked.match(STABLE),b=typeof latest==="string"&&latest.match(STABLE);
  if(!a||!b)return "unknown";
  for(let i=1;i<=3;i++){
    const lhs=BigInt(a[i]),rhs=BigInt(b[i]);
    if(lhs>rhs)return "locked-ahead-of-latest";
    if(lhs<rhs)return ["major","minor","patch"][i-1]+"-update-available";
  }
  return "matches-latest";
}

async function readJsonFile(file,max,{optional=false}={}){
  let info;
  try{info=await lstat(file);}catch(error){if(optional&&error.code==="ENOENT")return null;throw error;}
  if(!info.isFile())throw new Error(basename(file)+" must be a regular file, not a symbolic link or directory.");
  if(info.size>max)throw new RangeError(basename(file)+" exceeds the supported file-size limit.");
  const raw=await readFile(file);
  if(raw.length>max)throw new RangeError(basename(file)+" exceeds the supported file-size limit.");
  let value;
  try{value=JSON.parse(raw.toString("utf8"));}catch{throw new TypeError(basename(file)+" is not valid JSON.");}
  if(!isObject(value))throw new TypeError(basename(file)+" must contain an object.");
  return value;
}

export async function readDependencyFiles(directory,{optionalManifest=false}={}){
  const root=resolve(directory);
  if(!(await lstat(root)).isDirectory())throw new TypeError("Dependency scan path must be a directory, not a symbolic link or file.");
  const original=await realpath(root);
  const manifest=await readJsonFile(join(original,"package.json"),MAX_MANIFEST,{optional:optionalManifest});
  if(manifest===null)return null;
  const lock=await readJsonFile(join(original,"package-lock.json"),MAX_LOCK,{optional:true});
  return {manifest,lock,repository:basename(root)||"local project"};
}

export function dependencyInventory(manifest,lock=null,repository="local project"){
  if(!isObject(manifest))throw new TypeError("Manifest must be an object.");
  const supported=isObject(lock)&&[2,3].includes(lock.lockfileVersion)&&isObject(lock.packages)&&isObject(own(lock.packages,""));
  const lockStatus=lock===null?"missing":supported?"supported":"unsupported";
  const items=[];
  for(const group of GROUPS){
    const values=own(manifest,group);
    if(values===undefined)continue;
    if(!isObject(values))throw new TypeError(group+" must be an object.");
    for(const [name,spec] of Object.entries(values).sort(([a],[b])=>a<b?-1:a>b?1:0)){
      if(items.length>=MAX_DIRECT)throw new RangeError("Direct dependency entry limit is "+MAX_DIRECT+".");
      if(typeof spec!=="string"||!spec.trim())throw new TypeError("Every direct dependency specification must be a nonblank string.");
      const queryable=name.length<=214&&NAME.test(name)&&registryLike(spec);
      const entry=supported?own(lock.packages,"node_modules/"+name):undefined;
      const rootDeclaration=supported?own(own(own(lock.packages,""),group),name):undefined;
      let resolution="unknown";
      let lockedVersion=null;
      if(supported){
        if(rootDeclaration!==spec)resolution="manifest-lock-mismatch";
        else if(!isObject(entry))resolution="not-observed-in-lock";
        else if(entry.link===true)resolution="linked";
        else if(!queryable)resolution="non-registry-spec";
        else if(!safeVersion(entry.version))resolution="unrecognized-locked-version";
        else{resolution="locked";lockedVersion=entry.version;}
      }
      const signals=[];
      if(!queryable)signals.push("non-registry-or-unsupported-spec");
      if(resolution!=="locked"&&resolution!=="non-registry-spec")signals.push(resolution==="unknown"?"lock-evidence-unavailable":resolution);
      items.push({name:cleanText(name).slice(0,214),group,specification:queryable?cleanText(spec):null,registryLike:queryable,resolution,lockedVersion,
        registryStatus:"not-requested",latestVersion:null,latestDeprecated:null,comparison:"unknown",signals});
    }
  }
  return {kind:"dependencies",repository:cleanText(repository),lockStatus,registryMode:false,items,
    limitations:[
      "Only direct dependency declarations and root npm package-lock.json v2/v3 are examined; npm workspaces, other lockfiles, and transitive graphs are not resolved.",
      "A locked version is not proof of what is currently installed. Peer and optional dependency evidence can be incomplete.",
      "Registry latest is advisory, not necessarily the latest version compatible with the declared range. No vulnerability, license, exploitability, or package safety assessment is performed.",
      "Non-registry or unsupported package specifications are not displayed or queried. Omitted or unavailable metadata is not proof of health."
    ]};
}

async function registryJson(response){
  const declared=Number(response.headers.get("content-length"));
  if(declared>MAX_REGISTRY){await response.body?.cancel();throw Error("response-too-large");}
  if(!response.body)throw Error("missing-body");
  const reader=response.body.getReader(),parts=[];let size=0;
  try{
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;
      if(size>MAX_REGISTRY){await reader.cancel();throw Error("response-too-large");}
      parts.push(value);}
  }finally{reader.releaseLock();}
  const bytes=new Uint8Array(size);let offset=0;
  for(const part of parts){bytes.set(part,offset);offset+=part.byteLength;}
  return JSON.parse(new TextDecoder().decode(bytes));
}

export async function enrichRegistry(report,{maxLookups=10,fetchImpl=globalThis.fetch}={}){
  if(!Number.isSafeInteger(maxLookups)||maxLookups<1||maxLookups>20)throw new RangeError("maxLookups must be an integer from 1 through 20.");
  const names=[...new Set(report.items.filter(x=>x.registryLike).map(x=>x.name))].sort();
  const cache=new Map();let limited=false,attempted=0;
  for(const name of names.slice(0,maxLookups)){
    if(limited){cache.set(name,{registryStatus:"rate-limited"});continue;}
    if(!NAME.test(name)||name.length>214){cache.set(name,{registryStatus:"unsupported"});continue;}
    try{
      attempted++;
      const response=await fetchImpl("https://registry.npmjs.org/"+encodeURIComponent(name)+"/latest",{
        method:"GET",headers:{Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(5000)
      });
      if(!response.ok){
        await response.body?.cancel();
        if(response.status===429)limited=true;
        cache.set(name,{registryStatus:response.status===404?"not-found":response.status===429?"rate-limited":response.status===401||response.status===403?"not-accessible":"request-failed"});
        continue;
      }
      const data=await registryJson(response),version=safeVersion(data?.version);
      if(data?.name!==name||!version){cache.set(name,{registryStatus:"invalid-response"});continue;}
      cache.set(name,{registryStatus:"checked",latestVersion:version,latestDeprecated:typeof data.deprecated==="string"?Boolean(data.deprecated.trim()):false});
    }catch{cache.set(name,{registryStatus:"request-failed"});}
  }
  const items=report.items.map(item=>{
    const metadata=item.registryLike?cache.get(item.name)||{registryStatus:"lookup-limit"}:{registryStatus:"not-applicable"};
    const comparison=metadata.registryStatus==="checked"&&item.resolution==="locked"?compareStable(item.lockedVersion,metadata.latestVersion):"unknown";
    const signals=[...item.signals];
    if(comparison.endsWith("-update-available"))signals.push(comparison);
    if(metadata.latestDeprecated===true)signals.push("latest-version-deprecated");
    return {...item,...metadata,comparison,signals};
  });
  return {...report,registryMode:true,items,registryLookups:{eligibleNames:names.length,lookupLimit:maxLookups,attemptedRequests:attempted,successfulNames:[...cache.values()].filter(x=>x.registryStatus==="checked").length}};
}

export function renderDependencyReport(report,format="text"){
  const counts={declarations:report.items.length,uniquePackages:new Set(report.items.map(x=>x.name)).size,
    withLockedVersion:report.items.filter(x=>x.resolution==="locked").length,
    updateAvailable:report.registryMode?report.items.filter(x=>x.comparison.endsWith("-update-available")).length:null,
    registryUnavailable:report.registryMode?report.items.filter(x=>x.registryLike&&x.registryStatus!=="checked").length:null};
  if(format==="json")return JSON.stringify({...report,counts},null,2)+"\n";
  if(!["text","markdown"].includes(format))throw new TypeError("Invalid format.");
  const esc=value=>format==="markdown"?cleanText(value).replace(/([\\\x60*_{}\[\]()#+.!|>])/g,"\\$1").replace(/</g,"&lt;").replace(/@/g,"@\u200b"):cleanText(value);
  const lines=[(format==="markdown"?"# ":"")+esc(report.repository)+" — dependency inventory","",
    "Lockfile: "+report.lockStatus+" | Registry lookups: "+(report.registryMode?"enabled":"disabled (offline)"),
    "Direct declarations: "+counts.declarations+" | Locked versions observed: "+counts.withLockedVersion+" | Latest updates observed: "+(counts.updateAvailable??"not checked"),""];
  for(const item of report.items){
    lines.push("- "+esc(item.name)+" ["+item.group+"]: "+(item.lockedVersion||"locked version unknown")+
      (item.latestVersion?"; latest "+item.latestVersion:"")+"; "+item.resolution+
      (report.registryMode?"; registry "+item.registryStatus:"")+
      (item.comparison!=="unknown"?"; "+item.comparison:"")+
      (item.latestDeprecated===true?"; latest-version-deprecated":""));
  }
  if(!report.items.length)lines.push("No direct dependency declarations found.");
  lines.push("",format==="markdown"?"## Limitations":"Limitations",...report.limitations.map(x=>"- "+x));
  return lines.join("\n")+"\n";
}
