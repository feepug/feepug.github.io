const $ = (id) => document.getElementById(id);
const drop = $("drop");
const input = $("file");

const PROMPT = "Choose or drop a CSV";
const MAX_BYTES = 10 * 1024 * 1024;
const SHOWN = 100; // other charges listed at a time
// For each currency, the monthly cost where yellow and red start: about 20 and 50 dollars.
const LEVELS = {
  USD: [20, 50], EUR: [20, 50], GBP: [15, 40], ILS: [70, 180], CAD: [25, 70],
  AUD: [30, 75], CHF: [20, 50], JPY: [3000, 7500], INR: [1700, 4200], BRL: [100, 270],
};
const frequencies = { monthly: "monthly", quarterly: "every 3 months", annual: "yearly", varies: "varies" };

const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const formatDate = (iso) => (iso ? day.format(new Date(iso)) : "—");
const plural = (count, one, many = `${one}s`) => `${count.toLocaleString("en-US")} ${count === 1 ? one : many}`;
let money; // set by showResults: turns an amount from the file into text in the chosen currency

let latestUpload = 0;
let current = null; // { file name, table, mapping, results }, only in this page's memory
let sort = { key: "monthly_cost", down: true };
let shown = SHOWN;

// One letter per grid column. The heading's aria-label keeps the name readable.
$("name").replaceChildren(...$("name").textContent.split(" ").flatMap((word) =>
  [...word].map((letter, i) => {
    // The light reaches each column a moment after the one before it.
    const span = element("span", letter, i === 0 ? "word" : "");
    span.setAttribute("aria-hidden", "true");
    span.style.setProperty("--column", i);
    return span;
  })));

function setStatus(text, isError = false) {
  $("status").textContent = text;
  $("status").classList.toggle("error", isError);
}

function costLevel(monthly) {
  const [mid, high] = LEVELS[$("file-currency").value];
  if (monthly > high) return "high";
  return monthly >= mid ? "mid" : "low";
}

