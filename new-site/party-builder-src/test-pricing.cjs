"use strict";
const vm=require("node:vm"),fs=require("node:fs"),a=require("node:assert/strict");
const {quote}=require("./party-pricing");
const {items,packs,areas}=vm.runInNewContext(fs.readFileSync("party-catalog.js","utf8")+"\nPARTY_CATALOG");
const id=s=>[...items,...packs].find(x=>x.id===s);
const sonic=id("anim-sonic"),bubble=id("bubbles"),magic=id("magic"), photo=id("photozone"), photographer=id("photographer"), pack=id("pack-super");
const base=quote([sonic,bubble,magic],null);
a.equal(base.baseline,16000);a.equal(base.saving,1600);a.equal(base.total,14400);a.ok(base.pendingTravel);
const four=quote([sonic,bubble,magic,id("paper"),photo,photographer],700);
a.equal(four.programCount,4);a.equal(four.percent,15);a.equal(four.saving,4050);a.equal(four.total,38650);a.equal(four.unpriced,1);
const bundled=quote([pack,bubble,photo],700);
a.equal(bundled.saving,5410);a.equal(bundled.percent,0);a.equal(bundled.total,39690);
a.equal(quote([sonic,bubble],0).percent,5);
a.equal(quote([sonic],null).percent,0);
a.equal(quote([photographer],3000).knownCount,0);
a.equal(areas.find(x=>x.slug==="roza-khutor").exampleFee-areas.find(x=>x.slug==="adler").exampleFee,2300);
a.equal(new Set(areas.map(x=>x.name)).size,31);
console.log("Passed: discounts, package non-stacking, custom extras, 31 travel destinations, unknown fees.");

