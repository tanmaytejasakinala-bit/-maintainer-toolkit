import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, mkdir, writeFile, readFile, symlink, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { compareStable, dependencyInventory, readDependencyFiles, enrichRegistry, renderDependencyReport } from "../src/dependencies.mjs";

const fixture=(manifest,entries,version=3)=>({lockfileVersion:version,packages:{"":manifest,...entries}});
const byName=(report,name)=>report.items.find(x=>x.name===name);
const response=(name,version,extra={})=>new Response(JSON.stringify({name,version,...extra}),{headers:{"Content-Type":"application/json"}});
const cli=fileURLToPath(new URL("../bin/maintainer-toolkit.mjs",import.meta.url));
const temp=async run=>{const dir=await mkdtemp(join(tmpdir(),"toolkit-deps-"));try{await run(dir);}finally{await rm(dir,{recursive:true,force:true});}};

test("offline inventory distinguishes lock evidence, source specifications and stale declarations",()=>{
  const manifest={dependencies:{alpha:"^1.2.0",beta:"2.0.0",local:"file:../local",alias:"npm:other@1.0.0"},devDependencies:{testlib:"^3.0.0"},peerDependencies:{peer:"^1.0.0"}};
  const root={...manifest,dependencies:{...manifest.dependencies,beta:"1.0.0"}};
  const lock=fixture(root,{"node_modules/alpha":{version:"1.2.3"},"node_modules/beta":{version:"1.0.0"},"node_modules/local":{link:true},"node_modules/alias":{version:"1.0.0"},"node_modules/testlib":{version:"3.1.0"}});
  const r=dependencyInventory(manifest,lock);
  assert.equal(r.lockStatus,"supported");
  assert.equal(byName(r,"alpha").lockedVersion,"1.2.3");
  assert.equal(byName(r,"beta").resolution,"manifest-lock-mismatch");
  assert.equal(byName(r,"beta").lockedVersion,null);
  assert.equal(byName(r,"local").resolution,"linked");
  assert.equal(byName(r,"alias").specification,null);
  assert.equal(byName(r,"peer").resolution,"not-observed-in-lock");
  assert.equal(byName(r,"testlib").group,"devDependencies");
  assert.ok(r.items.every(x=>x.registryStatus==="not-requested"));
});
test("missing, old and malformed lockfiles do not invent locked or current versions",()=>{
  const m={dependencies:{alpha:"^1.0.0"}};
  for(const lock of [null,{lockfileVersion:1,dependencies:{alpha:{version:"1.0.0"}}},{lockfileVersion:3,packages:{}}]){
    const r=dependencyInventory(m,lock);assert.equal(r.items[0].lockedVersion,null);assert.equal(r.items[0].comparison,"unknown");
  }
  assert.equal(dependencyInventory({},null).items.length,0);
  assert.throws(()=>dependencyInventory({dependencies:[]} ),/must be an object/);
  assert.throws(()=>dependencyInventory({dependencies:{alpha:null}}),/nonblank string/);
});
test("stable version comparisons are numeric and never infer prerelease ordering",()=>{
  assert.equal(compareStable("1.9.9","1.10.0"),"minor-update-available");
  assert.equal(compareStable("1.2.3","2.0.0"),"major-update-available");
  assert.equal(compareStable("1.2.3","1.2.4"),"patch-update-available");
  assert.equal(compareStable("2.0.0","1.99.0"),"locked-ahead-of-latest");
  assert.equal(compareStable("1.2.3","1.2.3"),"matches-latest");
  assert.equal(compareStable("1.2.3-beta.1","1.2.3"),"unknown");
  assert.equal(compareStable("1.2.3+build","1.2.4"),"unknown");
});
test("registry mode queries only deduplicated eligible names over fixed-host GETs",async()=>{
  const m={dependencies:{"@scope/alpha":"^1.0.0",beta:"1.0.0",local:"git+https://secret.example/a",alias:"npm:other@1",bad:"workspace:*"},devDependencies:{"@scope/alpha":"^1.0.0"}};
  const lock=fixture(m,{"node_modules/@scope/alpha":{version:"1.0.0"},"node_modules/beta":{version:"1.0.0"}});
  const calls=[];
  const r=await enrichRegistry(dependencyInventory(m,lock),{maxLookups:2,fetchImpl:async(url,init)=>{
    calls.push(url);assert.equal(init.method,"GET");assert.equal(init.redirect,"error");assert.equal(init.headers.Authorization,undefined);
    const name=decodeURIComponent(new URL(url).pathname.slice(1,-7));return response(name,name==="beta"?"1.0.1":"2.0.0",{deprecated:name==="beta"?"synthetic":""});
  }});
  assert.deepEqual(calls,["https://registry.npmjs.org/%40scope%2Falpha/latest","https://registry.npmjs.org/beta/latest"]);
  assert.equal(r.registryLookups.attemptedRequests,2);
  assert.equal(byName(r,"@scope/alpha").comparison,"major-update-available");
  assert.equal(byName(r,"beta").latestDeprecated,true);
  assert.equal(byName(r,"alias").registryStatus,"not-applicable");
  assert.equal(byName(r,"local").specification,null);
  assert.ok(!renderDependencyReport(r,"json").includes("secret.example"));
});
test("registry limits and failures stay distinct from successful evidence",async()=>{
  const m={dependencies:{alpha:"1.0.0",beta:"1.0.0",gamma:"1.0.0"}};
  let calls=0;
  const r=await enrichRegistry(dependencyInventory(m),{maxLookups:2,fetchImpl:async()=>{calls++;return new Response("private response",{status:429})}});
  assert.equal(calls,1);
  assert.equal(byName(r,"alpha").registryStatus,"rate-limited");
  assert.equal(byName(r,"beta").registryStatus,"rate-limited");
  assert.equal(byName(r,"gamma").registryStatus,"lookup-limit");
  assert.ok(r.items.every(i=>i.comparison==="unknown"));
  const bad=await enrichRegistry(dependencyInventory({dependencies:{alpha:"1"}}),{fetchImpl:async()=>response("wrong","1.0.0")});
  assert.equal(bad.items[0].registryStatus,"invalid-response");
  const missing=await enrichRegistry(dependencyInventory({dependencies:{alpha:"1"}}),{fetchImpl:async()=>new Response(null,{status:404})});
  assert.equal(missing.items[0].registryStatus,"not-found");
});
test("file reading rejects symbolic links and invalid JSON, supports no manifest for report",async()=>{
  await temp(async dir=>{
    assert.equal(await readDependencyFiles(dir,{optionalManifest:true}),null);
    await writeFile(join(dir,"package.json"),"{");
    await assert.rejects(readDependencyFiles(dir),/not valid JSON/);
    await writeFile(join(dir,"package.json"),JSON.stringify({dependencies:{alpha:"1.0.0"}}));
    assert.equal((await readDependencyFiles(dir)).lock,null);
    await writeFile(join(dir,"elsewhere.json"),"{}");
    await symlink(join(dir,"elsewhere.json"),join(dir,"package-lock.json"));
    await assert.rejects(readDependencyFiles(dir),/regular file/);
  });
});
test("dependency CLI and combined report work offline without writing project files",async()=>{
  await temp(async dir=>{
    const manifest={dependencies:{alpha:"1.0.0"}};
    const text=JSON.stringify(manifest);
    await writeFile(join(dir,"package.json"),text);
    await writeFile(join(dir,"README.md"),"# fixture");
    await writeFile(join(dir,"package-lock.json"),JSON.stringify(fixture(manifest,{"node_modules/alpha":{version:"1.0.0"}})));
    const snapshot=join(dir,"snapshot.json");
    await writeFile(snapshot,JSON.stringify({repository:"fixture",asOf:"2026-12-29",issues:[],pullRequests:[]}));
    let run=spawnSync(process.execPath,[cli,"dependencies",dir,"--format","json"],{encoding:"utf8"});
    assert.equal(run.status,0,run.stderr);
    let report=JSON.parse(run.stdout);assert.equal(report.counts.withLockedVersion,1);assert.equal(report.registryMode,false);assert.equal(report.counts.updateAvailable,null);
    run=spawnSync(process.execPath,[cli,"report",dir,"--snapshot",snapshot,"--format","json"],{encoding:"utf8"});
    assert.equal(run.status,0,run.stderr);
    report=JSON.parse(run.stdout);assert.equal(report.kind,"maintenance-report");assert.equal(report.audit.kind,"audit");assert.equal(report.dependencies.counts.declarations,1);assert.equal(report.triage.kind,"triage");
    assert.equal(await readFile(join(dir,"package.json"),"utf8"),text);
    assert.equal(spawnSync(process.execPath,[cli,"dependencies",dir,"--max-lookups","2"]).status,2);
    assert.equal(spawnSync(process.execPath,[cli,"report",dir,"--as-of","2026-12-29"]).status,2);
  });
});
test("combined report explicitly marks non-Node projects and absent issue snapshots",async()=>{
  await temp(async dir=>{
    const run=spawnSync(process.execPath,[cli,"report",dir,"--format","json"],{encoding:"utf8"});
    assert.equal(run.status,0,run.stderr);
    const r=JSON.parse(run.stdout);assert.equal(r.dependencies,null);assert.equal(r.triage,null);
  });
});
