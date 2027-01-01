// Reads any bank's CSV on the visitor's device. Nothing here sends data anywhere.
//   readTable(buffer)            the rows, plus a guess at which column is which
//   readCharges(table, mapping)  the money spent, as { date, description, category, amount }
// Errors thrown with new Error() are written for the visitor and shown as they are.
(() => {
const MAX_ROWS = 25000, MAX_COLUMNS = 100, MAX_TEXT = 200, MAX_AMOUNT = 1e9, MAX_FIELD = 131072;
const SAMPLE = 200, DAY = 86400000;

// ---------------------------------------------------------------- Column names

// Compared after plain(): lower case, no accents, quotes or punctuation. The first match wins.
const COLUMNS = {
  date: ["transaction date", "trans date", "date", "purchase date", "post date", "posted date", "posting date",
    "booking date", "value date", "completed date", "started date", "date time", "timestamp",
    "תאריך עסקה", "תאריך העסקה", "תאריך רכישה", "תאריך", "תאריך פעולה", "תאריך ערך", "תאריך חיוב",
    "buchungstag", "buchungsdatum", "datum", "valutadatum", "date operation", "date de l operation", "date d operation",
    "fecha", "fecha operacion", "fecha de operacion", "data", "data operazione", "data contabile", "data mov"],
  description: ["description", "merchant", "merchant name", "payee", "name", "transaction description",
    "original description", "appears on your statement as", "details", "transaction details", "narrative", "counter party",
    "counterparty", "memo",
    "שם בית העסק", "שם בית עסק", "בית עסק", "בית העסק", "שם העסק", "תיאור", "תאור", "התיאור", "התאור",
    "תיאור פעולה", "תיאור הפעולה", "תיאור התנועה", "פרטים", "הפעולה",
    "beguenstigter zahlungspflichtiger", "begunstigter zahlungspflichtiger", "auftraggeber empfanger", "empfanger",
    "zahlungsempfanger", "verwendungszweck", "buchungstext", "beschreibung", "libelle", "libelle operation",
    "concepto", "descripcion", "comercio", "descrizione", "causale", "descricao", "omschrijving", "naam omschrijving"],
  amount: ["amount", "transaction amount", "charge amount", "billing amount",
    "סכום חיוב", "סכום החיוב", "סכום לחיוב", "סכום", "סכום בשח", "סכום עסקה", "סכום העסקה", "סכום עסקה מקורי",
    "betrag", "umsatz", "montant", "importe", "cantidad", "importo", "valor", "bedrag"],
  debit: ["debit", "debit amount", "charges", "withdrawals", "withdrawal", "paid out", "money out", "חובה", "בחובה",
    "soll", "debito", "cargo", "cargos", "addebiti", "dare"],
  credit: ["credit", "credit amount", "credits", "deposits", "deposit", "paid in", "money in", "זכות", "בזכות",
    "haben", "credito", "abono", "abonos", "accrediti", "avere"],
  category: ["category", "merchant category", "ענף", "קטגוריה", "kategorie", "categorie", "categoria"],
  type: ["type", "transaction type", "סוג עסקה", "סוג העסקה"],
  currency: ["currency", "currency code", "מטבע חיוב", "מטבע", "wahrung", "devise", "moneda", "divisa", "valuta"],
};
const CODES = { USD: "USD", EUR: "EUR", GBP: "GBP", ILS: "ILS", NIS: "ILS", CAD: "CAD", AUD: "AUD", CHF: "CHF", JPY: "JPY", INR: "INR", BRL: "BRL" };
const SYMBOLS = { "₪": "ILS", "€": "EUR", "£": "GBP", "¥": "JPY", "₹": "INR" };

const plain = (text) => text.normalize("NFD").replace(/\p{M}|["'`’׳״]/gu, "").toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
// "Amount (USD)" and "Betrag in EUR" are still amount and betrag.
const withoutCurrency = (name) => name.replace(/ (?:in )?(?:usd|eur|gbp|ils|nis|cad|aud|chf|jpy|inr|brl)$/, "");

function matchNames(row) {
  const names = row.map(plain);
  const found = {};
  for (const [field, options] of Object.entries(COLUMNS)) {
    for (const list of [names, names.map(withoutCurrency)]) {
      const option = options.find((name) => list.includes(name));
      if (option && !(field in found)) found[field] = list.indexOf(option);
    }
  }
  return found;
}
const complete = (cols) => "date" in cols && "description" in cols && ("amount" in cols || "debit" in cols);

// ---------------------------------------------------------------- Bytes to text

function decode(buffer) {
  const bytes = new Uint8Array(buffer);
  const starts = (...values) => values.every((value, i) => bytes[i] === value);
  if (starts(0x50, 0x4b) || starts(0xd0, 0xcf, 0x11, 0xe0)) {
    throw new Error("That's an Excel file. Open it, choose Save as, pick CSV, and upload the new file.");
  }
  if (starts(0x25, 0x50, 0x44, 0x46)) throw new Error("That's a PDF. Download your transactions as CSV instead.");
  if (starts(0xff, 0xfe)) return new TextDecoder("utf-16le").decode(bytes);
  if (starts(0xfe, 0xff)) return new TextDecoder("utf-16be").decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    // Older files use one byte per letter. The same bytes are Hebrew letters in one set and
    // accented ones in the other, and only Hebrew has many of them side by side.
    let high = 0, paired = 0;
    for (let i = 0; i < bytes.length; i++) {
      if (bytes[i] < 0xe0 || bytes[i] > 0xfa) continue;
      high++;
      if (bytes[i + 1] >= 0xe0 && bytes[i + 1] <= 0xfa) paired++;
    }
    return new TextDecoder(paired * 2 > high ? "windows-1255" : "windows-1252").decode(bytes);
  }
}

// Returns rows of cells, or null if a cell is too long to be real.
function parseRows(text, delimiter) {
  const rows = [], end = text.length;
  const ends = (at) => at >= end || text[at] === delimiter || text[at] === "\n" || text[at] === "\r";
  let row = [], at = 0;
  while (at < end) {
    let cell = "";
    const start = at;
    if (text[at] === '"') {
      let closed = false, lines = 0;
      for (at++; at < end; at++) {
        if (text[at] === "\n" && ++lines > 5) break;
        if (text[at] !== '"') cell += text[at];
        else if (ends(at + 1)) { closed = true; at++; break; }
        else { // "" is an escaped quote, and a lone one inside a name is kept: בע"מ
          if (text[at + 1] === '"') at++;
          cell += '"';
        }
        if (cell.length > MAX_FIELD) return null;
      }
      if (!closed) { // the quote was never closed, so read it as an ordinary character
        cell = "";
        at = start;
      }
    }
    if (at === start) {
      while (!ends(at)) at++;
      cell = text.slice(start, at);
      if (cell.length > MAX_FIELD) return null;
    }
    row.push(cell);
    if (text[at] === delimiter && at < end) {
      at++;
      if (at < end) continue;
      row.push("");
    } else if (text[at] === "\r" && text[at + 1] === "\n") at += 2;
    else at++;
    rows.push(row);
    row = [];
  }
  return rows;
}

// ---------------------------------------------------------------- Numbers

const INVISIBLE = /[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069\ufeff]/g;

// The digits of an amount and its sign, or null if the text is not one amount.
function amountParts(text) {
  const clean = text.replace(INVISIBLE, "").replace(/[\u2212\u2012\u2013]/g, "-").trim();
  const runs = clean.match(/\d(?:[\d.,'’\s]*\d)?/g);
  if (!runs || runs.length !== 1) return null;
  const rest = clean.replace(runs[0], "");
  if (rest.replace(/[^\p{L}]/gu, "").length > 4 || /[/:%#*]/.test(rest)) return null;
  const leading = /(?:^|[^\p{L}])[.,]$/u.test(clean.slice(0, clean.indexOf(runs[0]))); // .99
  return {
    digits: (leading ? "0." : "") + runs[0].replace(/['’\s]/g, ""),
    negative: /[-(]/.test(rest) || /\bCR\b/i.test(rest),
  };
}

// "." or "," when this number shows which one starts the cents, or null: 1,234 could be either.
function decimalMark(digits) {
  const dot = digits.lastIndexOf("."), comma = digits.lastIndexOf(",");
  if (dot < 0 && comma < 0) return null;
  if (dot >= 0 && comma >= 0) return dot > comma ? "." : ",";
  const [mark, other] = dot >= 0 ? [".", ","] : [",", "."];
  const parts = digits.split(mark);
  if (parts.length > 2) return other;
  return parts[1].length === 3 && parts[0] !== "0" ? null : mark;
}

// Settles numbers like 1,234 by looking at the rest of their column.
function columnMark(texts) {
  let dots = 0, commas = 0;
  for (const text of texts) {
    const parts = amountParts(text);
    const mark = parts && decimalMark(parts.digits);
    if (mark === ".") dots++;
    if (mark === ",") commas++;
  }
  return commas > dots ? "," : ".";
}

function toNumber(text, mark) {
  const parts = amountParts(text);
  if (!parts) return null;
  const decimal = decimalMark(parts.digits) || mark;
  const [whole, cents = "", extra] = parts.digits.split(decimal);
  const groups = whole.split(decimal === "." ? "," : ".");
  if (extra !== undefined || /\D/.test(cents)) return null;
  if (groups.slice(1).some((group) => group.length < 2 || group.length > 3)) return null;
  const value = Number(`${groups.join("")}.${cents || 0}`);
  if (!(value <= MAX_AMOUNT)) return null;
  return parts.negative ? -value : value;
}

// ---------------------------------------------------------------- Dates

// Dates are day numbers since 1970, so gaps are plain subtraction.
function dayNumber(year, month, day) {
  if (year < 100) year += year < 70 ? 2000 : 1900;
  const date = new Date(Date.UTC(year, month - 1, day));
  const real = date.getUTCMonth() === month - 1 && date.getUTCDate() === day && year > 1677 && year < 2262;
  return real ? date.getTime() / DAY : null;
}
const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
const FULL_MONTHS = "january february march april may june july august september october november december".split(" ");
const TIME = "(?:[T\\s,]+\\d{1,2}:\\d{2}.*)?$";
const ISO = new RegExp("^(\\d{4})[-/.](\\d{1,2})[-/.](\\d{1,2})" + TIME);
const COMPACT = /^((?:19|20)\d{2})(\d{2})(\d{2})$/;
const NUMERIC = new RegExp("^(\\d{1,2})[-/.](\\d{1,2})[-/.](\\d{4}|\\d{2})" + TIME);
const DAY_NAME = "^(?:[a-z]{3,9},?\\s+)??";
const MONTH_FIRST = new RegExp(DAY_NAME + "([a-z]{3,9})\\.?[-\\s]+(\\d{1,2})(?:st|nd|rd|th)?[-,\\s]+(\\d{4}|\\d{2})" + TIME, "i");
const DAY_FIRST = new RegExp(DAY_NAME + "(\\d{1,2})(?:st|nd|rd|th)?[-\\s]+([a-z]{3,9})\\.?[-,\\s]+(\\d{4}|\\d{2})" + TIME, "i");
const monthNumber = (name) => {
  const lower = name.toLowerCase();
  if (lower === "sept") return 9;
  return (MONTHS.indexOf(lower) + 1) || (FULL_MONTHS.indexOf(lower) + 1);
};

function parseDate(raw, dayFirst) {
  const text = raw.replace(INVISIBLE, "").trim();
  let m = ISO.exec(text) || COMPACT.exec(text);
  if (m) return dayNumber(+m[1], +m[2], +m[3]);
  if ((m = NUMERIC.exec(text))) {
    const [a, b, year] = [+m[1], +m[2], +m[3]];
    const [month, day] = dayFirst ? [b, a] : [a, b];
    return month > 12 ? dayNumber(year, day, month) : dayNumber(year, month, day);
  }
  if ((m = MONTH_FIRST.exec(text)) && monthNumber(m[1])) return dayNumber(+m[3], monthNumber(m[1]), +m[2]);
  if ((m = DAY_FIRST.exec(text)) && monthNumber(m[2])) return dayNumber(+m[3], monthNumber(m[2]), +m[1]);
  return null;
}

// Is 05/01 the 5th of January or May 1st? Returns { dayFirst, sure }.
function dateOrder(texts, hint) {
  const numeric = texts.map((text) => NUMERIC.exec(text.replace(INVISIBLE, "").trim())).filter(Boolean);
  if (!numeric.length) return { dayFirst: false, sure: true };
  const dayFirst = numeric.filter((m) => +m[1] > 12).length, monthFirst = numeric.filter((m) => +m[2] > 12).length;
  if (dayFirst || monthFirst) return { dayFirst: dayFirst >= monthFirst, sure: true };
  // No day above 12. Dots, a decimal comma and Hebrew all come from places that write the day first.
  if (hint || numeric.every((m) => m[0].includes("."))) return { dayFirst: true, sure: true };
  // Statements are in date order and end before tomorrow: see which reading fits.
  const today = Date.now() / DAY + 1;
  const fits = [true, false].filter((order) => {
    const days = numeric.map((m) => parseDate(m[0], order));
    const steps = days.slice(1).map((day, i) => day - days[i]);
    return days.every((day) => day <= today) && (steps.every((step) => step >= 0) || steps.every((step) => step <= 0));
  });
  if (fits.length === 1) return { dayFirst: fits[0], sure: true };
  return { dayFirst: false, sure: false };
}

// ---------------------------------------------------------------- Columns

const cellOf = (row, index) => (index === undefined ? "" : (row[index] ?? "").trim());

// Guess the columns from what they contain, for files with unknown names or no names at all.
function matchContent(rows, width) {
  const sample = rows.slice(0, SAMPLE), cols = {}, scores = [];
  for (let i = 0; i < width; i++) {
    const cells = sample.map((row) => cellOf(row, i)).filter(Boolean);
    const share = (test) => cells.filter(test).length / (cells.length || 1);
    scores.push({
      filled: cells.length / (sample.length || 1),
      date: share((cell) => parseDate(cell, true) !== null),
      // Long whole numbers are card or reference numbers.
      amount: share((cell) => toNumber(cell, ".") !== null && !/^\d{7,}$/.test(cell)),
      cents: share((cell) => /[.,]\d{1,2}\D*$/.test(cell)),
      letters: cells.reduce((sum, cell) => sum + cell.replace(/[^\p{L}]/gu, "").length, 0) / (cells.length || 1),
      variety: new Set(cells).size / (cells.length || 1),
    });
  }
  const best = (score, skip) => scores.map((s, i) => [skip.includes(i) ? 0 : score(s) * (s.filled || 0), i])
    .reduce((a, b) => (b[0] > a[0] ? b : a), [0, -1]);
  const [dateScore, date] = best((s) => (s.date >= 0.6 ? s.date : 0), []);
  if (dateScore) cols.date = date;
  const [amountScore, amount] = best((s) => (s.amount >= 0.6 && s.date < 0.6 ? s.amount * (1 + s.cents) : 0), [date]);
  if (amountScore) cols.amount = amount;
  const [textScore, text] = best((s) => (s.amount < 0.6 && s.date < 0.6 ? Math.min(s.letters, 20) * (0.2 + s.variety) : 0), [date, amount]);
  if (textScore >= 0.5) cols.description = text;
  return cols;
}

// The usual number of cells in a row, and how many rows have it.
function usualWidth(rows) {
  const counts = new Map();
  for (const row of rows) if (row.length > 1) counts.set(row.length, (counts.get(row.length) || 0) + 1);
  return [...counts].reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0]);
}

function findHeader(rows) {
  for (let i = 0; i < Math.min(25, rows.length); i++) {
    if (rows[i].length <= MAX_COLUMNS && complete(matchNames(rows[i]))) return i;
  }
  return -1;
}

const filled = (row) => row.some((cell) => cell.trim());

function readTable(buffer) {
  let text = decode(buffer);
  if (!text.trim()) throw new Error("That file is empty. Choose the CSV you exported from your bank.");
  if (text.includes("\0")) {
    throw new Error("This doesn't look like a CSV file. Export your transactions as CSV and try again.");
  }
  if (/^\s*<(?:!doctype|html|table|\?xml)/i.test(text)) {
    throw new Error("That's a web page or Excel file, not a CSV. Open it in Excel and save it as CSV.");
  }
  if (Math.max(text.split("\n").length, text.split("\r").length) - 1 > MAX_ROWS) {
    throw new Error("This file has more than 25,000 lines. Export a shorter date range.");
  }
  text = text.replace(/^sep=.\r?\n/i, ""); // a note to Excel, not data

  let best = null;
  for (const delimiter of ",;\t|") {
    const rows = parseRows(text, delimiter)?.filter(filled);
    if (!rows?.length) continue;
    const at = findHeader(rows);
    const [width, count] = usualWidth(rows);
    if (at < 0 && (width < 2 || width > MAX_COLUMNS)) continue;
    const score = at >= 0 ? 1000 : Math.min(width, 20) * count / rows.length
      + 100 * Object.keys(matchContent(rows.filter((row) => row.length === width), width)).length;
    if (!best || score > best.score) best = { score, rows, at, width };
    if (at >= 0) break;
  }
  if (!best) throw new Error("This doesn't look like a CSV file. It should have columns for the date, shop and amount.");

  let { rows, at, width } = best;
  let mapping;
  const named = at >= 0;
  if (named) mapping = matchNames(rows[at]);
  else {
    mapping = matchContent(rows.filter((row) => row.length === width), width);
    // The first full row holds the names, unless it already has a date or an amount in it.
    const first = rows.findIndex((row) => row.length === width);
    const isData = rows[first].some((cell) => parseDate(cell, true) !== null || toNumber(cell, ".") !== null);
    at = isData ? first - 1 : first;
    if (!isData) mapping = { ...mapping, ...matchNames(rows[first]) };
    if ("debit" in mapping) delete mapping.amount;
  }
  const names = named || at >= 0 && rows[at].length === width ? rows[at].map((cell) => cell.replace(INVISIBLE, "").trim()) : [];
  rows = rows.slice(at + 1);
  if (!rows.length) throw new Error("This file has column names but no transactions. Export a longer date range.");

  width = Math.max(names.length, width);
  const table = {
    rows,
    columns: Array.from({ length: width }, (_, i) => ({
      name: names[i] || `Column ${i + 1}`,
      example: (rows.slice(0, SAMPLE).map((row) => cellOf(row, i)).find(Boolean) || "").slice(0, 40),
    })),
    hebrew: /[\u05d0-\u05ea]/.test(text),
    mapping,
  };
  table.currency = findCurrency(table, names);
  const order = orderOf(table, mapping);
  mapping.dayFirst = order.dayFirst;
  table.certain = named && order.sure && readable(table, mapping) >= 0.6;
  return table;
}

function orderOf(table, mapping) {
  const column = (index) => table.rows.map((row) => cellOf(row, index));
  const money = mapping.amount ?? mapping.debit;
  return dateOrder(column(mapping.date), table.hebrew || (money !== undefined && columnMark(column(money)) === ","));
}

// Which currency the file is in, if it says so.
function findCurrency({ rows, mapping, hebrew }, names) {
  const sample = rows.slice(0, SAMPLE), votes = new Map();
  const money = [mapping.amount, mapping.debit].filter((index) => index !== undefined);
  const texts = money.flatMap((index) => [names[index] || "", ...sample.map((row) => cellOf(row, index))]);
  for (const text of [...texts, ...sample.map((row) => cellOf(row, mapping.currency))]) {
    const symbol = Object.keys(SYMBOLS).find((mark) => text.includes(mark));
    const code = /(?<![a-z])[a-z]{3}(?![a-z])/i.exec(text)?.[0].toUpperCase();
    const found = SYMBOLS[symbol] || CODES[code] || (/ש["״']?ח/.test(text) ? "ILS" : text.includes("$") ? "USD" : null);
    if (found) votes.set(found, (votes.get(found) || 0) + 1);
  }
  const [top] = [...votes].sort((a, b) => b[1] - a[1]);
  return top ? top[0] : hebrew ? "ILS" : null;
}

// ---------------------------------------------------------------- Rows to charges

const PURCHASE_TYPE = /\b(?:sale|purchase|debit)\b/i;
const CREDIT_TYPE = /\b(?:payment|credit|refund|return|reversal)\b/i;
const NOT_A_PURCHASE = new RegExp(
  "\\bpayment\\b.*\\bthank you\\b|\\bthank you\\b.*\\bpayment\\b|\\bauto-?pmt\\b" +
  "|^\\s*(?:autopay|online|mobile|automatic) payment\\b|\\binterest charged?\\b|\\blate fee\\b", "i");

function readRows({ rows }, mapping) {
  const marks = {};
  for (const field of ["amount", "debit", "credit"]) {
    if (mapping[field] !== undefined) marks[field] = columnMark(rows.map((row) => cellOf(row, mapping[field])));
  }
  const number = (row, field) => (field in marks ? toNumber(cellOf(row, mapping[field]), marks[field]) : null);
  const text = (row, field) => cellOf(row, mapping[field]).replace(INVISIBLE, "").slice(0, MAX_TEXT);
  return rows.map((row) => ({
    date: parseDate(cellOf(row, mapping.date), mapping.dayFirst),
    description: text(row, "description"), category: text(row, "category"), type: text(row, "type"),
    amount: number(row, "amount"), debit: number(row, "debit"), credit: number(row, "credit"),
  }));
}
const isReadable = (r) => r.date !== null && r.description && [r.amount, r.debit, r.credit].some((value) => value !== null);

// The share of rows this choice of columns can read, from 0 to 1.
function readable(table, mapping) {
  const rows = readRows({ rows: table.rows.slice(0, SAMPLE) }, mapping);
  return rows.filter(isReadable).length / rows.length;
}

function readCharges(table, mapping) {
  let rows = readRows(table, mapping);
  if (mapping.amount === undefined) {
    const flip = rows.filter((r) => r.debit < 0).length > rows.filter((r) => r.debit > 0).length;
    for (const r of rows) {
      const debit = flip && r.debit !== null ? -r.debit : r.debit;
      r.amount = debit || (r.credit === null ? null : -Math.abs(r.credit)); // 0.00 can fill the unused column
    }
  }
  const stats = { rows: rows.length };
  rows = rows.filter((r) => r.date !== null && r.amount !== null && r.description);
  stats.skipped_rows = stats.rows - rows.length;
  if (!rows.length) throw new Error("None of the rows could be read with these columns. Check your choices below.");
  let last = -Infinity;
  for (const r of rows) last = Math.max(last, r.date);

  // Banks disagree on whether a purchase is 49.90 or -49.90. Most rows are purchases.
  if (mapping.amount !== undefined) {
    let purchases = rows.filter((r) => PURCHASE_TYPE.test(r.type));
    if (!purchases.length) purchases = rows.filter((r) => !NOT_A_PURCHASE.test(r.description));
    const negatives = purchases.filter((r) => r.amount < 0).length;
    if (negatives > purchases.filter((r) => r.amount > 0).length) for (const r of rows) r.amount = -r.amount;
  }
  const charges = rows.filter((r) => r.amount > 0 && !CREDIT_TYPE.test(r.type) && !NOT_A_PURCHASE.test(r.description))
    .map(({ date, description, category, amount }) => ({ date, description, category, amount }));
  return { charges: charges.sort((a, b) => a.date - b.date), last, ...stats };
}

globalThis.csv = { readTable, readCharges, readRows };
})();
