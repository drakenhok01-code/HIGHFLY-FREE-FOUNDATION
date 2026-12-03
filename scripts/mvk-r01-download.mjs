import {chromium} from 'playwright';
import {createHash} from 'node:crypto';import {createReadStream,statSync} from 'node:fs';
const target='MedievalVillageKit_Godot_0.3.0.zip',sha='701788b32beeca87263db0ff446230b16744c32c569db342aabbb660d03bb612';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 const page=await browser.newPage({acceptDownloads:true});
 await page.goto('https://algumacoisaqq.itch.io/medieval-village-dungeon-kit/purchase',{waitUntil:'domcontentloaded',timeout:90000});
 await page.getByText('No thanks, just take me to the downloads',{exact:true}).click({timeout:60000});
 await page.waitForURL(u=>u.pathname.includes('/download'),{timeout:90000});
 const name=page.getByText(target,{exact:true}).first();
 await name.waitFor({timeout:60000});
 const row=name.locator('xpath=ancestor::*[contains(concat(" ",normalize-space(@class)," ")," upload ")][1]');
 const button=row.locator('.download_btn, a:has-text("Download"), button:has-text("Download")').first();
 const [dl]=await Promise.all([page.waitForEvent('download',{timeout:180000}),button.click({timeout:60000})]);
 await dl.saveAs(target);
 const hash=createHash('sha256');for await(const block of createReadStream(target))hash.update(block);
 const actual=hash.digest('hex');if(actual!==sha)throw Error('Official file differs from uploaded ZIP: '+actual);
 console.log('Exact source verified',target,statSync(target).size,actual);
}finally{await browser.close()}
