// Reads WoW: Forever SavedVariables and writes data/roster.json (+ roster.js).
// Also refreshes market prose in index.html. Prefer: python tools/import_roster.py
// Log out of the game (or /reload) first so the save files are current.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pagePath = path.join(root, "index.html");
const dataDir = path.join(root, "data");
const rosterJsonPath = path.join(dataDir, "roster.json");
const rosterJsPath = path.join(dataDir, "roster.js");
const dry = process.argv.includes("--dry");
const ahOnly = process.argv.includes("--ah");

const ROSTER = [
  ["leif", "Leif Ericsky", ["Skinning", "Leatherworking"]],
  ["murus", "Murus Ularis", ["Mining", "Blacksmithing"]],
  ["rum", "Rum Weasley", ["Herbalism", "Alchemy"]],
  ["fatal", "Fatal Segfault", ["Skinning", "Enchanting"]],
  ["libertty", "Libertty Bibertty", ["Mining", "Engineering"]],
  ["corwyn", "Corwyn Shadowalker", ["Mining", "Tailoring"]],
  ["redstone", "Redstone Creditunion", ["Herbalism", "Skinning"]],
  ["warrior", "Keg Kenobi", ["Mining", "Skinning"]],
  ["rogue", "Sneaky Gnomes", ["Herbalism", "Skinning"]],
];
const GATHER = new Set(["Mining", "Herbalism", "Skinning"]);
const CRAFT = new Set(["Blacksmithing", "Leatherworking", "Alchemy", "Enchanting", "Engineering", "Tailoring", "Jewelcrafting", "Inscription"]);
const BAG_NAME = /\b(bag|pouch|quiver|satchel|pack)\b/i;
const PROF_BAG = /\b(mining pack|skinning satchel|herb pouch)\b/i;

function findSavedDir() {
  const fromEnv = process.env.WOW_SAVED;
  const roots = [
    fromEnv,
    "C:\\Program Files (x86)\\World of Warcraft\\_forever_\\WTF\\Account",
    "C:\\Program Files\\World of Warcraft\\_forever_\\WTF\\Account",
  ].filter(Boolean);
  let best = null;
  for (const dir of roots) {
    if (!fs.existsSync(dir)) continue;
    if (fs.existsSync(path.join(dir, "DataStore_Characters.lua"))) return dir;
    for (const name of fs.readdirSync(dir)) {
      const sv = path.join(dir, name, "SavedVariables");
      const file = path.join(sv, "DataStore_Characters.lua");
      if (!fs.existsSync(file)) continue;
      const mtime = fs.statSync(file).mtimeMs;
      if (!best || mtime > best.mtime) best = { dir: sv, mtime };
    }
  }
  if (!best) throw new Error("Couldn't find WoW Forever SavedVariables. Set WOW_SAVED to that folder.");
  return best.dir;
}

class Lua {
  constructor(text) { this.s = text; this.i = 0; }
  skip() {
    const s = this.s;
    while (this.i < s.length) {
      const c = s[this.i];
      if (c === " " || c === "\t" || c === "\r" || c === "\n") { this.i++; continue; }
      if (c === "-" && s[this.i + 1] === "-") {
        if (s[this.i + 2] === "[" && s[this.i + 3] === "[") {
          const end = s.indexOf("]]", this.i + 4);
          this.i = end < 0 ? s.length : end + 2;
        } else {
          const nl = s.indexOf("\n", this.i);
          this.i = nl < 0 ? s.length : nl + 1;
        }
        continue;
      }
      break;
    }
  }
  peek(n = 0) { return this.s[this.i + n]; }
  expect(ch) {
    this.skip();
    if (this.s[this.i] !== ch) throw new Error(`Expected ${ch} at ${this.i}, saw ${JSON.stringify(this.s.slice(this.i, this.i + 40))}`);
    this.i++;
  }
  ident() {
    this.skip();
    const m = this.s.slice(this.i).match(/^[A-Za-z_][A-Za-z0-9_]*/);
    if (!m) throw new Error(`Expected name at ${this.i}`);
    this.i += m[0].length;
    return m[0];
  }
  string() {
    const q = this.s[this.i++];
    let out = "";
    while (this.i < this.s.length) {
      const c = this.s[this.i++];
      if (c === "\\") {
        const n = this.s[this.i++] ?? "";
        out += n === "n" ? "\n" : n === "r" ? "\r" : n === "t" ? "\t" : n;
      } else if (c === q) break;
      else out += c;
    }
    return out;
  }
  value() {
    this.skip();
    const c = this.peek();
    if (c === "{") return this.table();
    if (c === '"' || c === "'") return this.string();
    if (this.s.startsWith("nil", this.i) && !/[A-Za-z0-9_]/.test(this.peek(3) || "")) { this.i += 3; return null; }
    if (this.s.startsWith("true", this.i) && !/[A-Za-z0-9_]/.test(this.peek(4) || "")) { this.i += 4; return true; }
    if (this.s.startsWith("false", this.i) && !/[A-Za-z0-9_]/.test(this.peek(5) || "")) { this.i += 5; return false; }
    const m = this.s.slice(this.i).match(/^-?(?:\d+\.\d+|\d+)(?:[eE][+-]?\d+)?/);
    if (!m) throw new Error(`Bad value at ${this.i}: ${JSON.stringify(this.s.slice(this.i, this.i + 40))}`);
    this.i += m[0].length;
    return Number(m[0]);
  }
  table() {
    this.expect("{");
    const obj = {};
    let idx = 1;
    this.skip();
    while (this.peek() !== "}") {
      this.skip();
      if (this.peek() === "}") break;
      if (this.peek() === "[") {
        this.i++;
        const key = this.value();
        this.skip();
        this.expect("]");
        this.skip();
        this.expect("=");
        obj[key] = this.value();
      } else if (/[A-Za-z_]/.test(this.peek())) {
        const save = this.i;
        const id = this.ident();
        this.skip();
        if (this.peek() === "=") { this.i++; obj[id] = this.value(); }
        else { this.i = save; obj[idx++] = this.value(); }
      } else obj[idx++] = this.value();
      this.skip();
      if (this.peek() === ",") { this.i++; this.skip(); }
    }
    this.expect("}");
    return obj;
  }
  file() {
    const out = {};
    this.skip();
    while (this.i < this.s.length) {
      const name = this.ident();
      this.skip();
      this.expect("=");
      out[name] = this.value();
      this.skip();
    }
    return out;
  }
}

function parseLuaFile(file) {
  const buf = fs.readFileSync(file);
  if (buf.includes(0)) throw new Error("binary");
  const text = buf.toString("utf8").replace(/^\uFEFF/, "");
  return new Lua(text).file();
}

function load(dir, name) {
  const file = path.join(dir, name);
  try { return parseLuaFile(file); }
  catch (err) { throw new Error(`${name}: ${err.message}`); }
}

function nums(t) {
  if (!t || typeof t !== "object") return [];
  const keys = Object.keys(t).map(Number).filter(n => Number.isInteger(n) && n > 0);
  if (!keys.length) return [];
  const max = Math.max(...keys);
  const out = [];
  for (let i = 1; i <= max; i++) out.push(t[i] ?? null);
  return out;
}

function bits(n, offset, length) {
  let b = BigInt(n);
  if (offset) b >>= BigInt(offset);
  if (length != null) b &= (1n << BigInt(length)) - 1n;
  return Number(b);
}

function knownSkills(craftChar) {
  const known = {};
  if (!craftChar) return known;
  const profs = nums(craftChar.Professions);
  const ranks = nums(craftChar.Ranks);
  profs.forEach((prof, i) => {
    if (!prof?.Name) return;
    const packed = ranks[i];
    let rank = 0;
    let max = 0;
    if (packed) { rank = bits(packed, 0, 16); max = bits(packed, 16, 16); }
    if (!rank && prof.CategoryInfo) {
      let r = 0, m = 0;
      for (const n of nums(prof.CategoryInfo)) {
        if (!n) continue;
        r += bits(n, 0, 10);
        m += bits(n, 10, 10);
      }
      if (r) { rank = r; max = m || max; }
    }
    if (!rank && prof.Rank) rank = prof.Rank;
    if (!max && prof.MaxRank) max = prof.MaxRank;
    if (!rank) return;
    known[prof.Name] = { rank, max: max || (rank <= 75 ? 75 : 150) };
  });
  return known;
}

function occupied(bag) {
  if (!bag?.items) return 0;
  return Object.keys(bag.items).filter(k => /^\d+$/.test(k)).length;
}

function kindOf(name) {
  if (GATHER.has(name)) return "g";
  if (CRAFT.has(name)) return "c";
  return "s";
}

function linkName(link) {
  if (typeof link !== "string") return null;
  const m = link.match(/\|h\[([^\]]+)\]\|h/);
  return m ? m[1] : null;
}

function decodeSlot(n) {
  if (n == null || typeof n !== "number") return null;
  const pos = bits(n, 13, 3) === 0 ? 16 : 10;
  const count = bits(n, 0, pos) || 1;
  const itemID = bits(n, pos, 40);
  return { count, itemID };
}

function bagItemId(link) {
  if (link == null) return null;
  const m = String(link).match(/^(\d+)/);
  return m ? Number(m[1]) : null;
}

function harvestPrices(html) {
  const book = new Map();
  const take = (name, price, listed) => {
    if (price == null || Number.isNaN(price)) return;
    const prev = book.get(name);
    if (!prev || (listed && !prev.listed)) book.set(name, { price, listed: listed || 0 });
  };
  const inv = html.match(/const INV=\{[\s\S]*?\};/);
  if (inv) {
    const re = /\["((?:\\.|[^"\\])*)",\d+,"(?:bags|bank|mail)",(null|\d+),(\d+)/g;
    let m;
    while ((m = re.exec(inv[0]))) take(JSON.parse(`"${m[1]}"`), m[2] === "null" ? null : Number(m[2]), Number(m[3]));
  }
  const prices = html.match(/const PRICES=\[[\s\S]*?\];/);
  if (prices) {
    const re = /\["((?:\\.|[^"\\])*)",(\d+),(\d+)\]/g;
    let m;
    while ((m = re.exec(prices[0]))) take(JSON.parse(`"${m[1]}"`), Number(m[2]), Number(m[3]));
  }
  return book;
}

