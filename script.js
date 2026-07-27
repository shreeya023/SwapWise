// ── Data ─────────────────────────────────────────────────────────────
const COUNTRY = {
  AED:"AE",AFN:"AF",XCD:"AG",ALL:"AL",AMD:"AM",ANG:"AN",AOA:"AO",
  ARS:"AR",AUD:"AU",AZN:"AZ",BAM:"BA",BBD:"BB",BDT:"BD",XOF:"BE",
  BGN:"BG",BHD:"BH",BIF:"BI",BMD:"BM",BND:"BN",BOB:"BO",BRL:"BR",
  BSD:"BS",BWP:"BW",BYR:"BY",BZD:"BZ",CAD:"CA",CDF:"CD",XAF:"CF",
  CHF:"CH",CLP:"CL",CNY:"CN",COP:"CO",CRC:"CR",CUP:"CU",CVE:"CV",
  CZK:"CZ",DJF:"DJ",DKK:"DK",DOP:"DO",DZD:"DZ",EGP:"EG",ETB:"ET",
  EUR:"FR",FJD:"FJ",FKP:"FK",GBP:"GB",GEL:"GE",GHS:"GH",GIP:"GI",
  GMD:"GM",GNF:"GN",GTQ:"GT",GYD:"GY",HKD:"HK",HNL:"HN",HRK:"HR",
  HTG:"HT",HUF:"HU",IDR:"ID",ILS:"IL",INR:"IN",IQD:"IQ",IRR:"IR",
  ISK:"IS",JMD:"JM",JOD:"JO",JPY:"JP",KES:"KE",KGS:"KG",KHR:"KH",
  KMF:"KM",KPW:"KP",KRW:"KR",KWD:"KW",KYD:"KY",KZT:"KZ",LAK:"LA",
  LBP:"LB",LKR:"LK",LRD:"LR",LSL:"LS",LYD:"LY",MAD:"MA",MDL:"MD",
  MGA:"MG",MKD:"MK",MMK:"MM",MNT:"MN",MOP:"MO",MRO:"MR",MUR:"MU",
  MVR:"MV",MWK:"MW",MXN:"MX",MYR:"MY",MZN:"MZ",NAD:"NA",NGN:"NG",
  NIO:"NI",NOK:"NO",NPR:"NP",NZD:"NZ",OMR:"OM",PAB:"PA",PEN:"PE",
  PGK:"PG",PHP:"PH",PKR:"PK",PLN:"PL",PYG:"PY",QAR:"QA",RON:"RO",
  RSD:"RS",RUB:"RU",RWF:"RW",SAR:"SA",SBD:"SB",SCR:"SC",SDG:"SD",
  SEK:"SE",SGD:"SG",SLL:"SL",SOS:"SO",SRD:"SR",STD:"ST",SVC:"SV",
  SYP:"SY",SZL:"SZ",THB:"TH",TJS:"TJ",TMT:"TM",TND:"TN",TOP:"TO",
  TRY:"TR",TTD:"TT",TWD:"TW",TZS:"TZ",UAH:"UA",UGX:"UG",USD:"US",
  UYU:"UY",UZS:"UZ",VEF:"VE",VND:"VN",VUV:"VU",YER:"YE",ZAR:"ZA",
  ZMK:"ZM",ZWD:"ZW",
};
const CNAMES = {
  USD:"US Dollar",EUR:"Euro",GBP:"British Pound",JPY:"Japanese Yen",
  INR:"Indian Rupee",AUD:"Australian Dollar",CAD:"Canadian Dollar",
  CHF:"Swiss Franc",CNY:"Chinese Yuan",HKD:"Hong Kong Dollar",
  SGD:"Singapore Dollar",NZD:"New Zealand Dollar",MXN:"Mexican Peso",
  BRL:"Brazilian Real",ZAR:"South African Rand",RUB:"Russian Ruble",
  TRY:"Turkish Lira",KRW:"South Korean Won",SEK:"Swedish Krona",
  NOK:"Norwegian Krone",DKK:"Danish Krone",PLN:"Polish Zloty",
  THB:"Thai Baht",MYR:"Malaysian Ringgit",IDR:"Indonesian Rupiah",
  PHP:"Philippine Peso",AED:"UAE Dirham",SAR:"Saudi Riyal",
  QAR:"Qatari Riyal",KWD:"Kuwaiti Dinar",EGP:"Egyptian Pound",
  PKR:"Pakistani Rupee",BDT:"Bangladeshi Taka",VND:"Vietnamese Dong",
  NGN:"Nigerian Naira",KES:"Kenyan Shilling",GHS:"Ghanaian Cedi",
  UAH:"Ukrainian Hryvnia",RON:"Romanian Leu",HUF:"Hungarian Forint",
  CZK:"Czech Koruna",ILS:"Israeli Shekel",ARS:"Argentine Peso",
  CLP:"Chilean Peso",COP:"Colombian Peso",PEN:"Peruvian Sol",
  MAD:"Moroccan Dirham",TWD:"Taiwan Dollar",
};
const cname = c => CNAMES[c] || c;
const flag  = cc => `https://flagcdn.com/w40/${(COUNTRY[cc]||'un').toLowerCase()}.png`;

