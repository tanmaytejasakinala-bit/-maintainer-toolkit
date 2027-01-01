import assert from "node:assert/strict";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
const {chromium}=await import(pathToFileURL(join(process.env.PLAYWRIGHT_TOOL_DIR,"node_modules/playwright/index.mjs")).href);
const source=pathToFileURL(process.env.PLAYGROUND_HTML).href,output=process.env.DASHBOARD_SCREENSHOTS;
const browser=await chromium.launch({headless:true});
try{
 for(const [label,width,height] of [["desktop",1440,1000],["mobile",390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const external=[],errors=[];
  page.on("pageerror",e=>errors.push(String(e)));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await page.route(/^https?:\/\//,route=>{external.push(route.request().url());return route.abort();});
  await page.goto(source);
  await page.waitForFunction(()=>document.querySelectorAll("#checks li").length===9);
  const counts=async()=>Promise.all(["#present","#missing","#unknown"].map(s=>page.locator(s).textContent()));
  assert.deepEqual(await counts(),["4","5","0"]);
  await page.getByRole("checkbox",{name:"LICENSE",exact:true}).uncheck();
  assert.deepEqual(await counts(),["3","6","0"]);
  await page.getByRole("checkbox",{name:"Simulate an incomplete scan"}).check();
  assert.deepEqual(await counts(),["3","0","6"]);
  await page.getByRole("button",{name:"Reset example"}).click();
  assert.deepEqual(await counts(),["4","5","0"]);
  const dimensions=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth}));
  assert.equal(dimensions.document,dimensions.viewport);
  assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
  await page.screenshot({path:join(output,"playground-"+label+".png"),fullPage:true});
  console.log(label+": nine checks, file toggle, incomplete scan, reset and no outbound requests verified");
  await page.close();
 }
}finally{await browser.close();}
