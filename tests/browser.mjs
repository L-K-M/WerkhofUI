import {chromium, firefox, webkit} from 'playwright';
import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const fixture = await build({
  entryPoints: ['tests/dialog.jsx'], bundle: true, write: false, jsx: 'automatic'
});

async function checkDialogFocus(page) {
  await page.goto('about:blank');
  await page.setContent('<main></main>');
  await page.addScriptTag({content: fixture.outputFiles[0].text});
  for (const name of ['Confirm', 'Rename', 'Custom']) {
    const trigger = page.getByRole('button', {name, exact:true});
    await trigger.press('Enter');
    const dialog = page.getByRole('dialog', {name});
    await dialog.waitFor();
    const target = name === 'Confirm' ? dialog.getByText('Cancel') : dialog.getByLabel('File name');
    assert.ok(await target.evaluate(el => el.matches(':focus')), name + ' initial focus');
    await page.keyboard.press('Escape');
    await page.locator('dialog').waitFor({state:'detached'});
    assert.ok(await trigger.evaluate(el => el.matches(':focus')), name + ' return focus');
  }
}

// Serve only the packaged files, with no network or account dependency.
for (const engine of [chromium, firefox, webkit]) {
  const executablePath = process.env['WH_' + engine.name().toUpperCase()];
  const browser = await engine.launch({executablePath});
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      const file = url.pathname.slice(1);
      const mime = {html:'text/html', js:'text/javascript', css:'text/css'}[file.split('.').pop()];
      if (url.host !== 'example.test' || !/^[a-z]+\.(html|js|css)$/.test(file)) return route.abort();
      await route.fulfill({body:await readFile('dist/' + file), contentType:mime});
    });
    for (const width of [320,390,768,1440]) {
      await page.setViewportSize({width,height:800});
      await page.goto('http://example.test/index.html');
      await page.evaluate(() => customElements.whenDefined('wh-dropdown'));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.keyboard.press('Tab');
      assert.ok(await page.locator('input[name=filename]').evaluate(el => el.matches(':focus-visible')));
      await page.getByLabel('File name').fill('New notes');
      await page.getByLabel('Visibility').selectOption('Team');
      await page.getByRole('checkbox').check();
      await page.getByText('Save changes').click();
      assert.equal(await page.locator('#project').textContent(),'New notes');
      assert.equal(await page.locator('#access').textContent(),'Team');
      assert.match(await page.locator('#summary').textContent(),/notifications on/);
      await page.getByText('Reset').click();
      assert.equal(await page.getByLabel('File name').inputValue(),'Meeting notes');
      const trigger = page.getByText('Actions');
      await trigger.evaluate(el => {
        // Reproduce a button embedded in a scrollable toolbar.
        el.parentElement.style.overflow = 'hidden';
        el.parentElement.style.height = el.offsetHeight + 'px';
      });
      await trigger.focus();
      await page.keyboard.press('ArrowDown');
      assert.equal(await page.locator(':focus').textContent(),'Edit details');
      assert.ok(await page.locator('[role=menuitem]').first().evaluate(el => {
        const rect = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(rect.left + 5,rect.top + 5));
      }));
      await page.keyboard.press('Escape');
      assert.ok(await trigger.evaluate(el => el.matches(':focus')));
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('Enter');
      await page.locator('dialog[open]').waitFor();
      assert.equal(await page.locator(':focus').textContent(),'Cancel');
      await page.keyboard.press('Escape');
      await page.locator('dialog').waitFor({state:'hidden'});
      assert.equal(await page.locator('#access').textContent(),'Team');
    }
    await page.evaluate(() => {
      const box = document.createElement('div');
      box.innerHTML = '<wh-color-picker opacity></wh-color-picker><wh-split-panel><p slot="start">A</p><p slot="end">B</p></wh-split-panel>';
      document.body.append(box);
      const picker = box.querySelector('wh-color-picker');
      picker.value = '#11223380';
    });
    assert.equal(await page.locator('[type=range]').inputValue(),'128');
    await page.locator('[type=range]').press('ArrowRight');
    assert.match(await page.locator('wh-color-picker').evaluate(el => el.value),/81$/);
    await page.getByRole('separator').press('End');
    assert.equal(await page.getByRole('separator').getAttribute('aria-valuenow'),'90');
    await checkDialogFocus(page);
    assert.deepEqual(errors,[]);
    console.log(engine.name(), 'OK');
  } finally { await browser.close(); }
}
