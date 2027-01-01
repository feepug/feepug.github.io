const $ = (id) => document.getElementById(id);
const drop = $("drop");
const input = $("file");

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const formatDate = (iso) => (iso ? day.format(new Date(iso)) : "—");
const frequencies = { monthly: "Monthly", annual: "Annual", varies: "Varies" };

const PROMPT = "Choose or drop a CSV";
const MAX_BYTES = 10 * 1024 * 1024; // the same limit as main.py
let latestUpload = 0;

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
  if (monthly > 50) return "high";
  return monthly >= 20 ? "mid" : "low";
}

// Merchant names come from the uploaded file, so they are only ever set as text.
function element(tag, text, className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function buildRow(sub) {
  const row = document.createElement("tr");
  row.classList.toggle("inactive", !sub.active);

  const service = document.createElement("td");
  service.append(element("span", sub.name, "name"));
  if (sub.note) service.append(element("span", sub.note, "note"));

  row.append(
    service,
    element("td", money.format(sub.monthly_cost), `num cost ${costLevel(sub.monthly_cost)}`),
    element("td", money.format(sub.annual_cost), "num"),
    element("td", frequencies[sub.frequency]),
    element("td", formatDate(sub.last_charge), "last"),
    element("td", formatDate(sub.next_charge)),
  );
  // Narrow screens hide the header row and show these labels instead.
  ["", "", "Annual", "Frequency", "Last charge", "Next charge"].forEach((label, i) => {
    if (label) row.children[i].dataset.label = label;
  });
  return row;
}

function render(data) {
  const count = data.subscriptions.length;
  $("total-monthly").textContent = money.format(data.total_monthly);
  $("total-annual").textContent = money.format(data.total_annual);

  $("skipped").textContent = data.skipped_rows === 1
    ? "1 unreadable row was skipped." : `${data.skipped_rows} unreadable rows were skipped.`;
  $("skipped").hidden = !data.skipped_rows;

  $("rows").replaceChildren(...data.subscriptions.map(buildRow));
  [...$("rows").children].forEach((row, i) => row.style.setProperty("--order", Math.min(i, 12)));
  $("table-wrap").hidden = count === 0;
  $("empty").hidden = count > 0;
  $("results").hidden = false;
}

async function analyzeOnServer(file) {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "text/csv" },
    body: file,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || "Something went wrong while reading the file.");
  return data;
}

// The published site has no server: detector.js reads the file on the visitor's device.
const analyze = window.analyzeFile || analyzeOnServer;

async function upload(file) {
  const id = ++latestUpload;
  $("results").hidden = true;
  drop.classList.remove("busy");
  $("drop-title").textContent = PROMPT;
  if (!file.size) return setStatus("That file is empty. Choose the CSV you exported from your bank.", true);
  if (file.size > MAX_BYTES) return setStatus("That file is larger than 10 MB. Export a shorter date range.", true);
  setStatus(`Reading ${file.name}…`);
  drop.classList.add("busy");

  try {
    const data = await analyze(file);
    if (id !== latestUpload) return; // a newer file replaced this one
    render(data);
    window.onResults?.(data); // save.js, on the published site with accounts
    const count = data.subscriptions.length;
    $("summary").textContent = count
      ? `Found ${count} ${count === 1 ? "subscription" : "subscriptions"} in ${file.name}.` : "";
    $("summary").hidden = !count;
    setStatus("");
    $("drop-title").textContent = `Replace ${file.name}`;
    $("results").scrollIntoView();
  } catch (error) {
    if (id !== latestUpload) return;
    const expected = error.name === "Error"; // written for the visitor, unlike a TypeError
    const fallback = analyze === analyzeOnServer
      ? "Couldn't reach the server. Check that it is still running, then try again."
      : "Something went wrong while reading the file.";
    setStatus(expected ? error.message : fallback, true);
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
