/* Проверка SHA-256 из js/admin-ui.js: функция извлекается из того же файла,
   который использует браузер, поэтому расхождение «тест vs реальность» исключено. */
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'admin-ui.js'), 'utf8');

// sha256Hex — от начала var K до base64-утилит (включая K, rotr, sha256Hex)
const shaIdx = src.indexOf('var K = [');
const lsIdx = src.indexOf('function b64encode');
if (shaIdx < 0 || lsIdx < 0) throw new Error('K или b64encode не найден');
const shaCode = src.slice(shaIdx, lsIdx);

// обернём в IIFE — иначе return вне функции невалиден
const sha256Fn = eval('(function(TextEncoder){' + shaCode + 'return sha256Hex;})')(global.TextEncoder);

const EXPECTED = '27075845807c001b885d67d42403dc5befa2b45cc2d5e0b55c8613976ad15322';
const got = sha256Fn('08051994');

console.log('sha256("08051994") =', got);
console.log('эталон             =', EXPECTED);

let fails = 0;
if (got !== EXPECTED) { fails++; console.log('FAIL: хеш не совпадает — вход не будет работать'); }

// известные векторы из FIPS 180-4
const vectors = [['abc', 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'], ['', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855']];
for (const [inp, exp] of vectors) {
  const g = sha256Fn(inp);
  if (g !== exp) { fails++; console.log(`FAIL вектор "${inp}": ${g}`); }
  else console.log(`вектор FIPS "${inp || '(пусто)'}" — ok`);
}

// кириллица и многобайтовые символы (длина в байтах, а не символах)
const cyr = sha256Fn('Пираты 4500₽');
const crypto = require('crypto');
const ref = crypto.createHash('sha256').update('Пираты 4500₽', 'utf8').digest('hex');
if (cyr !== ref) { fails++; console.log(`FAIL кириллица: ${cyr} != ${ref}`); }
else console.log('кириллица и ₽ — ok');

console.log(fails ? `\n!!! ПРОВАЛОВ: ${fails}` : '\nSHA-256 корректен');
process.exit(fails ? 1 : 0);
