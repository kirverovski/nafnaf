const expressOrder = document.querySelector("#express .program-order");
const mediumOrder = document.querySelector("#medium .program-order");
function alignExpressPrice() {
  const height = mediumOrder.getBoundingClientRect().height;
  expressOrder.style.setProperty("--medium-order-height", height + "px");
}
if (expressOrder && mediumOrder) {
 new ResizeObserver(alignExpressPrice).observe(mediumOrder);
 alignExpressPrice();
}