function cborLen(buf, st, info) {
  if (info < 24) return info;
  if (info === 24) return buf[st.i++];
  if (info === 25) { const n = buf.readUInt16BE(st.i); st.i += 2; return n; }
  if (info === 26) { const n = buf.readUInt32BE(st.i); st.i += 4; return n; }
  if (info === 27) { const n = Number(buf.readBigUInt64BE(st.i)); st.i += 8; return n; }
  throw new Error("unsupported cbor length");
}

function cbor(buf, st = { i: 0 }) {
  const b = buf[st.i++];
  const major = b >> 5;
  const info = b & 31;
  if (major === 0) return cborLen(buf, st, info);
  if (major === 1) return -1 - cborLen(buf, st, info);
  if (major === 2 || major === 3) {
    const n = cborLen(buf, st, info);
    const slice = buf.subarray(st.i, st.i + n);
    st.i += n;
    return major === 3 ? slice.toString("utf8") : slice;
  }
  if (major === 4) {
    const n = cborLen(buf, st, info);
    const out = [];
    for (let i = 0; i < n; i++) out.push(cbor(buf, st));
    return out;
  }
  if (major === 5) {
    const n = cborLen(buf, st, info);
    const out = {};
    for (let i = 0; i < n; i++) out[cbor(buf, st)] = cbor(buf, st);
    return out;
  }
  if (major === 6) { cborLen(buf, st, info); return cbor(buf, st); }
  if (major === 7) {
    if (info === 20) return false;
    if (info === 21) return true;
    if (info === 22 || info === 23) return null;
    if (info === 25) { st.i += 2; return null; }
    if (info === 26) { const n = buf.readFloatBE(st.i); st.i += 4; return n; }
    if (info === 27) { const n = buf.readDoubleBE(st.i); st.i += 8; return n; }
    return null;
  }
  throw new Error("bad cbor");
}

function luaQuoted(text, i) {
  const q = text[i++];
  let out = "";
  while (i < text.length) {
    const c = text[i++];
    if (c === "\\") {
      const n = text[i] ?? "";
      if (n >= "0" && n <= "9") {
        let digits = n;
        i++;
        for (let k = 0; k < 2 && i < text.length && text[i] >= "0" && text[i] <= "9"; k++) digits += text[i++];
        out += String.fromCharCode(Number(digits) & 255);
      } else {
        i++;
        out += n === "n" ? "\n" : n === "r" ? "\r" : n === "t" ? "\t" : n;
      }
    } else if (c === q) break;
    else out += c;
  }
  return out;
}

function money(c) {
  c = Math.round(Math.abs(c));
  const g = Math.floor(c / 10000);
  const s = Math.floor((c % 10000) / 100);
  const cp = c % 100;
  if (g) return `${g}g${s ? ` ${s}s` : ""}`;
  if (s) return `${s}s${cp ? ` ${cp}c` : ""}`;
  return `${cp}c`;
}

const PRICE_ALIAS = { "Bolt of Linen": "Bolt of Linen Cloth" };
const WHO = {
  leif: "Leif", murus: "Murus", rum: "Rum", fatal: "Fatal", libertty: "Libertty",
  corwyn: "Corwyn", redstone: "Redstone", warrior: "Keg Kenobi", rogue: "Sneaky Gnomes",
};

function quoteOf(row) {
  if (!row || typeof row !== "object" || Array.isArray(row)) return null;
  const h = row.h;
  if (!h || typeof h !== "object" || Array.isArray(h)) {
    if (row.m == null) return null;
    return { price: row.m, listed: 0, day: 0 };
  }
  const day = Math.max(...Object.keys(h).map(Number));
  if (!Number.isFinite(day)) return null;
  const key = String(day);
  const low = row.l && typeof row.l === "object" && !Array.isArray(row.l) ? (row.l[key] ?? row.l[day]) : null;
  const price = low ?? h[key] ?? h[day] ?? row.m;
  const listed = row.a && typeof row.a === "object" && !Array.isArray(row.a) ? (row.a[key] ?? row.a[day] ?? 0) : 0;
  if (price == null) return null;
  return { price, listed, day };
}

function loadSuffixNames(root) {
  const file = path.join(root, "Interface", "AddOns", "Auctionator", "Data_Vanilla", "Suffixes.lua");
  const names = new Map();
  if (!fs.existsSync(file)) return names;
  const text = fs.readFileSync(file, "utf8");
  const strings = new Map();
  const stringBlock = text.split("SuffixStringIDTOSuffixString = {")[1]?.split("}")[0] || "";
  for (const m of stringBlock.matchAll(/\[(\d+)\] = "([^"]+)"/g)) strings.set(Number(m[1]), m[2]);
  const idBlock = text.split("SuffixIDToSuffixStringID = {")[1]?.split("SuffixStringIDTOSuffixString")[0] || "";
  for (const m of idBlock.matchAll(/\[(-?\d+)\] = (\d+)/g)) {
    const label = strings.get(Number(m[2]));
    if (label) names.set(Number(m[1]), label);
  }
  return names;
}

function auctionChunks(text, dbAt) {
  // Older builds: ["PvE"] = "<cbor>". Newer: ["PvE Alliance"] = { "<cbor>", "<cbor>", ... }.
  const keyRe = /\["PvE[^"\]]*"\]\s*=\s*/g;
  keyRe.lastIndex = Math.max(dbAt, 0);
  const hit = keyRe.exec(text);
  if (!hit) return [];
  let i = hit.index + hit[0].length;
  while (i < text.length && /\s/.test(text[i])) i++;
  const chunks = [];
  if (text[i] === '"' || text[i] === "'") {
    chunks.push(luaQuoted(text, i));
    return chunks;
  }
  if (text[i] !== "{") return [];
  i++;
  while (i < text.length) {
    while (i < text.length && /[\s,]/.test(text[i])) i++;
    if (text[i] === "}") break;
    if (text[i] !== '"' && text[i] !== "'") break;
    const start = i;
    const blob = luaQuoted(text, i);
    chunks.push(blob);
    i = start + 1;
    let esc = false;
    for (; i < text.length; i++) {
      const c = text[i];
      if (esc) { esc = false; continue; }
      if (c === "\\") { esc = true; continue; }
      if (c === text[start]) { i++; break; }
    }
  }
  return chunks;
}

function loadAuction(savedDir, idToName) {
  const file = path.join(savedDir, "Auctionator.lua");
  const empty = { book: new Map(), at: 0, count: 0, day: 0 };
  if (!fs.existsSync(file)) return empty;
  const text = fs.readFileSync(file, "latin1");
  const at = Number((text.match(/\["TimeOfLastBrowseScan"\] = (\d+)/) || [])[1] || 0);
  const dbAt = text.indexOf("AUCTIONATOR_PRICE_DATABASE");
  const chunks = auctionChunks(text, dbAt);
  if (!chunks.length) return empty;
  const db = {};
  for (const blob of chunks) {
    try { Object.assign(db, cbor(Buffer.from(blob, "latin1"))); }
    catch { /* skip a bad chunk */ }
  }
  if (!Object.keys(db).length) return empty;
  const ids = new Set();
  for (const key of Object.keys(db)) {
    if (/^\d+$/.test(key)) ids.add(Number(key));
    const gear = key.match(/^gr:(\d+):/);
    if (gear) ids.add(Number(gear[1]));
  }
  const named = itemLookup(foreverRoot(savedDir), new Set([...ids].filter(id => !idToName.has(id))));
  for (const [id, name] of named) idToName.set(id, name);
  const suffixes = loadSuffixNames(foreverRoot(savedDir));
  const book = new Map();
  let day = 0;
  let count = 0;
  for (const [key, row] of Object.entries(db)) {
    const quote = quoteOf(row);
    if (!quote || quote.price == null) continue;
    if (quote.day > day) day = quote.day;
    let name = null;
    if (/^\d+$/.test(key)) name = idToName.get(Number(key));
    else if (key.startsWith("gr:")) {
      const [, id, suffix] = key.split(":");
      const base = idToName.get(Number(id));
      const label = suffixes.get(Number(suffix)) || (suffix ? suffix.replace(/_/g, " ") : "");
      if (base && label) name = `${base} ${label}`.replace(/\s+/g, " ").trim();
    }
    if (!name) continue;
    const prev = book.get(name);
    if (!prev || quote.day >= prev.day) book.set(name, { price: quote.price, listed: quote.listed, day: quote.day });
  }
  for (const [alias, real] of Object.entries(PRICE_ALIAS)) {
    if (book.has(real) && !book.has(alias)) book.set(alias, book.get(real));
  }
  for (const quote of book.values()) if (quote.day === day) count++;
  return { book, at, count, day };
}

function heldBy(inv, name) {
  const by = new Map();
  for (const [id, rows] of Object.entries(inv || {})) {
    const n = rows.filter(r => r[0] === name).reduce((a, r) => a + r[1], 0);
    if (n) by.set(id, n);
  }
  return by;
}

function heldTotal(inv, name) {
  let n = 0;
  for (const qty of heldBy(inv, name).values()) n += qty;
  return n;
}

function spread(by) {
  return [...by.entries()].sort((a, b) => b[1] - a[1]).map(([id, n]) => `${n} on ${WHO[id] || id}`).join(", ");
}

function quoteName(book, name) {
  return book.get(name) || book.get(PRICE_ALIAS[name]) || null;
}

