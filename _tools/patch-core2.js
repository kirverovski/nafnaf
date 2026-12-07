// Патч 2: в replacePrice убрать шаг «точное совпадение подстрокой» —
// он матчил 4500 внутри 145000. Умный поиск с границами числа сам ловит
// и «4500», и «4 500», и «4&nbsp;500», не трогая чужие числа.
const fs = require('fs');
const p = require('path').join(__dirname, '..', 'js', 'admin-core.js');
let c = fs.readFileSync(p, 'utf8');
const before = c;

const startMark = '    var out = source, count = 0;';
const endMark = '    return { value: out, count: count };';
const i0 = c.indexOf(startMark);
const i1 = c.indexOf(endMark);
if (i0 < 0 || i1 < 0 || i1 < i0) { console.error('маркеры не найдены'); process.exit(1); }

const body = [
  startMark,
  '',
  '    var loose;',
  "    try { loose = new RegExp(pricePattern(oldDigits), 'g'); }",
  '    catch (e) {',
  '      // старые Safari без lookbehind: откат без границ числа',
  "      loose = new RegExp(String(oldDigits).split('').join('[\\\\s\\\\u00a0]?'), 'g');",
  '    }',
  '    out = out.replace(loose, function (m) {',
  '      count++;',
  "      return /[\\s\\u00a0]/.test(m) ? formatNumber(newDigits, 'grouped') : formatNumber(newDigits, 'plain');",
  '    });',
  ''
].join('\n');

c = c.slice(0, i0) + body + c.slice(i1);
fs.writeFileSync(p, c, 'utf8');
console.log('изменено:', before !== c);
