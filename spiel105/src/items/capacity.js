function capacity(p) {
  if (p.test1015) return 40;
  return p.inv.includes("Großer Rucksack") ? 16 : p.inv.includes("Rucksack") ? 12 : 8;
}