function marketLists(book, inv) {
  const sell = [];
  const keep = [];
  const skip = [];
  const consider = (name, who) => {
    const q = quoteName(book, name);
    const owners = heldBy(inv, name);
    const ranked = [...owners.entries()].sort((a, b) => b[1] - a[1]);
    const owner = ranked[0]?.[0] || who;
    const qty = ranked.reduce((a, n) => a + n[1], 0);
    return { name, q, owner, qty, owners };
  };
  const worth = [
    ["Pristine Leather", "leif"],
    ["Frilled Lichen", "rum"],
    ["Shadowgem", "redstone"],
    ["Hunting Buckler", "murus"],
    ["Copper Chain Boots", "murus"],
    ["Severing Axe of Magic", "redstone"],
    ["Tigerseye", "murus"],
    ["Pyrite", "murus"],
    ["Coarse Blasting Powder", "redstone"],
  ];
  for (const [name, who] of worth) {
    const row = consider(name, who);
    if (!row.qty || !row.q) continue;
    const each = row.q.price;
    const stack = each * row.qty;
    const flooded = (each < 100 && row.q.listed > 1000) || (each < 150 && row.q.listed > 1500);
    if (flooded || stack < 150) {
      skip.push([name, row.qty, row.owner, each, `${money(each)} each, ${row.q.listed.toLocaleString()} listed.`]);
      continue;
    }
    let why = "";
    if (name === "Pristine Leather") why = `Scarce mat. About ${money(stack)} for the stack of ${row.qty}.`;
    else if (name === "Copper Chain Boots") why = `Only ${row.q.listed.toLocaleString()} listed.`;
    else if (name === "Tigerseye") why = `${spread(row.owners)}. Hold one if Murus's recipes need it.`;
    else if (name === "Pyrite") why = spread(row.owners);
    else if (row.q.listed < 80) why = `Only ${row.q.listed.toLocaleString()} listed.`;
    sell.push([name, row.qty, row.owner, each, row.q.listed, why]);
  }
  const keepRows = [
    ["Copper Bar", "murus", qty => `Blacksmithing skill-ups. ${qty} bars are worth about ${money(qty * quoteName(book, "Copper Bar").price)} on the AH.`],
    ["Light Leather", "leif", (qty, owners) => `Leatherworking. ${spread(owners)}.`],
    ["Linen Cloth", "corwyn", (qty, owners) => `Tailoring and First Aid. ${spread(owners)}.`],
  ];
  for (const [name, who, whyOf] of keepRows) {
    const row = consider(name, who);
    if (!row.qty) continue;
    keep.push([name, row.qty, row.owner, row.q ? row.q.price : null, whyOf(row.qty, row.owners)]);
  }
  const herbs = heldBy(inv, "Peacebloom");
  const leaves = heldBy(inv, "Silverleaf");
  const herbOwners = new Map();
  for (const id of new Set([...herbs.keys(), ...leaves.keys()])) herbOwners.set(id, (herbs.get(id) || 0) + (leaves.get(id) || 0));
  const herbQty = [...herbOwners.values()].reduce((a, n) => a + n, 0);
  if (herbQty) {
    const owner = [...herbOwners.entries()].sort((a, b) => b[1] - a[1])[0][0];
    keep.push(["Peacebloom & Silverleaf", herbQty, owner, null, `Alchemy is already 75/150. ${spread(herbOwners)}.`]);
  }
  const skipRows = [
    ["Elixir of Minor Defense", "rum"],
    ["Copper Chain Pants", "redstone"],
    ["Light Armor Kit", "leif"],
    ["Rough Arrow", "libertty"],
  ];
  for (const [name, who] of skipRows) {
    const row = consider(name, who);
    if (!row.qty || !row.q) continue;
    skip.push([name, row.qty, row.owner, row.q.price, `${money(row.q.price)} each, ${row.q.listed.toLocaleString()} listed.`]);
  }
  return { sell, keep, skip };
}

function priceTips(book) {
  const p = name => quoteName(book, name)?.price;
  const tips = {};
  const linen = p("Linen Cloth");
  const bolt = p("Bolt of Linen Cloth");
  const wool = p("Wool Cloth");
  const woolBolt = p("Bolt of Woolen Cloth");
  if (linen != null && bolt != null && wool != null && woolBolt != null) {
    const linenDelta = bolt - 2 * linen;
    const woolDelta = woolBolt - 3 * wool;
    const side = (delta, unit) => delta === 0 ? `the same as ${unit}` : delta > 0 ? `${money(delta)} more than ${unit}` : `${money(-delta)} less than ${unit}`;
    tips["Cloth"] = `A Bolt of Linen Cloth sells for ${side(linenDelta, "2 Linen")}. A Bolt of Woolen Cloth sells for ${side(woolDelta, "3 Wool")}.`;
  }
  const light = p("Light Leather");
  if (light != null) tips["Leather & thread"] = `Light Leather for the belt step is already on the account at ${money(light)} each. Don't buy more for the route to 100.`;
  const essence = p("Lesser Magic Essence");
  if (essence != null) tips["Enchanting"] = `Fatal is past the 20–79 step. Lesser Magic Essence for the rest of the route is already in the bank, at ${money(essence)} each if you ever need more.`;
  const copper = p("Copper Bar");
  const bronze = p("Bronze Bar");
  const tin = p("Tin Bar");
  if (bronze != null && tin != null && copper != null) {
    const smelt = copper + tin;
    tips["Ore, bars & stone"] = bronze < smelt
      ? `Buy Bronze Bars at ${money(bronze)}. Smelting costs ${money(smelt)} in copper and tin.`
      : `Smelt Bronze. A bar is ${money(bronze)}, and copper plus tin is ${money(smelt)}.`;
  }
  const herbNames = ["Peacebloom", "Silverleaf", "Earthroot", "Mageroyal", "Bruiseweed", "Briarthorn", "Stranglekelp", "Swiftthistle", "Frilled Lichen"];
  const herbs = herbNames.map(n => [n, p(n)]).filter(([, v]) => v != null).sort((a, b) => b[1] - a[1]);
  if (herbs.length) {
    const starter = [["Peacebloom", p("Peacebloom")], ["Silverleaf", p("Silverleaf")], ["Earthroot", p("Earthroot")]].filter(([, v]) => v != null);
    const starterText = starter.map(([n, v]) => `${n} ${money(v)}`).join(", ");
    tips["Herbs & vials"] = `${herbs[0][0]} is the expensive herb at ${money(herbs[0][1])}. Swiftthistle is ${money(p("Swiftthistle"))}. Starter herbs: ${starterText}.`;
  }
  const agi = p("Elixir of Minor Agility");
  if (agi != null) tips["Potions & elixirs"] = `Most of these sell for less than the herbs in them. Elixir of Minor Agility is the exception at ${money(agi)}.`;
  return tips;
}

function prettyZone(key) {
  const small = new Set(["of", "the", "and", "in", "a"]);
  return key.split("_").map((word, i) => {
    const lower = word.toLowerCase();
    if (i > 0 && small.has(lower)) return lower;
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }).join(" ");
}

function foreverRoot(savedDir) {
  return path.resolve(savedDir, "..", "..", "..", "..");
}

function loadZoneNames(root) {
  const file = path.join(root, "Interface", "AddOns", "QuestieDB", "src", "corrections", "enum", "zones.lua");
  const names = new Map();
  if (!fs.existsSync(file)) return names;
  const re = /^\s*([A-Z0-9_]+)\s*=\s*(\d+)\s*,/gm;
  let m;
  const text = fs.readFileSync(file, "utf8");
  while ((m = re.exec(text))) if (!names.has(Number(m[2]))) names.set(Number(m[2]), prettyZone(m[1]));
  return names;
}

function loadParents(root) {
  const file = path.join(root, "Interface", "AddOns", "QuestieDB", "support", "Forever", "Zones", "subZoneToParentZone.lua");
  const parents = new Map();
  if (!fs.existsSync(file)) return parents;
  const re = /\[(\d+)\]\s*=\s*(\d+)/g;
  let m;
  const text = fs.readFileSync(file, "utf8");
  while ((m = re.exec(text))) parents.set(Number(m[1]), Number(m[2]));
  return parents;
}

function loadCategories(root) {
  const file = path.join(root, "Interface", "AddOns", "Questie", "Localization", "lookups", "lookupQuestCategories.lua");
  const cats = new Map();
  if (!fs.existsSync(file)) return cats;
  const re = /\[(-?\d+)\]\s*=\s*"([^"]+)"/g;
  let m;
  const text = fs.readFileSync(file, "utf8");
  while ((m = re.exec(text))) cats.set(Number(m[1]), m[2]);
  return cats;
}

function rootZone(id, parents) {
  const seen = new Set();
  while (parents.has(id) && !seen.has(id)) { seen.add(id); id = parents.get(id); }
  return id;
}

function asText(value) {
  if (typeof value === "string") return value;
  if (Buffer.isBuffer(value)) return value.toString("utf8");
  return "";
}

function questBlurb(value) {
  const lines = [];
  const walk = (v) => {
    if (typeof v === "string" || Buffer.isBuffer(v)) {
      const text = asText(v).replace(/\|c[0-9a-fA-F]{8}|\|r/g, "").replace(/\s+/g, " ").trim();
      if (text) lines.push(text);
    } else if (Array.isArray(v)) v.forEach(walk);
  };
  walk(value);
  const text = lines.join(" ");
  return text.length > 240 ? `${text.slice(0, 237).trimEnd()}…` : text;
}

