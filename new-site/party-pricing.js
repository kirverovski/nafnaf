/* Demonstration discount only. Real policy requires approval. */
const PartyPricing = (() => {
  const scale = [0,0,5,10,15];
  const programKinds = new Set(["anim","show","activity"]);
  function quote(list, travelFee) {
    const known = list.filter(row => Number.isInteger(row.price));
    const packageRow = known.find(row => row.kind === 'pack');
    const eligible = packageRow ? [] : known.filter(row => programKinds.has(row.kind));
    const programCount = eligible.length;
    const percent = scale[Math.min(4,programCount)];
    const packageSaving = packageRow ? Math.max(0,packageRow.old-packageRow.price) : 0;
    const programSaving = Math.round(eligible.reduce((sum,row) => sum+row.price,0)*percent/100);
    const saving = packageSaving+programSaving;
    const catalogue = known.reduce((sum,row)=>sum+row.price,0);
    return {
      programCount, percent, isPackage:Boolean(packageRow), packageSaving, programSaving, saving,
      baseline:catalogue+packageSaving,
      knownCount:known.length,
      unpriced:list.length-known.length,
      from:known.some(row=>row.start),
      pendingTravel:travelFee===null,
      total:catalogue-programSaving+(travelFee??0)
    };
  }
  return {quote,scale};
})();
if (typeof module!=='undefined' && module.exports) module.exports=PartyPricing;

