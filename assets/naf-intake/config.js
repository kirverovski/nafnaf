/* Public widget identifier only. Never include a server key. */
window.NAF_INTAKE_CONFIG = Object.freeze({campaign:readCampaign(),reportLead,endpoint:"https://d5de0lmffejloj0b43m1.tmjd4m4j.apigw.yandexcloud.net/leads",sitekey:"ysc1_zLXq9Y4dg3CHch4ItA7gIwPfE2sK86IB49DyKXKu69cc27ae"});

// Retain only campaign fields across same-tab navigation. Replace the whole
// set on a tagged entry so a new campaign never inherits an older click.
function readCampaign() {
  const keys = ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","yclid"];
  const query = new URLSearchParams(location.search);
  const current = new URLSearchParams();
  for (const key of keys) {
    const value = query.get(key);
    if (value) current.set(key, value.slice(0,150));
  }
  const storageKey = "naf.campaign";
  try {
    if (current.size) {
      sessionStorage.setItem(storageKey, JSON.stringify({time:Date.now(), tags:current.toString()}));
    } else {
      const entry = JSON.parse(sessionStorage.getItem(storageKey));
      if (entry && Date.now() - entry.time < 1800000) return new URLSearchParams(entry.tags);
    }
  } catch { /* Storage may be disabled in private browsing. */ }
  return current;
}

function reportLead(form, fields) {
  if (!fields.phone || typeof window.ym !== "function") return;
  let goal;
  if (fields.kind === "callback") {
    goal = "naf_callback_lead_success";
  } else if (fields.kind === "booking") {
    if (fields.source_path.startsWith("/shou/") || fields.source_path === "/shows.html") {
      goal = "naf_show_lead_success";
    } else if (form.matches("[data-holiday-lead][data-naf-program-goal]") && fields.name) {
      goal = "naf_program_lead_success";
    } else if (fields.source_path === "/animators.html" || fields.source_path.startsWith("/animatory/")) {
      goal = "naf_animator_lead_success";
    }
  }
  if (goal) window.ym(109547647, "reachGoal", goal);
}