function questLookup(root, needed) {
  const toc = path.join(root, "Interface", "AddOns", "QuestieDB", "QuestieDB_Forever.toc");
  const found = new Map();
  if (!needed.size || !fs.existsSync(toc)) return found;
  const text = fs.readFileSync(toc, "utf8");
  const re = /^## X-Quest-(\d+)-(S|8): (\S+)/gm;
  let m;
  while ((m = re.exec(text))) {
    const id = Number(m[1]);
    if (!needed.has(id)) continue;
    let row;
    try { row = cbor(Buffer.from(m[3], "base64")); } catch { continue; }
    const entry = found.get(id) || { name: "", zone: null, level: null, desc: "" };
    if (m[2] === "S") {
      entry.name = asText(row[1]);
      entry.zone = typeof row[17] === "number" ? row[17] : null;
      entry.level = typeof row[5] === "number" && row[5] > 0 ? row[5] : null;
    } else {
      entry.desc = questBlurb(row);
    }
    found.set(id, entry);
  }
  return found;
}

function buildQuests(savedDir) {
  const file = path.join(savedDir, "Questie.lua");
  const byChar = {};
  if (!fs.existsSync(file)) return byChar;
  let parsed;
  try { parsed = parseLuaFile(file); } catch { return byChar; }
  const chars = parsed.QuestieConfig?.char || {};
  const needed = new Set();
  const done = new Map();
  for (const [id, name] of ROSTER) {
    const complete = chars[name]?.complete;
    if (!complete) continue;
    const ids = Object.keys(complete).map(Number).filter(n => Number.isInteger(n) && complete[n] === true);
    done.set(id, ids);
    ids.forEach(n => needed.add(n));
  }
  const root = foreverRoot(savedDir);
  const rows = questLookup(root, needed);
  const zones = loadZoneNames(root);
  const parents = loadParents(root);
  const categories = loadCategories(root);
  for (const [id, ids] of done) {
    const groups = new Map();
    for (const qid of ids) {
      const row = rows.get(qid);
      const rawName = row?.name;
      const title = (typeof rawName === "string" ? rawName : Buffer.isBuffer(rawName) ? rawName.toString("utf8") : "") || `Quest ${qid}`;
      let zone = "Other";
      if (typeof row?.zone === "number") {
        if (row.zone < 0) zone = categories.get(row.zone) || "Other";
        else {
          const area = rootZone(row.zone, parents);
          zone = zones.get(area) || zones.get(row.zone) || `Zone ${area}`;
        }
      }
      if (!groups.has(zone)) groups.set(zone, new Map());
      const bag = groups.get(zone);
      const prev = bag.get(title) || { n: 0, lo: null, hi: null, desc: "" };
      prev.n += 1;
      if (typeof row?.level === "number") {
        prev.lo = prev.lo == null ? row.level : Math.min(prev.lo, row.level);
        prev.hi = prev.hi == null ? row.level : Math.max(prev.hi, row.level);
      }
      if (!prev.desc && row?.desc) prev.desc = row.desc;
      bag.set(title, prev);
    }
    const lists = new Map();
    for (const [zone, bag] of groups) {
      lists.set(zone, [...bag.entries()]
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([title, q]) => [title, q.lo == null ? "" : q.lo === q.hi ? String(q.lo) : `${q.lo}–${q.hi}`, q.desc, q.n]));
    }
    byChar[id] = [...lists.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  }
  return byChar;
}

const REP_THRESHOLDS = [-42000, -6000, -3000, 0, 3000, 9000, 21000, 42000, 43000];
const REP_STANDINGS = ["Hated", "Hostile", "Unfriendly", "Neutral", "Friendly", "Honored", "Revered", "Exalted", "Paragon"];
const REP_NAMES = { 469: "Alliance", 72: "Stormwind", 47: "Ironforge", 69: "Darnassus", 54: "Gnomeregan", 909: "Darkmoon Faire" };
const REP_ORDER = [469, 72, 47, 69, 54, 909];
const GEAR_SLOTS = ["Head", "Neck", "Shoulder", "Shirt", "Chest", "Waist", "Legs", "Feet", "Wrist", "Hands", "Ring", "Ring", "Trinket", "Trinket", "Back", "Main hand", "Off hand", "Ranged", "Tabard"];

function charSlots(dir) {
  const ids = load(dir, "DataStore.lua");
  const byName = new Map();
  nums(ids.DataStore_CharacterIDs?.List).forEach((full, i) => byName.set(String(full).split(".").pop(), i));
  return byName;
}

function decodeRep(packed) {
  if (bits(packed, 0, 3) !== 0) return null;
  const negative = bits(packed, 3, 1) === 1;
  const standing = bits(packed, 4, 4);
  let earned = Number(BigInt(packed) >> 8n);
  if (negative) earned = -earned;
  let top = REP_THRESHOLDS[REP_THRESHOLDS.length - 1] + 1000;
  let index = REP_THRESHOLDS.length - 1;
  while (index > 0 && earned < REP_THRESHOLDS[index]) { top = REP_THRESHOLDS[index]; index -= 1; }
  const bottom = REP_THRESHOLDS[index];
  const span = Math.max(1, top - bottom);
  return [REP_STANDINGS[standing - 1] || REP_STANDINGS[index] || "Unknown", Math.max(0, earned - bottom), span];
}

function itemLookup(root, needed) {
  const found = new Map();
  const toc = path.join(root, "Interface", "AddOns", "QuestieDB", "QuestieDB_Forever.toc");
  if (!needed.size || !fs.existsSync(toc)) return found;
  const text = fs.readFileSync(toc, "utf8");
  const re = /^## X-Item-(\d+)-S: (\S+)/gm;
  let m;
  while ((m = re.exec(text))) {
    const id = Number(m[1]);
    if (!needed.has(id) || found.has(id)) continue;
    try {
      const row = cbor(Buffer.from(m[2], "base64"));
      const name = asText(row[1]);
      if (name) found.set(id, name);
    } catch { /* unnamed reward */ }
    if (found.size === needed.size) break;
  }
  return found;
}

function rewardText(raw, names) {
  if (!raw) return "";
  const parts = [];
  for (const piece of String(raw).split(",")) {
    const [kind, id, count] = piece.split("|");
    if (kind === "s") { parts.push("Spell"); continue; }
    const name = names.get(Number(id));
    if (!name) continue;
    const n = Number(count) || 1;
    parts.push(n > 1 ? `${name} ×${n}` : name);
  }
  return parts.join(", ");
}

function buildLog(dir, knownNames) {
  const byChar = {};
  const file = path.join(dir, "DataStore_Quests.lua");
  if (!fs.existsSync(file)) return byChar;
  let parsed;
  try { parsed = load(dir, "DataStore_Quests.lua"); } catch { return byChar; }
  const slots = charSlots(dir);
  const rows = nums(parsed.DataStore_Quests_Characters);
  const pending = [];
  const questIds = new Set();
  const itemIds = new Set();
  for (const [id, name] of ROSTER) {
    const index = slots.get(name);
    const row = index == null ? null : rows[index];
    if (!row?.Quests) continue;
    const headers = nums(row.QuestHeaders);
    const list = [];
    nums(row.Quests).forEach((value, i) => {
      if (value == null) return;
      const questID = bits(value, 6, 18);
      const header = headers[bits(value, 1, 5) - 1] || "Log";
      const ready = bits(value, 0, 1) === 1;
      const money = Number(BigInt(value) >> 24n);
      const rewardIds = [];
      for (const piece of String(row.Rewards?.[i + 1] || "").split(",")) {
        const [kind, item] = piece.split("|");
        if ((kind === "r" || kind === "c") && item) {
          const itemID = Number(item);
          if (!knownNames.has(itemID)) itemIds.add(itemID);
          rewardIds.push(piece);
        } else if (kind === "s") rewardIds.push(piece);
      }
      questIds.add(questID);
      list.push({ header, questID, ready, money, rewardIds });
    });
    if (list.length) pending.push([id, list]);
  }
  const root = foreverRoot(dir);
  const quests = questLookup(root, questIds);
  const items = itemLookup(root, itemIds);
  const names = new Map([...knownNames, ...items]);
  for (const [id, list] of pending) {
    const groups = new Map();
    for (const q of list) {
      const row = quests.get(q.questID);
      const title = row?.name || `Quest ${q.questID}`;
      const level = typeof row?.level === "number" ? String(row.level) : "";
      const money = q.money ? `${Math.floor(q.money / 100)}s` : "";
      const reward = [rewardText(q.rewardIds.join(","), names), money].filter(Boolean).join(", ");
      if (!groups.has(q.header)) groups.set(q.header, []);
      groups.get(q.header).push([title, level, row?.desc || "", 1, reward, q.ready ? 1 : 0]);
    }
    byChar[id] = [...groups.entries()];
  }
  return byChar;
}