const POPULAR = [
  {from:"USD",to:"EUR"},{from:"USD",to:"GBP"},{from:"USD",to:"JPY"},
  {from:"USD",to:"INR"},{from:"EUR",to:"GBP"},{from:"GBP",to:"INR"},
];
const MULTI_TARGETS = ["EUR","GBP","JPY","INR","AUD","CAD","CHF","CNY","SGD","AED","MXN","BRL","KRW","THB","ZAR","NGN"];

const API = [
  "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies",
  "https://latest.currency-api.pages.dev/v1/currencies",
];

// ── State ─────────────────────────────────────────────────────────────
let history  = JSON.parse(localStorage.getItem("fx_history")||"[]");
let favorites= JSON.parse(localStorage.getItem("fx_favs")||"[]");
let expenses = JSON.parse(localStorage.getItem("fx_expenses")||"[]");
const saveState = () => {
  localStorage.setItem("fx_history",  JSON.stringify(history));
  localStorage.setItem("fx_favs",     JSON.stringify(favorites));
  localStorage.setItem("fx_expenses", JSON.stringify(expenses));
};

// ── API ───────────────────────────────────────────────────────────────
async function fetchRate(from, to) {
  let err;
  for (const base of API) {
    try {
      const r = await fetch(`${base}/${from.toLowerCase()}.json`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      const rate = d[from.toLowerCase()][to.toLowerCase()];
      if (rate === undefined) throw new Error("missing key");
      return rate;
    } catch(e) { err = e; }
  }
  throw err;
}

// ── Flag helper ───────────────────────────────────────────────────────
function setFlag(imgEl, code) {
  imgEl.src = flag(code);
  imgEl.onerror = () => { imgEl.onerror=null; imgEl.src=`https://flagsapi.com/${COUNTRY[code]||'UN'}/flat/64.png`; };
}

// ── Build dropdowns ───────────────────────────────────────────────────
function buildSelect(sel, defaultVal) {
  const codes = Object.keys(COUNTRY).sort();
  codes.forEach(c => {
    const o = document.createElement("option");
    o.value = o.textContent = c;
    sel.appendChild(o);
  });
  sel.value = defaultVal;
}

// ── Tabs ──────────────────────────────────────────────────────────────
document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t=>t.classList.remove("active"));
    document.querySelectorAll(".panel").forEach(p=>p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("tab-"+btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "history")   renderHistory();
    if (btn.dataset.tab === "favorites") renderFavorites();
    if (btn.dataset.tab === "expenses")  renderExpenses();
  });
});

// ══════════════════════════════════════════════════════════════════════
// CONVERTER TAB
// ══════════════════════════════════════════════════════════════════════
const amountEl  = document.getElementById("amount");
const fromSel   = document.getElementById("from-select");
const toSel     = document.getElementById("to-select");
const fromFlagEl= document.getElementById("from-flag");
const toFlagEl  = document.getElementById("to-flag");
const convertBtn= document.getElementById("convert-btn");
const favStarBtn= document.getElementById("fav-star-btn");

