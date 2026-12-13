(() => {
 const form = document.getElementById("request-form");
 const choice = document.getElementById("choose");
 const district = document.getElementById("holiday-travel-zone");
 const program = document.getElementById("order-amount");
 const trip = document.getElementById("holiday-travel-amount");
 const total = document.getElementById("holiday-travel-total");
 const feeField = form.elements.namedItem("travel_fee");
 const totalField = form.elements.namedItem("estimated_total");
 const rubles = new Intl.NumberFormat("ru-RU");

 function update() {
  const included = choice.value === "matinee" || choice.value === "corporate";
  const districtFee = district.selectedOptions[0]?.dataset.fee;
  const fee = included ? 0 : districtFee === undefined ? null : Number(districtFee);
  const price = program.textContent.trim();
  const amount = price.endsWith("₽") ? Number(price.replace(/[^0-9]/g, "")) : NaN;
  const prefix = price.startsWith("от ") ? "от " : "";
  const quote = Number.isFinite(amount) && fee !== null
   ? prefix + rubles.format(amount + fee) + " ₽"
   : null;

  trip.textContent = included ? "Включен в цену" : fee === null ? "Уточним по адресу" : rubles.format(fee) + " ₽";
  const visibleTotal = quote ?? "После уточнения";
  if (total.textContent !== visibleTotal) total.textContent = visibleTotal;
  feeField.value = included ? "0 ₽" : fee === null ? "По адресу" : rubles.format(fee) + " ₽";
  totalField.value = quote ?? "По запросу";
 }

 choice.addEventListener("change", update);
 district.addEventListener("input", update);
 district.addEventListener("change", update);
 new MutationObserver(update).observe(program, { childList: true, characterData: true, subtree: true });
 form.addEventListener("submit", update, true);
 update();
})();