const EARLY_DUNGEONS = [
  { key: "thanes", name: "The Hall of Thanes", lvl: 15, zones: [16919] },
  { key: "wc", name: "Wailing Caverns", lvl: 17, zones: [718] },
  { key: "dm", name: "The Deadmines", lvl: 18, zones: [1581, 10029] },
  { key: "sfk", name: "Shadowfang Keep", lvl: 22, zones: [209, 10014, 10015, 10016, 10017, 10018, 10019] },
  { key: "bfd", name: "Blackfathom Deeps", lvl: 24, zones: [719, 10020, 10021] },
  { key: "stocks", name: "The Stockade", lvl: 24, zones: [717] },
  { key: "wet", name: "Excavation Site: Wetlands", lvl: 26, zones: [16732, 16877, 16878, 16879, 16880] },
  { key: "gnomer", name: "Gnomeregan", lvl: 28, zones: [721, 133, 10030, 10031, 10032] },
  { key: "rfk", name: "Razorfen Kraul", lvl: 29, zones: [491, 1717] },
  { key: "sm", name: "Scarlet Monastery", lvl: 34, zones: [796, 10008, 10009, 10010, 6109, 6386] },
  { key: "alcaz", name: "Alcaz Prison", lvl: 48, zones: [16620] },
];
const DUNGEON_CLEAR = {
  thanes: /durgen dirgehammer/i,
  wc: /leaders of the fang|glowing shard/i,
  dm: /edwin vancleef/i,
  sfk: /arugal must die/i,
  bfd: /twilight falls/i,
  stocks: /stockade riots/i,
  wet: /lost relic carry|elder knowledge/i,
  gnomer: /grand betrayal/i,
  rfk: /crone of the kraul/i,
  sm: /in the name of the light/i,
  alcaz: /the secret prison|honor of the kor'kron/i,
};
const DUNGEON_NAME = [
  [/durgen dirgehammer|hall of thanes|faldrim anvilmar|dwarven heirloom/i, "thanes"],
  [/leaders of the fang|glowing shard|serpentbloom|deviate hide/i, "wc"],
  [/vancleef|defias brotherhood|gnoam spreckle|underground assault|miners' union card|red silk bandana|destruction in deadmines/i, "dm"],
  [/arugal must die|book of ur|arugal's folly|soran'ruk/i, "sfk"],
  [/twilight falls|blackfathom|kelris|thaelrid|aku'?mai|researching the corruption|knowledge in the deeps/i, "bfd"],
  [/stockade riots|bazil thredd|targorr the dread|what comes around/i, "stocks"],
  [/highland hides|fallen in the fen|heartwoven|horrors in the highland|lost in the thicket|lost relic carry|prehistoric prism|seeking caitlin|songblade search|changing tastes|dragonmaw rumors|earthen echo|elder knowledge|open the maw|relic guardian/i, "wet"],
  [/grand betrayal|mekgineer thermaplugg|gyrodrillmatic|essential artificials|grime-encrusted|save techbot/i, "gnomer"],
  [/crone of the kraul|charlga|willix the importer/i, "rfk"],
  [/in the name of the light|into the scarlet monastery|compendium of the fallen|hearts of zeal|mythology of the titans|rituals of power/i, "sm"],
  [/secret prison|bit of wet work|dragon's journal|somber news|state secrets|man in the iron chains|more valuable than gold|little payback|bad news for folkar|blood red bandanas|no orc left behind|honor of the kor'kron|thrall needs to know|alcaz prison/i, "alcaz"],
];
const DUNGEON_HEADER = new Map(EARLY_DUNGEONS.map(d => [d.name.toLowerCase(), d.key]));
const ALLIANCE_RACE_BITS = [1, 4, 8, 64, 4294967296];

function allianceQuest(races) {
  if (!races) return true;
  return ALLIANCE_RACE_BITS.some(bit => Math.floor(races / bit) % 2 === 1);
}

function idList(value) {
  const out = [];
  const walk = (v) => {
    if (typeof v === "number" && Number.isInteger(v) && v > 0) out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
  };
  walk(value);
  return [...new Set(out)];
}

function flatText(value) {
  const parts = [];
  const walk = (v) => {
    if (typeof v === "string") parts.push(v);
    else if (Buffer.isBuffer(v)) parts.push(v.toString("utf8"));
    else if (Array.isArray(v)) v.forEach(walk);
  };
  walk(value);
  return parts.join(" ").replace(/\|c[0-9a-fA-F]{8}|\|r/g, "").replace(/\s+/g, " ").trim();
}

function buildDungeons(savedDir) {
  const empty = { dungeons: [], done: {}, log: {} };
  const root = foreverRoot(savedDir);
  const parents = loadParents(root);
  const zoneKey = new Map();
  for (const dungeon of EARLY_DUNGEONS) for (const zone of dungeon.zones) zoneKey.set(zone, dungeon.key);
  const byKey = new Map(EARLY_DUNGEONS.map(d => [d.key, []]));
  const seen = new Map(EARLY_DUNGEONS.map(d => [d.key, new Set()]));
  const catalog = new Map();

  const assign = (key, quest) => {
    if (!key || !byKey.has(key) || seen.get(key).has(quest.id)) return;
    seen.get(key).add(quest.id);
    const clear = DUNGEON_CLEAR[key].test(`${quest.name} ${quest.blurb || ""}`) ? 1 : 0;
    byKey.get(key).push([quest.id, quest.name, quest.level || 0, quest.req || 1, quest.classes || 0, clear, quest.preAny, quest.preAll, quest.ex, quest.blurb || "", [], quest.alliance === false ? 0 : 1]);
  };

  const toc = path.join(root, "Interface", "AddOns", "QuestieDB", "QuestieDB_Forever.toc");
  if (fs.existsSync(toc)) {
    const text = fs.readFileSync(toc, "utf8");
    const re = /^## X-Quest-(\d+)-S: (\S+)/gm;
    let match;
    while ((match = re.exec(text))) {
      let row;
      try { row = cbor(Buffer.from(match[2], "base64")); } catch { continue; }
      if (!row || typeof row !== "object") continue;
      const name = asText(row[1]);
      if (!name) continue;
      const races = typeof row[6] === "number" ? row[6] : 0;
      const alliance = allianceQuest(races);
      const zone = typeof row[17] === "number" ? row[17] : 0;
      const level = typeof row[5] === "number" && row[5] > 0 ? row[5] : 0;
      const quest = {
        id: Number(match[1]),
        name,
        level,
        req: typeof row[4] === "number" && row[4] > 0 ? row[4] : 1,
        classes: typeof row[7] === "number" ? row[7] : 0,
        preAny: idList(row[13]),
        preAll: idList(row[12]),
        ex: idList(row[16]),
        blurb: flatText(row[8]).slice(0, 160),
        alliance,
        next: idList(row[22]),
        breadcrumbs: idList(row[28]),
        breadcrumb: (typeof row[27] === "number" && row[27] > 0) || /^speak with /i.test(flatText(row[8])),
      };
      catalog.set(quest.id, quest);
      let key = null;
      const walked = new Set();
      let area = zone;
      while (area > 0 && !walked.has(area)) {
        if (zoneKey.has(area)) { key = zoneKey.get(area); break; }
        walked.add(area);
        area = parents.get(area) || 0;
      }
      if (key === "gnomer" && zone === 133 && level < 18 && !DUNGEON_NAME.some(([pattern, nameKey]) => nameKey === "gnomer" && pattern.test(name))) key = null;
      if (!key) {
        const hit = DUNGEON_NAME.find(([pattern]) => pattern.test(`${name} ${quest.blurb}`));
        if (hit) key = hit[1];
      }
      if (!alliance && !DUNGEON_NAME.some(([pattern]) => pattern.test(`${name} ${quest.blurb}`))) continue;
      assign(key, quest);
    }
  }

  const done = {};
  const log = {};
  try {
    const parsed = parseLuaFile(path.join(savedDir, "Questie.lua"));
    const chars = parsed.QuestieConfig?.char || {};
    for (const [id, name] of ROSTER) {
      const complete = chars[name]?.complete;
      if (!complete) { done[id] = []; continue; }
      done[id] = Object.keys(complete).map(Number).filter(n => Number.isInteger(n) && complete[n] === true);
    }
  } catch { /* Questie save missing */ }

  try {
    const slots = charSlots(savedDir);
    const parsed = load(savedDir, "DataStore_Quests.lua");
    const rows = nums(parsed.DataStore_Quests_Characters);
    for (const [id, name] of ROSTER) {
      const index = slots.get(name);
      const row = index == null ? null : rows[index];
      const ids = [];
      if (row?.Quests) {
        const headers = nums(row.QuestHeaders);
        nums(row.Quests).forEach(value => {
          if (value == null) return;
          const questID = bits(value, 6, 18);
          const header = headers[bits(value, 1, 5) - 1] || "";
          ids.push(questID);
          const key = DUNGEON_HEADER.get(String(header).toLowerCase());
          const quest = catalog.get(questID);
          if (key && quest) assign(key, quest);
        });
      }
      log[id] = ids;
    }
  } catch { /* quest log missing */ }

  if (fs.existsSync(toc)) {
    const text = fs.readFileSync(toc, "utf8");
    const re8 = /^## X-Quest-(\d+)-8: (\S+)/gm;
    const owned = new Map();
    for (const [key, ids] of seen) for (const id of ids) owned.set(id, key);
    let match;
    while ((match = re8.exec(text))) {
      const id = Number(match[1]);
      const key = owned.get(id);
      if (!key) continue;
      let row;
      try { row = cbor(Buffer.from(match[2], "base64")); } catch { continue; }
      const blurb = questBlurb(row);
      const quests = byKey.get(key);
      const item = quests.find(q => q[0] === id);
      if (!item) continue;
      if (blurb) item[9] = blurb;
      if (DUNGEON_CLEAR[key].test(`${item[1]} ${blurb}`)) item[5] = 1;
    }
  }

  const prevOf = new Map();
  for (const quest of catalog.values()) {
    for (const nextId of quest.next) {
      if (!prevOf.has(nextId)) prevOf.set(nextId, []);
      prevOf.get(nextId).push(quest);
    }
  }
  for (const quests of byKey.values()) {
    for (const item of quests) {
      if ((item[6] && item[6].length) || (item[7] && item[7].length)) continue;
      const child = catalog.get(item[0]);
      const crumbs = new Set(child?.breadcrumbs || []);
      let prevQuest = (prevOf.get(item[0]) || []).find(prev => {
        if (!prev || prev.id === item[0]) return false;
        if (item[11] === 1 && prev.alliance === false) return false;
        if (prev.breadcrumb || crumbs.has(prev.id)) return false;
        return true;
      });
      // The baked record leaves Grime-Encrusted Ring with no next step. Questie's Alliance correction points it at Return of the Ring.
      if (!prevQuest && item[0] === 2947) prevQuest = catalog.get(2945);
      if (!prevQuest) continue;
      item[7] = [prevQuest.id];
    }
  }

  const dungeons = EARLY_DUNGEONS.map(dungeon => ({
    key: dungeon.key,
    name: dungeon.name,
    lvl: dungeon.lvl,
    quests: collapseQuests(byKey.get(dungeon.key)),
  }));
  return { dungeons, done, log };
}

function collapseQuests(quests) {
  const groups = new Map();
  for (const quest of quests) {
    const key = `${quest[1]}\n${quest[9]}\n${quest[11]}\n${quest[4]}`;
    const prev = groups.get(key);
    if (!prev) { groups.set(key, quest); continue; }
    prev[10] = [...(prev[10] || []), quest[0]];
    if (quest[5]) prev[5] = 1;
  }
  return [...groups.values()].sort((a, b) => a[2] - b[2] || a[1].localeCompare(b[1]));
}

function buildGear(dir) {
  const byChar = {};
  const file = path.join(dir, "DataStore_Inventory.lua");
  if (!fs.existsSync(file)) return byChar;
  let parsed;
  try { parsed = load(dir, "DataStore_Inventory.lua"); } catch { return byChar; }
  const slots = charSlots(dir);
  const rows = nums(parsed.DataStore_Inventory_Characters);
  for (const [id, name] of ROSTER) {
    const row = slots.has(name) ? rows[slots.get(name)] : null;
    if (!row?.Inventory) continue;
    const worn = nums(row.Inventory).map((link, i) => {
      if (typeof link !== "string") return null;
      const label = linkName(link);
      if (!label) return null;
      const quality = Number((link.match(/IQ(\d)/) || [])[1] || 1);
      const itemId = Number((link.match(/Hitem:(\d+)/) || [])[1] || 0) || null;
      return [GEAR_SLOTS[i] || "Slot", label, quality, itemId];
    }).filter(Boolean);
    if (!worn.length && !row.averageItemLvl) continue;
    byChar[id] = [row.averageItemLvl ? Math.round(row.averageItemLvl * 10) / 10 : 0, worn];
  }
  return byChar;
}

function buildRep(dir) {
  const byChar = {};
  const file = path.join(dir, "DataStore_Reputations.lua");
  if (!fs.existsSync(file)) return byChar;
  let parsed;
  try { parsed = load(dir, "DataStore_Reputations.lua"); } catch { return byChar; }
  const slots = charSlots(dir);
  const rows = nums(parsed.DataStore_Reputations_Characters);
  for (const [id, name] of ROSTER) {
    const row = slots.has(name) ? rows[slots.get(name)] : null;
    if (!row?.Factions) continue;
    const have = new Map(Object.entries(row.Factions).map(([k, v]) => [Number(k), v]));
    const order = [...REP_ORDER.filter(fid => have.has(fid)), ...[...have.keys()].filter(fid => !REP_ORDER.includes(fid)).sort((a, b) => a - b)];
    const factions = [];
    for (const fid of order) {
      const decoded = decodeRep(have.get(fid));
      if (!decoded) continue;
      factions.push([REP_NAMES[fid] || `Faction ${fid}`, ...decoded]);
    }
    if (factions.length) byChar[id] = [row.guildName || "", factions];
  }
  return byChar;
}

// Alliance taxi nodes we care about for leveling. Continent guessed from the name.
const FLIGHT_FOCUS = [2, 4, 5, 6, 7, 8, 12, 14, 16, 19, 26, 27, 28, 31, 32, 33, 37, 39, 41, 43, 45, 66, 67];

function flightContinent(name) {
  if (/Teldrassil|Darkshore|Ashenvale|Stonetalon|Desolace|Dustwallow|Theramore|Feralas|Tanaris|Barrens|Thousand Needles|Silithus|Un'Goro|Felwood|Moonglade|Winterspring|Azshara|Durotar|Mulgore|Orgrimmar|Thunder Bluff/i.test(name)) return "Kalimdor";
  return "EK";
}

function buildFlights(dir) {
  const empty = { nodes: [], chars: {} };
  const file = path.join(dir, "AllTheThings.lua");
  if (!fs.existsSync(file)) return empty;
  const text = fs.readFileSync(file, "utf8");
  const names = new Map();
  const nameBlock = text.match(/\["LocalizedFlightPathNames"\] = \{([\s\S]*?)\n\}/);
  if (nameBlock) {
    let idx = 1;
    for (const line of nameBlock[1].split("\n")) {
      const t = line.trim();
      if (!t) continue;
      const keyed = t.match(/^\[(\d+)\]\s*=\s*"((?:\\.|[^"\\])*)",?$/);
      if (keyed) {
        names.set(Number(keyed[1]), JSON.parse(`"${keyed[2]}"`));
        continue;
      }
      if (t === "nil," || t === "nil") { idx++; continue; }
      const q = t.match(/^"((?:\\.|[^"\\])*)",?$/);
      if (q) { names.set(idx, JSON.parse(`"${q[1]}"`)); idx++; continue; }
      idx++;
    }
  }
  const byName = new Map();
  const re = /\["Player-[^"]+"\] = \{/g;
  let m;
  while ((m = re.exec(text))) {
    const start = m.index;
    const nextPlayer = text.indexOf('\n["Player-', start + 10);
    const accountWide = text.indexOf("\nATTAccountWide", start + 10);
    let end = text.length;
    if (nextPlayer > 0) end = Math.min(end, nextPlayer);
    if (accountWide > 0) end = Math.min(end, accountWide);
    const chunk = text.slice(start, end);
    const name = (chunk.match(/\["name"\] = "([^"]+)"/) || [])[1];
    if (!name) continue;
    const fp = chunk.match(/\["FlightPaths"\] = \{([\s\S]*?)\}/);
    const ids = fp ? [...fp[1].matchAll(/\[(\d+)\]\s*=\s*1/g)].map(x => Number(x[1])) : [];
    const played = Number((chunk.match(/\["lastPlayed"\] = (\d+)/) || [])[1] || 0);
    const prev = byName.get(name);
    if (!prev || ids.length > prev.ids.length || (ids.length === prev.ids.length && played >= prev.played)) {
      byName.set(name, { ids, played });
    }
  }
  const chars = {};
  const seen = new Set(FLIGHT_FOCUS);
  for (const [id, name] of ROSTER) {
    const hit = byName.get(name);
    const ids = hit ? [...new Set(hit.ids)].sort((a, b) => a - b) : [];
    chars[id] = ids;
    for (const fp of ids) seen.add(fp);
  }
  const nodes = [...seen]
    .filter(id => names.has(id) && !/^zzOLD/i.test(names.get(id)))
    .sort((a, b) => a - b)
    .map(id => [id, names.get(id), flightContinent(names.get(id))]);
  return { nodes, chars };
}

