import assert from "node:assert/strict";
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,readFileSync} from "node:fs";
import {join,dirname,delimiter} from "node:path";
import {tmpdir} from "node:os";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";

const root=dirname(dirname(fileURLToPath(import.meta.url)));
const npm=process.env.npm_execpath;
if(!npm)throw Error("Run this using npm run smoke:install.");
const version=JSON.parse(readFileSync(join(root,"package.json"),"utf8")).version;
const temp=mkdtempSync(join(tmpdir(),"toolkit-install-"));
function run(command,args,options={}){
 const r=spawnSync(command,args,{encoding:"utf8",maxBuffer:4*1024*1024,...options});
 if(r.error)throw r.error;
 assert.equal(r.status,0,r.stderr+"\n"+r.stdout);
 return r.stdout.trim();
}
try{
 const prefix=join(temp,"prefix"),fixture=join(temp,"fixture");mkdirSync(prefix);mkdirSync(fixture);
 writeFileSync(join(fixture,"README.md"),"# Fictional install test\n");
 const candidate=JSON.parse(run(process.execPath,[npm,"pack","--json","--pack-destination",temp],{cwd:root}))[0].filename;
 const tarball=join(temp,candidate);
 run(process.execPath,[npm,"install","--global","--prefix",prefix,"--offline","--ignore-scripts","--no-audit","--no-fund",tarball],{cwd:temp});
 const windows=process.platform==="win32",env={...process.env},pathKey=Object.keys(env).find(key=>key.toLowerCase()==="path")||"PATH";
 env[pathKey]=(windows?prefix:join(prefix,"bin"))+delimiter+(env[pathKey]||"");
 function cli(args){
  return windows?run(process.env.ComSpec||"cmd.exe",["/d","/s","/c","maintainer-toolkit.cmd",...args],{cwd:fixture,env}):run(join(prefix,"bin","maintainer-toolkit"),args,{cwd:fixture,env});
 }
 assert.equal(cli(["--version"]),version);
 const audit=JSON.parse(cli(["audit",".","--format","json"]));
 assert.equal(audit.checks.find(c=>c.id==="readme").status,"present");
 assert.equal(audit.checks.find(c=>c.id==="license").status,"missing");
 const report=JSON.parse(cli(["report",".","--format","json"]));assert.equal(report.kind,"maintenance-report");
 const dash=JSON.parse(cli(["dashboard",".","--format","json"]));assert.equal(dash.summary.repositories,1);
 console.log("Installed package and CLI shim verified on "+process.platform+" using Node "+process.version+" ("+version+").");
}finally{rmSync(temp,{recursive:true,force:true});}
