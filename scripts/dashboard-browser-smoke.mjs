import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium }=await import(pathToFileURL(join(process.env.PLAYWRIGHT_TOOL_DIR,"node_modules/playwright/index.mjs")).href);
const source=pathToFileURL(process.env.DASHBOARD_HTML).href,output=process.env.DASHBOARD_SCREENSHOTS;
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true});
try{
  for(const [label,width,height] of [["desktop",1440,1000],["mobile",390,844]]){
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
    const external=[],errors=[];
    page.on("pageerror",error=>errors.push(String(error)));
    await page.route(/^https?:\/\//,route=>{external.push(route.request().url());return route.abort();});
    await page.goto(source);
    await page.getByRole("heading",{name:"Maintenance dashboard",exact:true}).waitFor({state:"visible"});
    assert.equal(await page.locator("tbody tr").count(),2);
    assert.equal(await page.locator(".repo-card").count(),2);
    assert.equal(await page.locator("script").count(),0);
    const dimensions=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,matrix:document.querySelector(".matrix").scrollWidth,container:document.querySelector(".matrix").clientWidth}));
    assert.equal(dimensions.document,dimensions.viewport,"Horizontal document overflow at "+label);
    if(label==="mobile")assert.ok(dimensions.matrix>dimensions.container,"Wide matrix should scroll within its container");
    assert.deepEqual(external,[],"Unexpected outbound browser requests");
    assert.deepEqual(errors,[],"Unexpected browser errors");
    await page.screenshot({path:join(output,label+".png"),fullPage:true});
    console.log(label+": "+JSON.stringify(dimensions)+"; 2 rows, 2 repository cards, no scripts or outbound requests");
    await page.close();
  }
}finally{await browser.close();}
