// Usage: node validate.js <page.html>
// Checks the page's CASE block: money is conserved at every node, and columns 0 and 3 each sum to
// `total`, in both death orders. Reads the file only; makes no network call.
const fs = require("fs");

const src = fs.readFileSync(process.argv[2], "utf8");
const m = src.match(/const CASE=([\s\S]*?);\n\/\* ===== end CASE/);
if (!m) {
  console.log("FAIL: CASE block not found");
  process.exit(1);
}
const CASE = Function("return " + m[1])();
let ok = true;

for (const k of ["A", "B"]) {
  const x = CASE.flows[k];
  const out = {};
  const inn = {};
  x.links.forEach((l) => {
    out[l.source] = (out[l.source] || 0) + l.value;
    inn[l.target] = (inn[l.target] || 0) + l.value;
  });
  const ids = new Set(x.nodes.map((n) => n.id));
  x.links.forEach((l) => {
    if (!ids.has(l.source) || !ids.has(l.target)) {
      ok = false;
      console.log(k, "link to unknown node", l.source, "->", l.target);
    }
  });
  x.nodes.forEach((n) => {
    if (n.col < 3 && Math.abs((out[n.id] || 0) - n.value) > 0.01) {
      ok = false;
      console.log(k, n.id, "outflow", out[n.id] || 0, "≠ value", n.value);
    }
    if (n.col > 0 && Math.abs((inn[n.id] || 0) - n.value) > 0.01) {
      ok = false;
      console.log(k, n.id, "inflow", inn[n.id] || 0, "≠ value", n.value);
    }
  });
  const c0 = x.nodes.filter((n) => n.col === 0).reduce((a, n) => a + n.value, 0);
  const c3 = x.nodes.filter((n) => n.col === 3).reduce((a, n) => a + n.value, 0);
  if (Math.abs(c0 - x.total) > 0.01 || Math.abs(c3 - x.total) > 0.01) {
    ok = false;
    console.log(k, "column 0", c0, "column 3", c3, "total", x.total);
  }
  console.log(k, "column 0 =", c0.toFixed(2), "column 3 =", c3.toFixed(2), "total =", x.total);
}

console.log(ok ? "PASS: money balances at every node in both orders" : "FAIL");
process.exit(ok ? 0 : 1);