// Shop names come from the uploaded file, so they are only ever set as text.
function element(tag, text, className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

// A name in Hebrew or Arabic reads right to left, whatever the page does.
function nameElement(text) {
  const node = element("bdi", text, "name");
  node.dir = "auto";
  return node;
}

// ---- Column picker, for files whose columns can't be recognized ----

const fields = { date: $("map-date"), description: $("map-description"), amount: $("map-amount") };

function openPicker(message) {
  const { table, mapping } = current;
  for (const [field, select] of Object.entries(fields)) {
    const options = table.columns.map(({ name, example }, i) =>
      new Option(example ? `${name} (${example})` : name, i));
    select.replaceChildren(new Option("Choose a column", ""), ...options);
    select.value = mapping[field] ?? (field === "amount" ? mapping.debit : undefined) ?? "";
  }
  $("map-order").value = mapping.dayFirst ? "day" : "month";
  $("map-intro").textContent = message;
  $("map-error").textContent = "";
  $("results").hidden = true;
  $("picker").hidden = false;
  previewPicker();
  $("picker").scrollIntoView();
  fields.date.focus({ preventScroll: true });
}

function pickedMapping() {
  const { mapping } = current;
  const picked = { dayFirst: $("map-order").value === "day" };
  for (const [field, select] of Object.entries(fields)) if (select.value !== "") picked[field] = Number(select.value);
  // Separate columns for money out and money in stay together unless another amount is chosen.
  if (mapping.debit !== undefined && mapping.amount === undefined && picked.amount === mapping.debit) {
    delete picked.amount;
    Object.assign(picked, { debit: mapping.debit, credit: mapping.credit });
  }
  return { ...picked, category: mapping.category, type: mapping.type };
}
const isComplete = (m) => m.date !== undefined && m.description !== undefined && (m.amount ?? m.debit) !== undefined;

// Shows how the first row would be read, so a wrong choice is visible right away.
function previewPicker() {
  const mapping = pickedMapping();
  const row = isComplete(mapping) && csv.readRows(current.table, mapping)
    .find((r) => r.date !== null && r.description && (r.amount ?? r.debit ?? r.credit) !== null);
  if (row) {
    const amount = Math.abs(row.amount ?? row.debit ?? row.credit).toLocaleString("en-US", { minimumFractionDigits: 2 });
    $("map-preview").replaceChildren("First charge: ", nameElement(row.description),
      `, ${day.format(new Date(row.date * 86400000))}, ${amount}`);
  } else $("map-preview").textContent = isComplete(mapping) ? "These columns can't be read as a date, shop and amount." : "";
}

$("picker").addEventListener("change", previewPicker);
$("picker").addEventListener("submit", (event) => {
  event.preventDefault();
  const mapping = pickedMapping();
  if (!isComplete(mapping)) {
    $("map-error").textContent = "Choose a column for the date, the shop and the amount.";
    return;
  }
  if (new Set([mapping.date, mapping.description, mapping.amount ?? mapping.debit]).size < 3) {
    $("map-error").textContent = "Choose a different column for each one.";
    return;
  }
  try {
    useMapping(mapping);
  } catch (error) {
    $("map-error").textContent = messageFor(error);
  }
});

// ---- Results ----

function useMapping(mapping) {
  const read = csv.readCharges(current.table, mapping);
  if (!read.charges.length) throw new Error("This file has no purchases in it, only refunds or payments.");
  Object.assign(current, { mapping, read });
  $("picker").hidden = true;
  $("drop-title").textContent = "Choose another CSV";
  setStatus("");
  shown = SHOWN;
  $("others").open = false;
  showResults();
  $("results").hidden = false;
  $("results").scrollIntoView();
}

// Also runs when a currency changes: the limits for yearly plans and colors depend on the file's.
// RATES comes from rates.js, which a daily job on GitHub updates: how much of each currency one euro buys.
function showResults() {
  const from = $("file-currency").value, to = $("currency").value;
  const rate = RATES.rates[to] / RATES.rates[from];
  const formatter = new Intl.NumberFormat("en-US", { style: "currency", currency: to });
  money = { format: (amount) => formatter.format(amount * rate) };
  $("currency-note").textContent = from === to ? ""
    : `1 ${from} = ${Number(rate.toPrecision(4))} ${to}, the European Central Bank rate for ${formatDate(RATES.date)}.`;
  const { read, name } = current;
  current.results = findSubscriptions(read.charges, read.last, LEVELS[from][0] / 20);
  const { subscriptions, others, total_monthly, total_annual } = current.results;
  const count = subscriptions.length;

  $("summary").textContent = count
    ? `Found ${plural(count, "subscription")} in ${name}.`
    : `No subscriptions found in ${name}. Try a CSV that covers at least three months.`;
  $("total-monthly").textContent = money.format(total_monthly);
  $("total-annual").textContent = money.format(total_annual);
  $("totals").hidden = $("table-wrap").hidden = count === 0;
  $("sort-field").hidden = count < 2;
  showRows();

  $("others").hidden = !others.length;
  const sum = others.reduce((total, charge) => total + charge.amount, 0);
  $("others-title").textContent = `Other charges: ${others.length.toLocaleString("en-US")}, ${money.format(sum)} in total`;
  showOthers();

  $("skipped").textContent = `${plural(read.skipped_rows, "row")} without a readable date, shop or amount ${read.skipped_rows === 1 ? "was" : "were"} skipped.`;
  $("skipped").hidden = !read.skipped_rows;
}

function noteFor(sub) {
  const notes = [];
  if (sub.billers) {
    notes.push(`${sub.billers.join(" and ")} ${sub.billers.length === 1 ? "combines" : "combine"} apps, storage and media under one name. ` +
      "The cost is a typical month and may include one-time purchases.");
  }
  if (sub.latest_amount !== null) notes.push(`The latest charge was ${money.format(sub.latest_amount)}. Costs use the typical charge.`);
  if (!sub.active) notes.push("No recent charge, so it may be cancelled. Not counted in the totals.");
  return notes.join(" ");
}

function buildRow(sub, i) {
  const row = document.createElement("tr");
  row.classList.toggle("inactive", !sub.active);
  row.style.setProperty("--order", Math.min(i, 12));
  const cell = (label, text, className) => {
    const node = element("td", text, className);
    node.dataset.label = label; // shown on narrow screens, which hide the header row
    return node;
  };

  const service = document.createElement("td");
  service.append(nameElement(sub.name));
  const note = noteFor(sub);
  if (note) service.append(element("span", note, "note"));
  const charge = cell("Charge", money.format(sub.amount), "num");
  charge.append(element("span", frequencies[sub.frequency], "note"));

  row.append(
    service,
    element("td", money.format(sub.monthly_cost), `num cost ${costLevel(sub.monthly_cost)}`),
    charge,
    cell("Times charged", sub.charges.length, "num"),
    cell("Total paid", money.format(sub.total_paid), "num"),
    cell("Last charge", formatDate(sub.last_charge), "last"),
    cell("Next charge", formatDate(sub.next_charge)),
  );
  return row;
}

const sortValue = (sub) => (sort.key === "count" ? sub.charges.length : sub[sort.key]);

function showRows() {
  const rows = [...current.results.subscriptions].sort((a, b) => {
    const [x, y] = [sortValue(a), sortValue(b)];
    if (x === null || y === null) return (x === null) - (y === null); // no date: always last
    const order = typeof x === "string" ? x.localeCompare(y) : x - y;
    return (sort.down ? -order : order) || a.name.localeCompare(b.name);
  });
  $("rows").replaceChildren(...rows.map(buildRow));
  for (const button of document.querySelectorAll("[data-sort]")) {
    const on = button.dataset.sort === sort.key;
    const heading = button.closest("th");
    if (on) heading.setAttribute("aria-sort", sort.down ? "descending" : "ascending");
    else heading.removeAttribute("aria-sort");
  }
  $("sort").value = sort.key;
}

// Names start at A and dates at the soonest. Amounts start with the largest.
const startsDown = (key) => !["name", "next_charge"].includes(key);

for (const button of document.querySelectorAll("[data-sort]")) {
  button.addEventListener("click", () => {
    const { sort: key } = button.dataset;
    sort = { key, down: key === sort.key ? !sort.down : startsDown(key) };
    showRows();
  });
}
$("sort").addEventListener("change", () => {
  sort = { key: $("sort").value, down: startsDown($("sort").value) };
  showRows();
});

function showOthers() {
  const { others } = current.results;
  $("other-rows").replaceChildren(...others.slice(0, shown).map((charge) => {
    const row = document.createElement("li");
    row.append(nameElement(charge.name), element("span", formatDate(charge.day), "when"), element("span", money.format(charge.amount), "num"));
    return row;
  }));
  $("more").hidden = others.length <= shown;
}
$("more").addEventListener("click", () => {
  const first = shown;
  shown += SHOWN;
  showOthers();
  const next = $("other-rows").children[first];
  next.tabIndex = -1;
  next.focus();
});

$("currency").addEventListener("change", showResults);
$("file-currency").addEventListener("change", () => {
  $("currency").value = $("file-currency").value; // start from the file's own prices again
  showResults();
});
$("fix-columns").addEventListener("click", () => openPicker("Change which column is which, then show the subscriptions again."));

function reset() {
  latestUpload++;
  current = null;
  sort = { key: "monthly_cost", down: true };
  $("results").hidden = $("picker").hidden = true;
  $("rows").replaceChildren();
  $("other-rows").replaceChildren();
  drop.classList.remove("busy");
  $("drop-title").textContent = PROMPT;
  setStatus("");
}
for (const button of document.querySelectorAll(".start-over")) {
  button.addEventListener("click", () => {
    reset();
    setStatus("Cleared. Choose a new file whenever you like.");
    scrollTo(0, 0);
    input.focus({ preventScroll: true });
  });
}

// ---- Upload ----

// An Error is written for the visitor, unlike a TypeError.
const messageFor = (error) => (error.name === "Error" ? error.message : "Something went wrong while reading the file.");

async function upload(file) {
  reset();
  const id = latestUpload;
  if (!file.size) return setStatus("That file is empty. Choose the CSV you exported from your bank.", true);
  if (file.size > MAX_BYTES) return setStatus("That file is larger than 10 MB. Export a shorter date range.", true);
  setStatus(`Reading ${file.name}…`);
  drop.classList.add("busy");

  try {
    const buffer = await file.arrayBuffer();
    await new Promise((done) => setTimeout(done)); // let the message above appear first
    if (id !== latestUpload) return; // a newer file replaced this one
    const table = csv.readTable(buffer);
    current = { name: file.name, table, mapping: table.mapping };
    $("file-currency").value = $("currency").value = table.currency || "USD";
    if (table.certain) useMapping(table.mapping);
    else {
      setStatus("");
      openPicker(isComplete(table.mapping)
        ? `Check that these are the right columns in ${file.name}.`
        : `Your bank names its columns differently. Choose which is which in ${file.name}.`);
    }
  } catch (error) {
    if (id !== latestUpload) return;
    reset();
    setStatus(messageFor(error), true);
  } finally {
    if (id === latestUpload) drop.classList.remove("busy");
  }
}

input.addEventListener("change", () => {
  if (input.files[0]) upload(input.files[0]);
  input.value = ""; // so the same file can be chosen again
});

// Listen on the window: a file dropped outside the box would otherwise navigate away.
window.addEventListener("dragover", (event) => {
  event.preventDefault();
  drop.classList.add("over");
});
window.addEventListener("dragleave", (event) => {
  if (!event.relatedTarget) drop.classList.remove("over");
});
window.addEventListener("drop", (event) => {
  event.preventDefault();
  drop.classList.remove("over");
  const file = event.dataTransfer.files[0];
  if (file) upload(file);
});

// This site used to offer accounts. Remove what they left in this browser.
try {
  localStorage.removeItem("sb-qgkhizwcerltqtkjoqdj-auth-token");
  localStorage.removeItem("subscription-tracker:subscriptions");
} catch { /* storage is blocked, so nothing was saved */ }