buildSelect(fromSel, "USD");
buildSelect(toSel,   "INR");

fromSel.addEventListener("change", () => setFlag(fromFlagEl, fromSel.value));
toSel.addEventListener("change",   () => setFlag(toFlagEl,   toSel.value));

async function doConvert() {
  let amount = parseFloat(amountEl.value);
  if (isNaN(amount)||amount<=0) { amount=1; amountEl.value="1"; }
  const from = fromSel.value, to = toSel.value;

  convertBtn.disabled = true;
  convertBtn.innerHTML = `<span class="spinner"></span>Fetching…`;
  document.getElementById("result-label").textContent = "Fetching…";
  document.getElementById("result-main").textContent  = "—";
  document.getElementById("result-cname").textContent = "";
  document.getElementById("result-inverse").textContent = "";
  document.getElementById("result-time").textContent    = "";

  try {
    const rate = await fetchRate(from, to);
    const conv = amount * rate;
    const inv  = 1 / rate;

    document.getElementById("result-label").textContent   = `${amount} ${cname(from)} equals`;
    document.getElementById("result-main").textContent    = conv.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:4});
    document.getElementById("result-cname").textContent   = cname(to);
    document.getElementById("result-inverse").textContent = `1 ${to} = ${inv.toFixed(6)} ${from}`;
    const now = new Date();
    document.getElementById("result-time").textContent    =
      `${now.toLocaleDateString("en-US",{day:"numeric",month:"short"})} · Live rate`;

    // save to history
    history.unshift({ from, to, amount, result: conv, rate, time: Date.now() });
    if (history.length > 50) history.pop();
    saveState();

    updateFavStar();
  } catch(e) {
    document.getElementById("result-label").textContent   = "Error fetching rate";
    document.getElementById("result-inverse").textContent = "Check your connection.";
    console.error(e);
  } finally {
    convertBtn.disabled = false;
    convertBtn.textContent = "Get Exchange Rate";
  }
}

convertBtn.addEventListener("click", doConvert);
amountEl.addEventListener("keydown", e => { if(e.key==="Enter") doConvert(); });

document.getElementById("swap-btn").addEventListener("click", () => {
  const t = fromSel.value;
  fromSel.value = toSel.value;
  toSel.value   = t;
  setFlag(fromFlagEl, fromSel.value);
  setFlag(toFlagEl,   toSel.value);
  doConvert();
});

// Favorites star
function updateFavStar() {
  const key = `${fromSel.value}/${toSel.value}`;
  const saved = favorites.some(f => f.pair === key);
  favStarBtn.textContent = saved ? "★ Saved" : "☆ Save this pair";
  favStarBtn.className = "fav-star" + (saved ? " saved" : "");
}
favStarBtn.addEventListener("click", () => {
  const key = `${fromSel.value}/${toSel.value}`;
  const idx = favorites.findIndex(f => f.pair === key);
  if (idx > -1) {
    favorites.splice(idx, 1);
  } else {
    favorites.unshift({ pair: key, from: fromSel.value, to: toSel.value, time: Date.now() });
  }
  saveState();
  updateFavStar();
});

// Popular pairs
(function buildPairs() {
  const grid = document.getElementById("pairs-grid");
  POPULAR.forEach(p => {
    const chip = document.createElement("div");
    chip.className = "pair-chip";
    chip.innerHTML = `
      <div class="pc-flags">
        <img src="${flag(p.from)}" alt="${p.from}"/>
        <img src="${flag(p.to)}" alt="${p.to}"/>
      </div>
      <div class="pc-name">${p.from}/${p.to}</div>
      <div class="pc-rate skeleton" style="width:60%;margin:.15rem auto 0;">&#8203;</div>
    `;
    chip.addEventListener("click", () => {
      fromSel.value = p.from; toSel.value = p.to;
      setFlag(fromFlagEl, p.from); setFlag(toFlagEl, p.to);
      document.querySelector('[data-tab="converter"]').click();
      doConvert();
    });
    grid.appendChild(chip);
    fetchRate(p.from, p.to).then(r => {
      const el = chip.querySelector(".pc-rate");
      el.classList.remove("skeleton");
      el.textContent = r < 1 ? r.toFixed(4) : r.toFixed(2);
    }).catch(() => {
      const el = chip.querySelector(".pc-rate");
      el.classList.remove("skeleton");
      el.textContent = "—";
    });
  });
})();

