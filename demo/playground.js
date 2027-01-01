const files = [
 ["readme","README.md",true],
 ["license","LICENSE",true],
 ["contributing","CONTRIBUTING.md",false],
 ["security","SECURITY.md",false],
 ["ci",".github/workflows/ci.yml",true],
 ["tests","tests/example.test.mjs",true],
 ["issue-template",".github/ISSUE_TEMPLATE/bug_report.md",false],
 ["pr-template",".github/pull_request_template.md",false],
 ["changelog","CHANGELOG.md",false]
];
const byId=id=>document.getElementById(id);
const controls=new Map();
for(const [id,path,initial] of files){
 const label=document.createElement("label");label.className="file";
 const input=document.createElement("input");input.type="checkbox";input.checked=initial;input.dataset.check=id;
 const code=document.createElement("code");code.textContent=path;
 label.append(input,code);byId("files").append(label);controls.set(id,input);
 input.addEventListener("change",render);
}
const partial=byId("partial");partial.addEventListener("change",render);
function render(){
 const selected=files.filter(([id])=>controls.get(id).checked).map(([,path])=>path);
 const result=auditPaths(selected,{repository:"fictional example",truncated:partial.checked});
 for(const [element,status] of [["present","present"],["missing","missing"],["unknown","not-observed"]]){
  byId(element).textContent=String(result.checks.filter(check=>check.status===status).length);
 }
 const labels={"present":"Present","missing":"Missing","not-observed":"Not observed"};
 const rows=result.checks.map(check=>{
  const li=document.createElement("li");const title=document.createElement("span");title.textContent=check.title;
  const badge=document.createElement("span");badge.className="chip "+check.status;badge.textContent=labels[check.status];li.append(title,badge);return li;
 });
 byId("checks").replaceChildren(...rows);
}
byId("reset").addEventListener("click",()=>{for(const [id,,initial] of files)controls.get(id).checked=initial;partial.checked=false;render();});
render();
