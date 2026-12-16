#!/bin/sh
# Screenshots for docs/ui-review. usage: scripts/shot.sh <name> <before|after> [css-selector] [path] [widths] [session]
# Each width gets a viewport shot after scrolling to the selector. Needs a server at $BASE (default :5173).
name=$1; phase=$2; sel=${3:-}; path=${4:-/}; widths=${5:-1440,1024,390}; s=${6:-shot}
js=$(mktemp -t shot).js
cat > "$js" <<JS
async page => {
  const b = page.context().browser(); const errs = [];
  for (const w of [$widths]) {
    const c = await b.newContext({ viewport: { width: w, height: w < 600 ? 844 : w < 1200 ? 768 : 900 }, deviceScaleFactor: 0.5, hasTouch: w < 900 });
    const p = await c.newPage();
    p.on('console', m => /error|warning/.test(m.type()) && errs.push(w + ' ' + m.text()));
    p.on('pageerror', e => errs.push(w + ' ' + e.message));
    await p.addInitScript(() => sessionStorage.setItem('iu-seen', '1'));
    await p.goto('${BASE:-http://localhost:5173}$path', { waitUntil: 'load' });
    await p.mouse.wheel(0, 1); await p.waitForTimeout(1800);
    const sel = '$sel';
    if (sel) await p.evaluate(s => { const e = document.querySelector(s); scrollTo(0, e.getBoundingClientRect().top + scrollY - (innerWidth < 1100 ? (document.querySelector('.bar')?.offsetHeight || 0) : 0)); }, sel);
    else await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(1500);
    await p.screenshot({ path: 'docs/ui-review/$name-' + w + '-$phase.png' });
    await c.close();
  }
  return errs.length ? errs.join('\\\\n') : 'console clean';
}
JS
playwright-cli -s="$s" open about:blank >/dev/null 2>&1
playwright-cli -s="$s" run-code --filename="$js" 2>&1 | sed -n '/### Result/,/### Ran/p' | grep -v '^### Ran'
rm -f "$js"
