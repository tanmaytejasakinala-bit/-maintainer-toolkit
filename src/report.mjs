import { auditPaths, renderReport, triageSnapshot } from "./core.mjs";
import { scanLocal, readSnapshot } from "./files.mjs";
import { readDependencyFiles, dependencyInventory, renderDependencyReport } from "./dependencies.mjs";

export async function buildMaintenanceReport(directory,{maxEntries=20000,snapshotPath,staleDays=30,asOf}={}){
  const scan=await scanLocal(directory,{maxEntries});
  const audit=auditPaths(scan.paths,scan);
  const input=await readDependencyFiles(directory,{optionalManifest:true});
  const dependencies=input?JSON.parse(renderDependencyReport(dependencyInventory(input.manifest,input.lock,input.repository),"json")):null;
  const triage=snapshotPath?triageSnapshot(await readSnapshot(snapshotPath),{staleDays,asOf}):null;
  return {kind:"maintenance-report",repository:audit.repository,audit,dependencies,triage};
}

export function renderMaintenanceReport(report,format="text"){
  if(format==="json")return JSON.stringify(report,null,2)+"\n";
  const parts=[renderReport(report.audit,format).trimEnd(),
    report.dependencies?renderDependencyReport(report.dependencies,format).trimEnd():"Dependency inventory: not applicable (no root package.json).",
    report.triage?renderReport(report.triage,format).trimEnd():"Issue/PR triage: not supplied (no snapshot; no network requests)."];
  return parts.join("\n\n---\n\n")+"\n";
}