function build(dir, priceBook) {
  const characters = load(dir, "DataStore_Characters.lua");
  const ids = load(dir, "DataStore.lua");
  const crafts = load(dir, "DataStore_Crafts.lua");
  const containers = load(dir, "DataStore_Containers.lua");
  let brother = {};
  try { brother = load(dir, "BagBrother.lua"); } catch { /* bags stay unscanned */ }

  const idToName = new Map();
  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith(".lua") || name.endsWith(".bak")) continue;
    const buf = fs.readFileSync(path.join(dir, name));
    if (buf.includes(0)) continue;
    const text = buf.toString("utf8");
    const re = /item:(\d+)[^|\r\n]*\|h\[([^\]]+)\]\|h/g;
    let m;
    while ((m = re.exec(text))) if (!idToName.has(Number(m[1]))) idToName.set(Number(m[1]), m[2]);
  }
  const auction = loadAuction(dir, idToName);
  for (const name of [...priceBook.keys()]) {
    const quote = auction.book.get(name);
    if (quote) priceBook.set(name, { price: quote.price, listed: quote.listed });
  }

  const names = nums(ids.DataStore_CharacterIDs.List);
  const info = nums(characters.DataStore_Characters_Info);
  const craftChars = nums(crafts.DataStore_Crafts_Characters);
  const contChars = nums(containers.DataStore_Containers_Characters);
  const byName = new Map();
  names.forEach((full, i) => {
    const name = String(full).split(".").pop();
    byName.set(name, { info: info[i], crafts: craftChars[i], cont: contChars[i] });
  });

  const bagsByName = new Map();
  for (const realm of Object.values(brother.BrotherBags || {})) {
    if (!realm || typeof realm !== "object") continue;
    for (const [name, data] of Object.entries(realm)) {
      if (data && typeof data === "object" && data.class) bagsByName.set(name, data);
    }
  }

  const chars = {};
  const scan = {};
  const gold = [];
  const bags = [];
  const inv = {};
  let latest = 0;

  for (const [id, name, planned] of ROSTER) {
    const row = byName.get(name);
    if (!row?.info) {
      bags.push([id, null, null]);
      continue;
    }
    const infoRow = row.info;
    const level = bits(infoRow.BaseInfo, 0, 7);
    const logout = infoRow.lastLogoutTimestamp || infoRow.lastUpdate || 0;
    if (logout > latest) latest = logout;
    const known = knownSkills(row.crafts);
    const bro = bagsByName.get(name);
    let used = 0;
    let total = 0;
    if (bro) {
      used += occupied(bro[0]);
      total += bro[0]?.size || 0;
      for (const slot of [1, 2, 3, 4]) {
        const b = bro[slot];
        const itemID = bagItemId(b?.link);
        if (!itemID) continue;
        const label = idToName.get(itemID) || "";
        if (/quiver|ammo pouch/i.test(label)) continue;
        used += occupied(b);
        total += b.size || 0;
      }
    } else if (row.cont?.bagInfo) {
      total = bits(row.cont.bagInfo, 0, 10);
      used = Math.max(0, total - Number(BigInt(row.cont.bagInfo) >> 10n));
    }
    const sk = planned.map(prof => (prof && known[prof] ? known[prof].rank : null));
    const repl = {};
    for (const prof of planned) if (prof && known[prof]) repl[prof] = "";
    if (planned.includes("Mining") && !known.Mining && known.Skinning) repl.Mining = `Has Skinning ${known.Skinning.rank} instead`;
    let flag = "";
    if (id === "corwyn" && known.Tailoring && known.Skinning && !known.Mining) {
      flag = `Tailoring is ${known.Tailoring.rank}. Skinning is ${known.Skinning.rank} and still in the Mining slot, so drop Skinning for Mining when you can.`;
    }
    if (id === "fatal" && known.Enchanting) {
      const skin = known.Skinning ? ` Skinning is ${known.Skinning.rank}.` : "";
      flag = `Enchanting is trained at ${known.Enchanting.rank}.${skin}`;
    }
    chars[id] = {
      lvl: level,
      zone: infoRow.zone || "",
      sub: infoRow.subZone && infoRow.subZone !== infoRow.zone ? infoRow.subZone : "",
      xp: infoRow.XP || 0,
      maxXP: infoRow.maxXP || 0,
      rest: infoRow.restXP || 0,
      logout,
      gold: infoRow.money || 0,
      played: infoRow.played || 0,
      playedLevel: infoRow.playedThisLevel || 0,
      sk,
      repl,
      flag,
      profs: Object.entries(known).map(([n, s]) => [n, s.rank, s.max, "", kindOf(n)]),
    };
    scan[id] = [used, total, chars[id].xp, chars[id].maxXP, chars[id].rest, chars[id].zone, chars[id].sub, logout];
    gold.push([id, chars[id].gold]);

    const equipped = new Set();
    const reg = [1, 2, 3, 4].map(slot => {
      const b = bro?.[slot];
      const itemID = bagItemId(b?.link);
      if (!itemID) return null;
      equipped.add(itemID);
      const label = idToName.get(itemID) || `Item ${itemID}`;
      return [label, b.size || 0];
    });
    const profBag = bro?.[5];
    const profID = bagItemId(profBag?.link);
    let prof = null;
    if (profID) {
      equipped.add(profID);
      prof = [idToName.get(profID) || `Item ${profID}`, profBag.size || 0];
    }
    const loose = [];
    const pack = bro?.[0]?.items || {};
    for (const raw of Object.values(pack)) {
      const itemID = bagItemId(raw);
      if (!itemID || equipped.has(itemID)) continue;
      const label = idToName.get(itemID);
      if (label && BAG_NAME.test(label)) loose.push(label);
    }
    const profLoose = loose.filter(label => PROF_BAG.test(label));
    const plainLoose = loose.filter(label => !PROF_BAG.test(label));
    const empty = reg.findIndex(b => !b || !b[0]);
    if (plainLoose.length && empty >= 0) reg[empty] = [null, 0, `Equip ${plainLoose[0]}`];
    if (profLoose.length && prof && prof[0] !== profLoose[0]) prof[2] = `swap for ${profLoose[0].replace(/^Apprentice's /, "")}`;
    bags.push([id, bro ? reg : null, bro ? prof : null]);

    const totals = new Map();
    for (const [bagID, container] of Object.entries(row.cont?.Containers || {})) {
      if (!container || typeof container !== "object") continue;
      const idNum = Number(bagID);
      const holder = linkName(container.link) || "";
      const where = (Number.isFinite(idNum) && idNum >= 0 && idNum <= 5 && !/bank/i.test(holder)) ? "bags" : "bank";
      const itemMap = container.items || {};
      const linkMap = container.links || {};
      const slots = new Set([...Object.keys(itemMap), ...Object.keys(linkMap)].filter(k => /^-?\d+$/.test(k)));
      for (const slot of slots) {
        const decoded = decodeSlot(itemMap[slot]);
        const named = linkName(linkMap[slot]);
        const itemName = named || (decoded ? idToName.get(decoded.itemID) : null);
        if (!itemName || /bank tab bag/i.test(itemName)) continue;
        const qty = decoded?.count || 1;
        const key = `${itemName}|${where}`;
        totals.set(key, (totals.get(key) || 0) + qty);
      }
    }
    inv[id] = [...totals.entries()].map(([key, qty]) => {
      const [itemName, where] = key.split("|");
      const quote = auction.book.get(itemName);
      if (quote) priceBook.set(itemName, { price: quote.price, listed: quote.listed });
      const price = priceBook.get(itemName);
      return [itemName, qty, where, price ? price.price : null, price ? price.listed : 0];
    }).sort((a, b) => ((b[3] || 0) * b[1]) - ((a[3] || 0) * a[1]) || b[1] - a[1] || a[0].localeCompare(b[0]));
  }

  gold.sort((a, b) => b[1] - a[1]);
  const missing = ROSTER.filter(([id, name]) => !chars[id]).map(([, name]) => name);
  const label = new Date(latest * 1000).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  return {
    label,
    latestLogout: latest,
    scannedCount: Object.keys(scan).length,
    missingNote: missing.length ? `${missing.join(" and ")} ${missing.length > 1 ? "haven't" : "hasn't"} been scanned yet.` : "Every roster character has been scanned.",
    auction: { at: auction.at, count: auction.count, day: auction.day },
    prices: Object.fromEntries([...priceBook.entries()].filter(([, v]) => v.price != null).map(([n, v]) => [n, [v.price, v.listed]])),
    quests: buildQuests(dir),
    log: buildLog(dir, idToName),
    dungeons: buildDungeons(dir),
    gear: buildGear(dir),
    rep: buildRep(dir),
    flights: buildFlights(dir),
    chars, scan, gold, bags, inv,
  };
}

