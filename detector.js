const SERVICES = [{"name": "Netflix", "aliases": ["NETFLIX"], "frequency": "monthly"}, {"name": "Spotify", "aliases": ["SPOTIFY"], "frequency": "monthly", "annual_min": 60}, {"name": "Apple Music", "aliases": ["APPLE MUSIC"], "frequency": "monthly", "annual_min": 60}, {"name": "Apple TV+", "aliases": ["APPLE TV", "APPLE TV+"], "frequency": "monthly", "annual_min": 60}, {"name": "Apple One", "aliases": ["APPLE ONE"], "frequency": "monthly"}, {"name": "iCloud+", "aliases": ["ICLOUD", "ICLOUD+"], "frequency": "monthly"}, {"name": "Google One", "aliases": ["GOOGLE ONE", "GOOGLE STORAGE"], "frequency": "monthly", "annual_min": 29}, {"name": "Google Workspace", "aliases": ["GOOGLE WORKSPACE", "GSUITE", "GOOGLE GSUITE"], "frequency": "monthly"}, {"name": "YouTube Premium", "aliases": ["YOUTUBE PREMIUM", "YOUTUBEPREMIUM", "YOUTUBE"], "frequency": "monthly", "annual_min": 75}, {"name": "YouTube TV", "aliases": ["YOUTUBE TV", "YOUTUBETV"], "frequency": "monthly"}, {"name": "Disney+", "aliases": ["DISNEY PLUS", "DISNEYPLUS", "DISNEY+"], "frequency": "monthly", "annual_min": 70}, {"name": "Hulu", "aliases": ["HULU"], "frequency": "monthly", "annual_min": 100}, {"name": "Max (HBO)", "aliases": ["HBO MAX", "HBOMAX", "HBO", "MAX.COM"], "frequency": "monthly", "annual_min": 90}, {"name": "Paramount+", "aliases": ["PARAMOUNT PLUS", "PARAMOUNT+", "PARAMOUNTPLUS"], "frequency": "monthly", "annual_min": 50}, {"name": "Peacock", "aliases": ["PEACOCK", "PEACOCK TV", "PEACOCKTV"], "frequency": "monthly", "annual_min": 50}, {"name": "Crunchyroll", "aliases": ["CRUNCHYROLL"], "frequency": "monthly", "annual_min": 60}, {"name": "Amazon Prime", "aliases": ["AMAZON PRIME", "AMZN PRIME", "PRIME MEMBERSHIP"], "frequency": "annual", "annual_min": 60}, {"name": "Prime Video", "aliases": ["PRIME VIDEO", "AMAZON PRIME VIDEO"], "frequency": "monthly"}, {"name": "Kindle Unlimited", "aliases": ["KINDLE UNLTD", "KINDLE UNLIMITED"], "frequency": "monthly", "annual_min": 100}, {"name": "Audible", "aliases": ["AUDIBLE"], "frequency": "monthly", "annual_min": 100}, {"name": "SiriusXM", "aliases": ["SIRIUSXM", "SIRIUS XM", "SXM"], "frequency": "monthly", "annual_min": 80}, {"name": "Pandora", "aliases": ["PANDORA MUSIC", "PANDORA PREMIUM", "PANDORA PLUS"], "frequency": "monthly", "annual_min": 45}, {"name": "Tidal", "aliases": ["TIDAL MUSIC", "TIDAL"], "frequency": "monthly"}, {"name": "Xbox Game Pass", "aliases": ["XBOX", "GAME PASS"], "frequency": "monthly"}, {"name": "PlayStation Plus", "aliases": ["PLAYSTATION PLUS", "PLAYSTATION NETWORK", "PLAYSTATIONNETWORK"], "frequency": "monthly"}, {"name": "Nintendo Switch Online", "aliases": ["NINTENDO SWITCH ONLINE"], "frequency": "annual", "annual_min": 19}, {"name": "Discord Nitro", "aliases": ["DISCORD", "DISCORD NITRO"], "frequency": "monthly", "annual_min": 29}, {"name": "Twitch", "aliases": ["TWITCH", "TWITCHINTERACTIVE"], "frequency": "monthly"}, {"name": "Adobe", "aliases": ["ADOBE"], "frequency": "monthly", "annual_min": 100}, {"name": "Microsoft 365", "aliases": ["MICROSOFT 365", "OFFICE 365", "MICROSOFT OFFICE"], "frequency": "annual", "annual_min": 60}, {"name": "Dropbox", "aliases": ["DROPBOX"], "frequency": "monthly", "annual_min": 100}, {"name": "Canva", "aliases": ["CANVA"], "frequency": "monthly", "annual_min": 100}, {"name": "Figma", "aliases": ["FIGMA"], "frequency": "monthly", "annual_min": 140}, {"name": "Notion", "aliases": ["NOTION", "NOTION LABS"], "frequency": "monthly", "annual_min": 90}, {"name": "Slack", "aliases": ["SLACK"], "frequency": "monthly", "annual_min": 80}, {"name": "Zoom", "aliases": ["ZOOM.US", "ZOOM.COM", "ZOOM VIDEO"], "frequency": "monthly", "annual_min": 100}, {"name": "GitHub", "aliases": ["GITHUB"], "frequency": "monthly", "annual_min": 40}, {"name": "ChatGPT (OpenAI)", "aliases": ["CHATGPT", "OPENAI"], "frequency": "monthly"}, {"name": "Claude (Anthropic)", "aliases": ["CLAUDE.AI", "ANTHROPIC"], "frequency": "monthly"}, {"name": "Grammarly", "aliases": ["GRAMMARLY"], "frequency": "annual", "annual_min": 100}, {"name": "Evernote", "aliases": ["EVERNOTE"], "frequency": "monthly", "annual_min": 70}, {"name": "1Password", "aliases": ["1PASSWORD"], "frequency": "annual", "annual_min": 30}, {"name": "LastPass", "aliases": ["LASTPASS"], "frequency": "annual", "annual_min": 30}, {"name": "NordVPN", "aliases": ["NORDVPN", "NORD VPN"], "frequency": "annual", "annual_min": 40}, {"name": "ExpressVPN", "aliases": ["EXPRESSVPN", "EXPRESS VPN"], "frequency": "annual", "annual_min": 60}, {"name": "Norton", "aliases": ["NORTON", "NORTONLIFELOCK"], "frequency": "annual", "annual_min": 30}, {"name": "Squarespace", "aliases": ["SQUARESPACE", "SQSP"], "frequency": "monthly", "annual_min": 100}, {"name": "Wix", "aliases": ["WIX", "WIX.COM"], "frequency": "monthly", "annual_min": 100}, {"name": "LinkedIn Premium", "aliases": ["LINKEDIN"], "frequency": "monthly", "annual_min": 200}, {"name": "New York Times", "aliases": ["NYTIMES", "NEW YORK TIMES", "NYT"], "frequency": "monthly", "annual_min": 60}, {"name": "Wall Street Journal", "aliases": ["WSJ", "WALL STREET JOURNAL", "DJ WSJ"], "frequency": "monthly", "annual_min": 90}, {"name": "Washington Post", "aliases": ["WASHINGTON POST", "WASHPOST"], "frequency": "monthly", "annual_min": 35}, {"name": "The Economist", "aliases": ["ECONOMIST", "THE ECONOMIST"], "frequency": "monthly", "annual_min": 90}, {"name": "Medium", "aliases": ["MEDIUM.COM", "MEDIUM CORPORATION", "MEDIUM MONTHLY", "MEDIUM ANNUAL"], "frequency": "monthly", "annual_min": 45}, {"name": "Patreon", "aliases": ["PATREON"], "frequency": "monthly"}, {"name": "Duolingo", "aliases": ["DUOLINGO"], "frequency": "annual", "annual_min": 45}, {"name": "Headspace", "aliases": ["HEADSPACE"], "frequency": "annual", "annual_min": 50}, {"name": "Calm", "aliases": ["CALM.COM", "CALM APP"], "frequency": "annual", "annual_min": 40}, {"name": "Strava", "aliases": ["STRAVA"], "frequency": "annual", "annual_min": 50}, {"name": "Peloton", "aliases": ["PELOTON", "ONEPELOTON"], "frequency": "monthly"}, {"name": "Planet Fitness", "aliases": ["PLANET FITNESS", "PLANET FIT", "PLANETFITNESS"], "frequency": "monthly"}, {"name": "Instacart+", "aliases": ["INSTACART MEMBERSHIP", "INSTACART+", "INSTACART SUBSCRIPTION"], "frequency": "annual", "annual_min": 79}, {"name": "DoorDash DashPass", "aliases": ["DASHPASS", "DOORDASH DASHPASS"], "frequency": "monthly", "annual_min": 90}, {"name": "Uber One", "aliases": ["UBER ONE"], "frequency": "monthly", "annual_min": 90}, {"name": "Walmart+", "aliases": ["WALMART+", "WALMART PLUS", "WMT PLUS"], "frequency": "monthly", "annual_min": 90}, {"name": "Costco Membership", "aliases": ["COSTCO MEMBERSHIP", "COSTCO ANNUAL RENEWAL"], "frequency": "annual", "annual_min": 60}, {"name": "HelloFresh", "aliases": ["HELLOFRESH", "HELLO FRESH"], "frequency": "monthly"}];
// Finds subscriptions in the charges that csv.js read, on the visitor's device.
//   findSubscriptions(charges, last, scale)
// build_site.py puts the service catalog above this code as SERVICES. Its prices are in dollars;
// scale says how many units of the file's currency are worth about one.
(() => {
const TOLERANCE = 0.15, MIN_CHARGES = 3, DAY = 86400000;
const WINDOWS = { monthly: [25, 35], quarterly: [80, 100], annual: [350, 380] };
const MONTHS_BETWEEN = { monthly: 1, quarterly: 3, annual: 12 };
const BUNDLE_NAME = "Apple / Google (multiple subscriptions)";

const iso = (day) => new Date(day * DAY).toISOString().slice(0, 10);

function addMonths(day, months) {
  const date = new Date(day * DAY);
  const [year, month] = [date.getUTCFullYear(), date.getUTCMonth() + months];
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return Date.UTC(year, month, Math.min(date.getUTCDate(), last)) / DAY;
}

// ---------------------------------------------------------- Merchant matching

const BUNDLE = /\b(?<apple>(APPLE|ITUNES)\s*\.?\s*COM\s*\/?\s*BILL)\b|\bGOOGLE\s*\*?\s*(GOOGLE\s*)?PLAY\b/;
const PROCESSOR = /^(PAYPAL|PP|SQ|SP|PY|FS|CKO|IN|PADDLE(\.NET)?|STRIPE)\s*\*\s*/;
const PHONE = /\+?\b(1[-. ])?\(?\d{3}\)?[-. ]\d{3}[-. ]?\d{4}\b|\b\d{3}-[A-Z]{7}\b/g;
// What banks add around the shop's name: "CARD PAYMENT TO", "XXXX1234" and the date of the charge.
const PREFIX = /^(?:(?:recurring|card|pos|debit|credit|visa|mastercard|contactless|online|international)\s+)*(?:(?:purchase|payment|transaction)(?:\s+(?:to|at|from))?|direct debit(?:\s+to)?)[\s:-]+(?=\S)/i;
const CARD = /\b(?:card|visa|mastercard|debit|karte)\s*(?:ending|no|nr)?\.?\s*(?:in\s*)?[x*•.#]*\s*\d{4}\b|(?:\bx|[*•])[x*•]+\s*\d{2,}/gi;
const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)";
const DATE = new RegExp("\\b\\d{1,2}[/.-]\\d{1,2}(?:[/.-](?:\\d{4}|\\d{2}))?\\b|\\b\\d{4}-\\d{2}-\\d{2}\\b" +
  `|\\b\\d{1,2}[ -]?${MONTH}(?:[ -]?(?:\\d{4}|\\d{2}))?\\b|\\b${MONTH}[ -]?\\d{1,2}(?:,? \\d{4})?\\s*$`, "gi");
const NOISE = new Set(("INC LLC LTD CORP COM NET WWW HTTP HTTPS ONLINE BILL BILLING " +
  "RECURRING AUTOPAY SUBSCRIPTION GMBH PLC REF TXN בעמ").split(" "));
const LOCATIONS = new Set(("US USA AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT " +
  "NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC").split(" "));
const EXCLUDED_CATEGORY = new RegExp("\\b(grocer(y|ies)|supermarkets?|gas(?!\\s*(&|and)\\s*electric)|gasoline|fuel" +
  "|restaurants?|dining|food|coffee)\\b", "i");
const EXCLUDED_MERCHANT = new RegExp(
  "^TST\\s*\\*|\\b(GROCERY|GROCERIES|GROCER|SUPERMARKET|FOODS|WHOLEFDS|TRADER JOE'?S?|SAFEWAY|KROGER" +
  "|ALDI|COSTCO|WAL-?MART|TARGET|PUBLIX|WEGMANS|ALBERTSONS|FOOD LION|H-E-B|SPROUTS" +
  "|SHELL|CHEVRON|EXXON(MOBIL)?|MOBIL|BP|ARCO|TEXACO|SUNOCO|SPEEDWAY|VALERO|CITGO|WAWA" +
  "|7-ELEVEN|GAS STATION|FUEL|RESTAURANT|CAFE|COFFEE|PIZZA|PIZZERIA|GRILL|DELI|BAKERY|DINER" +
  "|SUSHI|TAQUERIA|MCDONALD'?S?|STARBUCKS|CHIPOTLE|SUBWAY|DUNKIN|PANERA|CHICK-FIL-A|TACO BELL" +
  "|WENDY'?S|BURGER KING|DOORDASH|GRUBHUB|UBER\\s*\\*?\\s*EATS" +
  "|TESCO|SAINSBURY'?S|ASDA|MORRISONS|LIDL|REWE|EDEKA|CARREFOUR|AUCHAN|MERCADONA|ALBERT HEIJN|DELIVEROO|WOLT)\\b");
// \b only knows Latin letters, so Hebrew words are matched from their first letter instead.
const EXCLUDED_HEBREW = /(?<!\p{L})(?:שופרסל|רמי לוי|ויקטורי|יוחננוף|יינות ביתן|טיב טעם|סופר|מכולת|מאפי|מסעד|קפה|פיצה|דלק|סונול|דור אלון|פז(?!\p{L})|מקדונלד|וולט|תן ביס|מזון)/u;

const words = (text) => text.split(/\s+/).filter(Boolean);
// Hebrew puts quote marks inside words, as in בע"מ, so they are removed and not split on.
const tokens = (text) => words(text.toUpperCase().replace(/(?<=[א-ת])["'׳״](?=[א-ת])/g, "").replace(/[^\p{L}\p{M}\p{N}+&']+/gu, " "));

// The shop's name as the bank wrote it, without card numbers and dates.
function tidy(description) {
  const text = words(description.replace(PREFIX, "").replace(CARD, " ").replace(DATE, " ")).join(" ").replace(/^[\s,;:*-]+|[\s,;:*-]+$/g, "");
  return /\p{L}/u.test(text) ? text : words(description).join(" ");
}

function normalizeMerchant(description) {
  let text = tidy(description).toUpperCase().replace(PROCESSOR, "").replace(PHONE, " ");
  const star = text.indexOf("*");
  // The part after * is often a reference, such as *2K4LM81Q0.
  if (star >= 0 && text.slice(0, star).trim() && /\d/.test(text.slice(star + 1))) text = text.slice(0, star);
  const all = tokens(text);
  // Digits are store numbers and references, except in a leading word (24 HOUR FITNESS).
  const kept = all.filter((word, i) => !NOISE.has(word) && (i === 0 || !/\d/.test(word)));
  while (kept.length > 1 && LOCATIONS.has(kept.at(-1))) kept.pop();
  return kept.join(" ") || all.join(" ") || description.toUpperCase().trim();
}

// Longest first, so YOUTUBE TV wins over YOUTUBE.
const CATALOG = SERVICES.flatMap((service) => service.aliases.map((alias) => [` ${tokens(alias).join(" ")} `, service]))
  .sort((a, b) => b[0].length - a[0].length);

function matchService(description) {
  const text = ` ${tokens(description).join(" ")} `;
  return CATALOG.find(([alias]) => text.includes(alias))?.[1];
}

// ------------------------------------------------------------------ Detection

const ascending = (values) => [...values].sort((a, b) => a - b);
function median(values) {
  const sorted = ascending(values), half = sorted.length >> 1;
  return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
}
const total = (values) => values.reduce((sum, value) => sum + value, 0);
const near = (amount, center) => Math.abs(amount - center) <= center * TOLERANCE + 1e-9;

// Two decimals. Exact halves go to the even digit, as Python does.
function round(value) {
  if (Number.isInteger(value * 8) && !Number.isInteger(value * 4)) {
    const low = Math.floor(value * 100);
    return (low % 2 ? low + 1 : low) / 100;
  }
  return Number(value.toFixed(2));
}

// Median amount, or null if too few charges sit close to it. After a price change the median
// can fall between the two prices, so the two middle charges are tried as well.
function typicalAmount(amounts) {
  const sorted = ascending(amounts), half = sorted.length >> 1;
  const low = sorted.length % 2 ? half : half - 1;
  for (const center of [median(amounts), sorted[half], sorted[low]]) {
    const close = amounts.filter((amount) => near(amount, center)).length;
    if (close >= MIN_CHARGES && close * 2 >= amounts.length) return center;
  }
  return null;
}

function cadence(group) {
  const days = ascending(new Set(group.map((charge) => charge.date)));
  const gaps = days.slice(1).map((day, i) => day - days[i]);
  if (gaps.length < MIN_CHARGES - 1) return null;
  const middle = median(gaps);
  for (const [frequency, [low, high]] of Object.entries(WINDOWS)) {
    // Allows an occasional skipped or late charge.
    const inWindow = gaps.filter((gap) => low <= gap && gap <= high).length;
    if (low <= middle && middle <= high && inWindow * 2 > gaps.length) return frequency;
  }
  return null;
}

// Drop one-off purchases: other prices that arrive too soon to be the next renewal.
function withoutExtras(group, amount) {
  let previous = null;
  return group.filter((charge) => {
    const keep = near(charge.amount, amount) || previous === null || charge.date - previous >= WINDOWS.monthly[0];
    if (keep) previous = charge.date;
    return keep;
  });
}

// Split a merchant billing several plans side by side. Price levels that follow one another
// are a price change, and stay together.
function splitPlans(group) {
  let remaining = group;
  const plans = [];
  while (remaining.length >= MIN_CHARGES) {
    const counts = new Map();
    for (const { amount } of remaining) counts.set(amount, (counts.get(amount) || 0) + 1);
    const seed = [...counts].reduce((a, b) => (b[1] > a[1] || (b[1] === a[1] && b[0] > a[0]) ? b : a))[0];
    const plan = remaining.filter((charge) => near(charge.amount, seed));
    remaining = remaining.filter((charge) => !near(charge.amount, seed));
    if (plan.length >= MIN_CHARGES && cadence(plan)) plans.push(plan);
  }
  plans.sort((a, b) => a[0].date - b[0].date);
  const overlapping = plans.slice(1).every((plan, i) => plan[0].date < plans[i].at(-1).date);
  return plans.length < 2 || !overlapping ? [group] : plans;
}

function makeRow(name, amount, frequency, charges, fileEnd) {
  const months = MONTHS_BETWEEN[frequency];
  const last = charges.at(-1).date;
  const next = addMonths(last, months);
  const lapsed = next + 10 < fileEnd;
  return {
    name, amount: round(amount), monthly_cost: round(amount / months), annual_cost: round(amount / months * 12), frequency,
    last_charge: iso(last), next_charge: lapsed ? null : iso(next), active: !lapsed,
    total_paid: round(total(charges.map((charge) => charge.amount))), charges,
    latest_amount: null, billers: null,
  };
}

function detectGroup(group, service, fileEnd, scale) {
  let latest = group.at(-1);
  const name = service ? service.name : tidy(latest.description);
  let amount = typicalAmount(group.map((charge) => charge.amount));
  let frequency = null;
  // A game bought between two Xbox renewals must not hide the subscription.
  if (amount !== null) frequency = cadence(group) || cadence(group.filter((charge) => near(charge.amount, amount)));

  if (frequency === null) {
    // One yearly charge is enough for a known service; there may be a second a year apart.
    const aYearApart = group.length === 1 || (group.length === 2 && group[1].date - group[0].date >= 300);
    const yearly = service && ("annual_min" in service
      ? latest.amount >= service.annual_min * scale : service.frequency === "annual");
    if (!aYearApart || !yearly) return null;
    amount = median(group.map((charge) => charge.amount));
    frequency = "annual";
  } else {
    group = withoutExtras(group, amount);
    latest = group.at(-1);
  }
  const row = makeRow(name, amount, frequency, group, fileEnd);
  if (Math.abs(latest.amount - amount) > Math.max(0.02 * amount, 0.01)) row.latest_amount = latest.amount;
  return row;
}

// Apple and Google bill many products under one description, so report one combined row.
function detectBundle(group, fileEnd) {
  const month = (day) => { const d = new Date(day * DAY); return d.getUTCFullYear() * 12 + d.getUTCMonth(); };
  const last = group.at(-1).date;
  const totals = new Array(month(last) - month(group[0].date) + 1).fill(0);
  for (const charge of group) totals[month(charge.date) - month(group[0].date)] += charge.amount;
  const monthly = median(totals) || total(totals) / totals.length;
  const apple = group.map((charge) => BUNDLE.exec(charge.description.toUpperCase()).groups.apple !== undefined);
  const billers = [];
  if (apple.includes(true)) billers.push("Apple");
  if (apple.includes(false)) billers.push("Google");
  const row = makeRow(BUNDLE_NAME, monthly, "monthly", group, fileEnd);
  row.billers = billers;
  row.frequency = "varies";
  if (row.active) {
    // Several billing days are mixed here: the next one is the earliest still to come.
    const byPrice = new Map();
    for (const { amount, date } of group) byPrice.set(amount, [...(byPrice.get(amount) || []), date]);
    const upcoming = [...byPrice.values()].filter((dates) => dates.length > 1)
      .map((dates) => addMonths(dates.at(-1), 1)).filter((day) => day > last);
    if (upcoming.length) row.next_charge = iso(Math.min(...upcoming));
  }
  return row;
}

function findSubscriptions(charges, fileEnd, scale = 1) {
  const groups = new Map();
  for (const charge of charges) {
    let kind = "other", service, key;
    if (BUNDLE.test(charge.description.toUpperCase())) [kind, key] = ["bundle", ""];
    else if ((service = matchService(charge.description))) [kind, key] = ["known", service.name];
    else key = normalizeMerchant(charge.description);
    const id = `${kind}:${key}`;
    if (!groups.has(id)) groups.set(id, { kind, service, group: [] });
    groups.get(id).group.push(charge);
  }

  const results = [];
  for (const { kind, service, group } of groups.values()) {
    if (kind === "bundle") {
      results.push(detectBundle(group, fileEnd));
      continue;
    }
    if (kind === "other") {
      if (group.length < MIN_CHARGES) continue;
      const counts = new Map();
      for (const { category } of group) counts.set(category, (counts.get(category) || 0) + 1);
      const category = [...counts].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
      if (EXCLUDED_CATEGORY.test(category)
          || group.some(({ category, description }) => EXCLUDED_MERCHANT.test(description.toUpperCase())
            || EXCLUDED_HEBREW.test(`${category} ${description}`))) continue;
    }
    for (const plan of splitPlans(group)) {
      const row = detectGroup(plan, service, fileEnd, scale);
      if (row) results.push(row);
    }
  }
  const active = results.filter((sub) => sub.active);
  const used = new Set(results.flatMap((sub) => sub.charges));
  return {
    subscriptions: results,
    total_monthly: round(total(active.map((sub) => sub.monthly_cost))),
    total_annual: round(total(active.map((sub) => sub.annual_cost))),
    // Every charge is either part of a subscription or listed here, newest first.
    others: charges.filter((charge) => !used.has(charge)).reverse()
      .map((charge) => ({ ...charge, name: tidy(charge.description), day: iso(charge.date) })),
  };
}

globalThis.findSubscriptions = findSubscriptions;
})();
