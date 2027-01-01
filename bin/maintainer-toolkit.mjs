#!/usr/bin/env node
import { parseArgs } from "node:util";
import { auditPaths, CHECK_IDS, cleanText, renderReport, triageSnapshot } from "../src/core.mjs";
import { scanLocal, readSnapshot } from "../src/files.mjs";
import { fetchGitHubSnapshot } from "../src/github.mjs";
import { readDependencyFiles, dependencyInventory, enrichRegistry, renderDependencyReport } from "../src/dependencies.mjs";

const HELP=[
  "Maintainer Toolkit — read-only repository checks and triage",
  "",
  "Usage:",
  "  maintainer-toolkit audit [directory] [--format text|markdown|json]",
  "                          [--require readme,license,tests] [--max-entries 20000]",
  "  maintainer-toolkit dependencies [directory] [--format text|markdown|json]",
  "                          [--registry --max-lookups 10]",
  "  maintainer-toolkit report [directory] [--snapshot snapshot.json] [--format markdown]",
  "  maintainer-toolkit triage --snapshot snapshot.json [--as-of 2026-12-29]",
  "  maintainer-toolkit triage --repo owner/name [--pages 2]",
  "                          [--stale-days 30] [--format text|markdown|json]",
  "",
  "Audit check IDs: "+CHECK_IDS.join(", "),
  "Local audit, dependency inventory and combined report modes are offline by default.",
  "Dependency --registry sends public dependency names to the npm registry; do not use on private/internal names.",
  "Live triage uses bounded GitHub API GET requests; GITHUB_TOKEN is optional.",
  "Exit status: 0 report generated; 1 required audit check missing; 2 invalid input or request failure.",
  "Reports contain observations and proposed next steps, not a compliance or popularity score."
].join("\n");
function int(value,name,min,max){
  if(typeof value!=="string"||!/^\d+$/.test(value))throw new TypeError(name+" must be a whole number.");
  const result=Number(value);
  if(!Number.isSafeInteger(result)||result<min||result>max)throw new RangeError(name+" must be in "+min+".."+max+".");
  return result;
}
async function main(argv){
  const [command,...args]=argv;
  if(!command||command==="--help"||command==="-h"){console.log(HELP);return;}
  if(command==="--version"){console.log("0.3.0");return;}
  if(!["audit","triage","dependencies","report"].includes(command))throw new TypeError("Unknown command. See --help.");
  const general={format:{type:"string",default:"text"},help:{type:"boolean",short:"h"}};
  const options=command==="audit"?{...general,require:{type:"string"},"max-entries":{type:"string",default:"20000"}}:
    command==="dependencies"?{...general,registry:{type:"boolean"},"max-lookups":{type:"string"}}:
    command==="report"?{...general,snapshot:{type:"string"},"max-entries":{type:"string",default:"20000"},"stale-days":{type:"string"},"as-of":{type:"string"}}:
    {...general,repo:{type:"string"},snapshot:{type:"string"},pages:{type:"string"},"stale-days":{type:"string",default:"30"},"as-of":{type:"string"}};
  const {values,positionals}=parseArgs({args,options,strict:true,allowPositionals:command!=="triage"});
  if(values.help){console.log(HELP);return;}
  if(!["text","markdown","json"].includes(values.format))throw new TypeError("Invalid --format. Use text, markdown, or json.");
  let report;
  if(command==="audit"){
    if(positionals.length>1)throw new TypeError("Provide at most one directory.");
    const required=values.require?values.require.split(",").map(v=>v.trim()).filter(Boolean):[];
    if(values.require!==undefined&&!required.length)throw new TypeError("--require needs at least one check ID.");
    for(const id of required)if(!CHECK_IDS.includes(id))throw new TypeError("Unknown required check: "+id+". Available: "+CHECK_IDS.join(", "));
    const scan=await scanLocal(positionals[0]||".",{maxEntries:int(values["max-entries"],"--max-entries",1,100000)});
    report=auditPaths(scan.paths,scan);
    console.log(renderReport(report,values.format).trimEnd());
    if(required.some(id=>report.checks.find(check=>check.id===id)?.status!=="present"))process.exitCode=1;
    return;
  }
  if(command==="dependencies"||command==="report"){
    if(positionals.length>1)throw new TypeError("Provide at most one directory.");
    const directory=positionals[0]||".";
    if(command==="dependencies"){
      if(values["max-lookups"]!==undefined&&!values.registry)throw new TypeError("--max-lookups requires --registry.");
      const input=await readDependencyFiles(directory);
      let inventory=dependencyInventory(input.manifest,input.lock,input.repository);
      if(values.registry)inventory=await enrichRegistry(inventory,{maxLookups:int(values["max-lookups"]??"10","--max-lookups",1,20)});
      console.log(renderDependencyReport(inventory,values.format).trimEnd());
      return;
    }
    if(!values.snapshot&&(values["as-of"]!==undefined||values["stale-days"]!==undefined))throw new TypeError("--as-of and --stale-days require --snapshot.");
    const scan=await scanLocal(directory,{maxEntries:int(values["max-entries"],"--max-entries",1,100000)});
    const audit=auditPaths(scan.paths,scan);
    const input=await readDependencyFiles(directory,{optionalManifest:true});
    const dependencies=input?dependencyInventory(input.manifest,input.lock,input.repository):null;
    const triage=values.snapshot?triageSnapshot(await readSnapshot(values.snapshot),{staleDays:int(values["stale-days"]??"30","--stale-days",1,3650),asOf:values["as-of"]}):null;
    if(values.format==="json"){
      console.log(JSON.stringify({kind:"maintenance-report",repository:audit.repository,audit,dependencies:dependencies?JSON.parse(renderDependencyReport(dependencies,"json")):null,triage},null,2));
    }else{
      const parts=[renderReport(audit,values.format).trimEnd(),
        dependencies?renderDependencyReport(dependencies,values.format).trimEnd():"Dependency inventory: not applicable (no root package.json).",
        triage?renderReport(triage,values.format).trimEnd():"Issue/PR triage: not supplied (no snapshot; no network requests)."];
      console.log(parts.join("\n\n---\n\n"));
    }
    return;
  }
  if(Boolean(values.repo)===Boolean(values.snapshot))throw new TypeError("Choose exactly one of --repo or --snapshot.");
  if(values.snapshot&&values.pages!==undefined)throw new TypeError("--pages applies to --repo only.");
  const snapshot=values.snapshot?await readSnapshot(values.snapshot):await fetchGitHubSnapshot(values.repo,{pages:int(values.pages??"2","--pages",1,5),token:process.env.GITHUB_TOKEN});
  report=triageSnapshot(snapshot,{staleDays:int(values["stale-days"],"--stale-days",1,3650),asOf:values["as-of"]});
  console.log(renderReport(report,values.format).trimEnd());
}
try{await main(process.argv.slice(2));}
catch(error){
  let message=cleanText(error?.message||"Unknown error.");
  if(process.env.GITHUB_TOKEN)message=message.replaceAll(process.env.GITHUB_TOKEN,"[redacted]");
  console.error("maintainer-toolkit: "+message);
  process.exitCode=2;
}