// ══════════════════════════════════════════════════════════════════════
// MULTI-CONVERT TAB
// ══════════════════════════════════════════════════════════════════════
const multiSel  = document.getElementById("multi-select");
const multiFlagEl = document.getElementById("multi-flag");
const multiAmt  = document.getElementById("multi-amount");
const multiGrid = document.getElementById("multi-grid");
buildSelect(multiSel, "USD");
multiSel.addEventListener("change", () => setFlag(multiFlagEl, multiSel.value));

document.getElementById("multi-btn").addEventListener("click", async () => {
  const from   = multiSel.value;
  const amount = parseFloat(multiAmt.value)||1;
  multiGrid.innerHTML = "";

  MULTI_TARGETS.filter(t => t !== from).forEach(to => {
    const row = document.createElement("div");
    row.className = "multi-row skeleton-row";
    row.innerHTML = `
      <img src="${flag(to)}" alt="${to}" onerror="this.style.display='none'"/>
      <span class="mc-code">${to}</span>
      <span class="mc-val">…</span>
    `;
    multiGrid.appendChild(row);
    fetchRate(from, to).then(rate => {
      row.classList.remove("skeleton-row");
      row.querySelector(".mc-val").textContent =
        (amount * rate).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:4});
    }).catch(() => {
      row.classList.remove("skeleton-row");
      row.querySelector(".mc-val").textContent = "—";
    });
  });
});

// ══════════════════════════════════════════════════════════════════════
// FAVORITES TAB
// ══════════════════════════════════════════════════════════════════════
async function renderFavorites() {
  const list = document.getElementById("fav-list");
  list.innerHTML = "";
  if (!favorites.length) {
    list.innerHTML = `<div class="empty-state"><div class="es-icon">★</div>No saved pairs yet.<br>Hit ☆ on any conversion to save it.</div>`;
    return;
  }
  for (const fav of favorites) {
    const item = document.createElement("div");
    item.className = "fav-item";
    item.innerHTML = `
      <div class="fav-flags">
        <img src="${flag(fav.from)}" alt="${fav.from}"/>
        <img src="${flag(fav.to)}"   alt="${fav.to}"/>
      </div>
      <div class="fav-info">
        <div class="fav-pair">${fav.from} → ${fav.to}</div>
        <div class="fav-rate">Loading…</div>
      </div>
      <button class="fav-del" data-pair="${fav.pair}">✕</button>
    `;
    item.querySelector(".fav-del").addEventListener("click", e => {
      e.stopPropagation();
      favorites = favorites.filter(f => f.pair !== fav.pair);
      saveState(); renderFavorites();
    });
    item.addEventListener("click", () => {
      fromSel.value = fav.from; toSel.value = fav.to;
      setFlag(fromFlagEl, fav.from); setFlag(toFlagEl, fav.to);
      document.querySelector('[data-tab="converter"]').click();
      doConvert();
    });
    list.appendChild(item);
    fetchRate(fav.from, fav.to).then(r => {
      item.querySelector(".fav-rate").textContent = `1 ${fav.from} = ${r.toFixed(4)} ${fav.to}`;
    }).catch(() => {
      item.querySelector(".fav-rate").textContent = "Rate unavailable";
    });
  }
}

// ══════════════════════════════════════════════════════════════════════
// EXPENSE TRACKER TAB
// ══════════════════════════════════════════════════════════════════════
const expFrom = document.getElementById("exp-from");
const expTo   = document.getElementById("exp-to");
buildSelect(expFrom, "INR");
buildSelect(expTo,   "USD");