function keepPriorAuction(generated, html) {
  if (generated.auction?.at) return generated;
  let prior;
  try { prior = readGenerated(html); } catch { return generated; }
  if (!prior.auction?.at) return generated;
  generated.auction = prior.auction;
  generated.prices = { ...(prior.prices || {}), ...(generated.prices || {}) };
  return generated;
}

function js(value) {
  return JSON.stringify(value, null, 2).replace(/</g, "\\u003c");
}

function writeRoster(generated) {
  fs.mkdirSync(dataDir, { recursive: true });
  const body = js(generated);
  fs.writeFileSync(rosterJsonPath, body + "\n");
  fs.writeFileSync(
    rosterJsPath,
    `/* Generated roster scan — do not edit. Run: python tools/import_roster.py */\nconst GENERATED = ${body};\n`
  );
}

function detachGenerated(html) {
  html = html.replace(/\r?\n?\/\* BEGIN GENERATED SCAN \*\/[\s\S]*?\/\* END GENERATED SCAN \*\/\r?\n?/, "\n");
  if (!/src=["']data\/roster\.js["']/.test(html)) {
    // Load scan data before the main app script (the last <script> without src).
    const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>/gi)];
    const last = scripts.filter(m => !/\ssrc\s*=/i.test(m[0])).at(-1);
    if (last) {
      html = html.slice(0, last.index) + `<script src="data/roster.js"></script>\n` + html.slice(last.index);
    }
  }
  return html;
}

function patch(html, generated) {
  writeRoster(generated);
  html = detachGenerated(html);
  if (!html.includes("function applyRoster(")) {
    html = html.replace("const roleName={tank:\"Tank\",heal:\"Healer\",dps:\"DPS\"};",
      `const roleName={tank:"Tank",heal:"Healer",dps:"DPS"};
function applyRoster(){
  if(!GENERATED.chars) return;
  chars.forEach(c=>{
    const s=GENERATED.chars[c.id]; if(!s) return;
    if(s.lvl!=null) c.lvl=s.lvl;
    if(s.zone!=null) c.zone=s.zone;
    if(s.sk){c.sk=(c.sk||[0,0]).slice(); s.sk.forEach((v,i)=>{if(v!=null) c.sk[i]=v})}
    if(s.repl) c.p.forEach(p=>{if(!p||s.repl[p[0]]==null) return; p[2]=s.repl[p[0]]?p[2]:false; p[3]=s.repl[p[0]]||""});
  });
  const bar=document.querySelector(".scanbar span");
  if(bar&&GENERATED.label) bar.textContent="Levels, zones and skills were last filled in from the addon scan on "+GENERATED.label+". Anything you type here overrides them.";
  const sk=document.querySelector("#skills .sh p");
  if(sk&&GENERATED.label) sk.textContent="Read from the Altoholic scan on "+GENERATED.label+". "+(GENERATED.missingNote||"");
  const bagsP=document.querySelector("#bags .sh p");
  if(bagsP&&GENERATED.label) bagsP.textContent="Who has an empty bag slot, from the Bagnon save on "+GENERATED.label+". Send new bags to the gold rows first.";
  const scanned=document.getElementById("mkScanned");
  if(scanned&&GENERATED.scannedCount!=null) scanned.innerHTML=GENERATED.scannedCount+"<small> / "+chars.length+"</small>";
  const fresh=document.getElementById("fresh"); if(fresh&&GENERATED.label) fresh.textContent="Last updated "+GENERATED.label;
  const footFresh=document.getElementById("footFresh"); if(footFresh&&GENERATED.label) footFresh.textContent="Last updated "+GENERATED.label;
  const learned=new Set(Object.values(GENERATED.chars).flatMap(c=>(c.profs||[]).map(p=>p[0])));
  document.querySelectorAll("#mats h3").forEach(h=>{
    const name=h.childNodes[0]&&h.childNodes[0].textContent.trim();
    if(learned.has(name)) h.querySelector(".todo")?.remove();
  });
}
applyRoster();`);
  }
  if (!html.includes("function applySkills(")) {
    html = html.replace("const recWord=", `function applySkills(){
  if(!GENERATED.chars) return;
  SK.forEach(s=>{
    const g=GENERATED.chars[s.id]; if(!g||!g.profs) return;
    g.profs.forEach(p=>{
      let row=s.profs.find(x=>x[0]===p[0]);
      if(!row){s.profs.push(p.slice()); return}
      if(p[1]){row[1]=p[1]; row[2]=p[2]; row[3]=""; row[4]=p[4]}
    });
    if(g.flag) s.flag=g.flag;
  });
}
applySkills();
const recWord=`);
  }
  html = html.replace(/const SCAN=\{[\s\S]*?\};/, "const SCAN=GENERATED.scan;");
  html = html.replace(/const GOLD=\[[\s\S]*?\];/, "const GOLD=GENERATED.gold;");
  html = html.replace(/const BAGS=\[[\s\S]*?\];/, "const BAGS=GENERATED.bags;");
  html = html.replace(/const INV=\{[\s\S]*?\};/, "const INV=GENERATED.inv;");
  html = html.replace(
    'new Date(1794505403e3)',
    'new Date((GENERATED.latestLogout||0)*1000)'
  );
  html = html.replace(
    "Log out or /reload in game to refresh the save files, then ask Claude to rescan.",
    "Log out or /reload in game, run python tools/import_roster.py, then click Reset to scan values."
  );
  html = html.replace(
    "Log out or /reload in game, run tools/refresh.bat, then click Reset to scan values.",
    "Log out or /reload in game, run python tools/import_roster.py, then click Reset to scan values."
  );
  html = html.replace(
    '<div class="stat"><b>7<small> / 9</small></b><span>Characters scanned</span></div>',
    '<div class="stat"><b id="mkScanned">7<small> / 9</small></b><span>Characters scanned</span></div>'
  );
  return applyMarket(html, generated);
}

