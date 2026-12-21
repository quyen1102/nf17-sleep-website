const {chromium} = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert = require('node:assert/strict');
const {join} = require('node:path');
const {mkdirSync} = require('node:fs');
const url=process.env.SITE_URL || 'http://127.0.0.1:3217';
const capture=process.env.WEB_QA_SHOTS;
if(capture) mkdirSync(capture,{recursive:true});
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || undefined});
  try {
    for(const width of [390,1440]){
      const page = await browser.newPage({viewport:{width,height: width===390?844:1000}, reducedMotion:'reduce',deviceScaleFactor:1});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('response',r=>{if(r.status()>=400)errors.push(r.url()+': '+r.status());});
      for(const locale of ['vi','en']){
        await page.goto(url+(locale==='vi'?'/index.html':'/en/index.html'),{waitUntil:'networkidle'});
        await page.evaluate(()=>document.fonts.ready);
        assert.equal(await page.evaluate(()=>document.fonts.check('16px Newsreader')),true);
        await page.locator('#screens').scrollIntoViewIfNeeded();
        await page.locator('.strip img').evaluateAll(all=>all.forEach(i=>{i.loading='eager';}));
        const strip=await page.locator('.strip').evaluate(s=>{s.scrollLeft=1e5;const v=[s.scrollLeft,s.querySelectorAll('img').length];s.scrollLeft=0;return v;});
        assert.ok(strip[0]>0,'strip does not scroll');
        assert.equal(strip[1],6);
        await page.locator('#faq').scrollIntoViewIfNeeded();
        await page.evaluate(()=>Promise.all(Array.from(document.images, im=>im.decode())));
        await page.evaluate(()=>window.scrollTo(0,0));
        const dims = await page.evaluate(()=>[document.documentElement.clientWidth, document.documentElement.scrollWidth, ...Array.from(document.images, i=>i.naturalWidth)]);
        assert.equal(dims[0], dims[1], 'horizontal scroll');
        assert.ok(dims.slice(2).every(n=>n>0), 'images missing');
        assert.equal(await page.locator('html').getAttribute('lang'),locale);
        await page.locator('.hero a.cta').click();
        assert.equal(new URL(page.url()).hash,'#night');
        await page.locator('#faq summary').first().click();
        assert.equal(await page.locator('#faq details[open]').count(),1);
        await page.locator('#faq summary').first().click();
        assert.equal(await page.locator('#faq details[open]').count(),0);
        const film = page.locator('[data-film]');
        const available = await page.evaluate(()=>!!window.SLEEP_MEDIA.film);
        assert.equal(await film.isVisible(),available);
        if(available) {
          await film.click();
          assert.equal(await page.locator('dialog').evaluate(d=>d.open),true);
          await page.locator('dialog button').click();
          assert.equal(await page.locator('dialog').evaluate(d=>d.open),false);
          assert.equal(await page.evaluate(()=>document.activeElement.matches('[data-film]')),true);
        }
        await page.evaluate(()=>window.scrollTo(0,0));
        if(capture) await page.screenshot({path:join(capture,`${locale}-${width}.png`),fullPage:width===390});
        console.log(`${locale} ${width}px: no overflow, fonts/assets decoded, primary CTA, FAQ, optional film and focus validated`);
      }
      await page.locator('.langs a[lang=vi]').click();
      assert.equal(await page.locator('html').getAttribute('lang'),'vi');
      await page.locator('footer nav a').first().click();
      assert.match(await page.locator('h1').innerText(),/Hỗ trợ/);
      await page.locator('footer nav a').last().click();
      assert.match(await page.locator('h1').innerText(),/Quyền riêng tư/);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  } finally{ await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