document.getElementById("exp-add").addEventListener("click", async () => {
  const desc   = document.getElementById("exp-desc").value.trim() || "Expense";
  const amount = parseFloat(document.getElementById("exp-amount").value);
  if (isNaN(amount)||amount<=0) return;
  const from = expFrom.value, to = expTo.value;
  try {
    const rate = await fetchRate(from, to);
    expenses.push({ desc, amount, from, to, converted: amount*rate, time: Date.now() });
    saveState();
    renderExpenses();
    document.getElementById("exp-desc").value   = "";
    document.getElementById("exp-amount").value = "";
  } catch(e) { alert("Could not fetch rate. Try again."); }
});

function renderExpenses() {
  const list  = document.getElementById("exp-list");
  const total = document.getElementById("exp-total");
  const tval  = document.getElementById("exp-total-val");
  list.innerHTML = "";
  if (!expenses.length) {
    list.innerHTML = `<div class="empty-state"><div class="es-icon">₹</div>No expenses yet.<br>Add one above to track your spending.</div>`;
    total.style.display = "none"; return;
  }
  // group by to-currency for total
  const totals = {};
  expenses.forEach(e => {
    totals[e.to] = (totals[e.to]||0) + e.converted;
  });
  expenses.forEach((e,i) => {
    const item = document.createElement("div");
    item.className = "exp-item";
    item.innerHTML = `
      <div>
        <div class="ei-desc">${e.desc}</div>
        <div class="ei-conv">= ${e.converted.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})} ${e.to}</div>
      </div>
      <div style="text-align:right">
        <div class="ei-amt">${e.amount.toLocaleString()} ${e.from}</div>
        <button class="ei-del" data-i="${i}">✕</button>
      </div>
    `;
    item.querySelector(".ei-del").addEventListener("click", () => {
      expenses.splice(i,1); saveState(); renderExpenses();
    });
    list.appendChild(item);
  });
  // show totals per currency
  const tStr = Object.entries(totals).map(([c,v])=>`${v.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})} ${c}`).join("  ·  ");
  tval.textContent = tStr;
  total.style.display = "flex";
}

// ══════════════════════════════════════════════════════════════════════
// HISTORY TAB
// ══════════════════════════════════════════════════════════════════════
function renderHistory() {
  const list = document.getElementById("history-list");
  list.innerHTML = "";
  if (!history.length) {
    list.innerHTML = `<div class="empty-state"><div class="es-icon">⏱</div>No conversions yet.<br>Your history will appear here.</div>`;
    return;
  }
  const clearBtn = document.createElement("button");
  clearBtn.className = "clear-btn";
  clearBtn.textContent = "Clear history";
  clearBtn.addEventListener("click", () => { history=[]; saveState(); renderHistory(); });

  history.slice(0,30).forEach(h => {
    const item = document.createElement("div");
    item.className = "hist-item";
    const d = new Date(h.time);
    const timeStr = d.toLocaleDateString("en-US",{month:"short",day:"numeric"}) + " · " + d.toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit"});
    item.innerHTML = `
      <div class="hist-left">
        <div class="hi-pair">${h.from} → ${h.to}</div>
        <div class="hi-time">${timeStr}</div>
      </div>
      <div class="hist-right">
        <div class="hi-result">${h.result.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:4})} ${h.to}</div>
        <div class="hi-amount">${h.amount} ${h.from}</div>
      </div>
    `;
    item.addEventListener("click", () => {
      amountEl.value = h.amount;
      fromSel.value  = h.from; toSel.value = h.to;
      setFlag(fromFlagEl, h.from); setFlag(toFlagEl, h.to);
      document.querySelector('[data-tab="converter"]').click();
      doConvert();
    });
    list.appendChild(item);
  });
  list.appendChild(clearBtn);
}

// ── Init ──────────────────────────────────────────────────────────────
doConvert();
updateFavStar();