function applyMarket(html, generated) {
  if (!generated.auction?.at) return html;
  const book = new Map(Object.entries(generated.prices || {}).map(([n, v]) => [n, { price: v[0], listed: v[1] }]));
  const when = new Date(generated.auction.at * 1000);
  const stamp = `${when.toLocaleString("en-US", { month: "short", day: "numeric" })} at ${when.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
  html = html.replace(/Auctionator full scan on [^.]+\./, `Auctionator full scan on ${stamp}.`);
  html = html.replace(/(<div class="stat"><b>)[\d,]+(<\/b><span>Items priced<\/span>)/, `$1${generated.auction.count.toLocaleString("en-US")}$2`);
  let hold = 0;
  for (const rows of Object.values(generated.inv || {})) for (const r of rows) if (r[3]) hold += r[3] * r[1];
  const gold = (generated.gold || []).reduce((a, g) => a + g[1], 0);
  html = html.replace(/(<div class="stat"><b>)[^<]+(<\/b><span>Everything you hold, at AH prices<\/span>)/, `$1${money(hold)}$2`);
  html = html.replace(/(<div class="stat"><b>)[^<]+(<\/b><span>Gold on hand<\/span>)/, `$1${money(gold)}$2`);
  const linen = quoteName(book, "Linen Cloth");
  const leather = quoteName(book, "Light Leather");
  const bar = quoteName(book, "Copper Bar");
  if (linen && leather && bar) {
    const call = `<p><b>Sell the scarce stacks, and buy the common mats.</b> Linen is ${money(linen.price)} with ${linen.listed.toLocaleString("en-US")} listed, Light Leather ${money(leather.price)}, Copper Bar ${money(bar.price)}.</p><p>What you hold prices to ${money(hold)}, against ${money(gold)} on hand. Those mats still get the crafts to 150, and buying them costs less than the riding fund.</p>`;
    html = html.replace(/<div class="callout"><p><b>Sell (?:very little|the scarce stacks)[\s\S]*?<\/div>/, `<div class="callout">${call}</div>`);
  }
  const tips = priceTips(book);
  const prices = html.match(/const PRICES=(\[[\s\S]*?\]);/);
  if (prices) {
    const groups = JSON.parse(prices[1]);
    for (const group of groups) {
      group[1] = group[1].map(([name, price, listed]) => {
        const q = quoteName(book, name);
        return q ? [name, q.price, q.listed] : [name, price, listed];
      });
      if (tips[group[0]]) group[2] = tips[group[0]];
    }
    const body = groups.map(g => ` ${JSON.stringify(g)}`).join(",\n");
    html = html.replace(/const PRICES=\[[\s\S]*?\];/, `const PRICES=[\n${body}];`);
  }
  const lists = marketLists(book, generated.inv);
  const dump = (name, rows) => {
    const body = rows.map(r => ` ${JSON.stringify(r)}`).join(",\n");
    html = html.replace(new RegExp(`const ${name}=\\[[\\s\\S]*?\\];`), `const ${name}=[\n${body}];`);
  };
  dump("SELL", lists.sell);
  dump("KEEP", lists.keep);
  dump("SKIP", lists.skip);
  return html;
}

function readGenerated(html) {
  if (fs.existsSync(rosterJsonPath)) {
    return JSON.parse(fs.readFileSync(rosterJsonPath, "utf8"));
  }
  const m = html && html.match(/const GENERATED = (\{[\s\S]*?\});\r?\n\/\* END GENERATED SCAN \*\//);
  if (!m) throw new Error("No roster scan yet. Run python tools/import_roster.py first.");
  return JSON.parse(m[1]);
}

function applyAuctionOnly(html, dir) {
  const generated = readGenerated(html);
  const auction = loadAuction(dir, new Map());
  if (!auction.at) throw new Error("No Auctionator scan in SavedVariables.");
  const prices = { ...(generated.prices || {}) };
  for (const name of new Set([...Object.keys(prices), ...harvestPrices(html).keys()])) {
    const quote = auction.book.get(name) || auction.book.get(PRICE_ALIAS[name]);
    if (quote) prices[name] = [quote.price, quote.listed];
  }
  generated.prices = prices;
  generated.auction = { at: auction.at, count: auction.count, day: auction.day };
  for (const rows of Object.values(generated.inv || {})) {
    for (const row of rows) {
      const quote = auction.book.get(row[0]) || auction.book.get(PRICE_ALIAS[row[0]]);
      if (!quote) continue;
      row[3] = quote.price;
      row[4] = quote.listed;
    }
  }
  writeRoster(generated);
  html = detachGenerated(html);
  return { html: applyMarket(html, generated), auction };
}

const dir = findSavedDir();
const html = fs.existsSync(pagePath) ? fs.readFileSync(pagePath, "utf8") : "";

if (ahOnly) {
  if (!html) throw new Error("index.html is missing");
  const { html: next, auction } = applyAuctionOnly(html, dir);
  const stamp = new Date(auction.at * 1000).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  if (dry) {
    console.log(`auction ${stamp}  priced ${auction.count}`);
    process.exit(0);
  }
  fs.writeFileSync(pagePath, next);
  console.log(`Updated auction prices in ${pagePath}`);
  console.log(`Auction scan ${stamp}. ${auction.count} items priced. Roster was left as it was.`);
  process.exit(0);
}

const generated = keepPriorAuction(build(dir, harvestPrices(html)), html);

if (dry) {
  for (const [id, name] of ROSTER) {
    const c = generated.chars[id];
    if (!c) { console.log(`${name}: not scanned`); continue; }
    const profs = c.profs.map(p => `${p[0]} ${p[1]}/${p[2]}`).join(", ") || "no professions";
    const playedH = Math.round((c.played || 0) / 360) / 10;
    console.log(`${name}  lv ${c.lvl}  ${c.zone}${c.sub ? " / " + c.sub : ""}  ${c.gold}c  played ${playedH}h  bags ${generated.scan[id][0]}/${generated.scan[id][1]}  ${profs}`);
  }
  console.log(`scan ${generated.label}  gold rows ${generated.gold.length}  missing: ${generated.missingNote}`);
  for (const [id, name] of ROSTER) {
    const zones = generated.quests[id];
    if (!zones) continue;
    const n = zones.reduce((a, z) => a + z[1].length, 0);
    console.log(`quests ${name}: ${n} across ${zones.length} zones (${zones.slice(0, 3).map(z => z[0] + " " + z[1].length).join(", ")})`);
  }
  const leif = generated.inv.leif?.find(r => r[0] === "Light Leather");
  console.log("Leif Light Leather:", leif ? leif.join(" ") : "not found");
  const book = new Map(Object.entries(generated.prices).map(([n, v]) => [n, { price: v[0], listed: v[1] }]));
  const lists = marketLists(book, generated.inv);
  let hold = 0;
  for (const rows of Object.values(generated.inv)) for (const r of rows) if (r[3]) hold += r[3] * r[1];
  console.log(`auction ${new Date(generated.auction.at * 1000).toLocaleString("en-US")}  priced ${generated.auction.count}  hold ${hold}c  gold ${generated.gold.reduce((a, g) => a + g[1], 0)}c`);
  console.log("SELL", lists.sell.map(r => r[0] + " x" + r[1]).join(", "));
  console.log("KEEP", lists.keep.map(r => r[0] + " x" + r[1]).join(", "));
  console.log("SKIP", lists.skip.map(r => r[0] + " x" + r[1]).join(", "));
  for (const [id, name] of ROSTER) {
    const log = generated.log[id];
    const gear = generated.gear[id];
    const rep = generated.rep[id];
    const logN = log ? log.reduce((n, z) => n + z[1].length, 0) : 0;
    const repBit = rep ? rep[1].slice(0, 2).map(f => `${f[0]} ${f[1]}`).join(", ") : "no rep";
    console.log(`extra ${name}: log ${logN}  ilvl ${gear ? gear[0] : "—"} (${gear ? gear[1].length : 0} slots)  ${repBit}`);
  }
  process.exit(0);
}

if (!html) throw new Error("index.html is missing");
fs.writeFileSync(pagePath, patch(html, generated));
console.log(`Updated ${pagePath}`);
console.log(`Wrote ${path.relative(root, rosterJsonPath)} and ${path.relative(root, rosterJsPath)}`);
console.log(`${generated.scannedCount} characters, scan ${generated.label}. ${generated.missingNote}`);
