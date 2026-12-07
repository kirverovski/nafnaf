// Точечная починка admin-core.js: в pricePattern сепаратор join содержал лишнюю ')'
const fs = require('fs');
const p = require('path').join(__dirname, '..', 'js', 'admin-core.js');
let c = fs.readFileSync(p, 'utf8');

const before = c;

// 1. лишний ")" внутри сепаратора join
c = c.replace("parts.join('[\\\\s\\\\u00a0]?)'", "parts.join('[\\\\s\\\\u00a0]?')");

// 2. опечатка в шапке комментария
c = c.replace('без полной пере序列化', 'без полной пересборки');

fs.writeFileSync(p, c, 'utf8');
console.log('изменено:', before !== c);
console.log('остаток "序列化":', c.includes('序列化'));
console.log('остаток "])\u0027":', c.includes("]?)'"));
