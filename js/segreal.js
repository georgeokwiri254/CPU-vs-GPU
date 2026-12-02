/* ============================================================================
 * SILICON EMPIRE - subsidiary markets at REAL-WORLD SIZE (DOM-free)
 *  The old segment markets started tiny in 1971 and grew by a formula, so by the 1990s the whole
 *  "chip-making equipment" market was $3.6M a month (real: ~$1.3B) and leading an industry earned
 *  almost nothing. Now each industry follows its real size by year (worldwide revenue, US$ billions
 *  per year, nominal; EST from industry reports - Gartner, SEMI, WSTS, IDC, Newzoo - rounded).
 *  Between anchors the size grows smoothly (log scale); after the last anchor it grows 5% a year.
 *  The real memory boom-and-bust and the 1983 video game crash are inside the numbers.
 *  CAPEX_MONTHS: what +$1 of monthly capacity costs to build, in months of that capacity
 *  (software and design firms scale cheaply; fabs, data centres and AI clusters are expensive).
 * ==========================================================================*/
(function (SE) {
  SE.SEG_REAL = {
    foundry: [[1971, 0.05], [1980, 0.2], [1987, 0.5], [1995, 5], [2000, 12], [2005, 18], [2010, 30], [2015, 45], [2020, 85], [2025, 170]],
    memory: [[1971, 0.05], [1975, 0.3], [1980, 2], [1985, 3], [1988, 9], [1990, 12], [1995, 41], [1998, 23], [2000, 50], [2001, 25], [2005, 50], [2010, 70], [2012, 55], [2018, 165], [2019, 110], [2021, 155], [2023, 92], [2025, 170]],
    packaging: [[1971, 0.1], [1980, 1], [1990, 3], [2000, 8], [2010, 22], [2020, 30], [2025, 45]],
    tools: [[1971, 0.05], [1980, 0.5], [1990, 2], [2000, 6], [2010, 10], [2020, 18], [2025, 25]],
    systems: [[1971, 8], [1977, 15], [1981, 30], [1990, 100], [1995, 150], [2000, 250], [2010, 400], [2020, 450], [2025, 500]],
    equipment: [[1971, 0.1], [1980, 1.5], [1985, 3], [1990, 8], [1995, 30], [2000, 48], [2002, 20], [2005, 33], [2009, 16], [2010, 40], [2015, 37], [2020, 71], [2022, 108], [2025, 115]],
    eda: [[1981, 0.1], [1985, 0.5], [1990, 1.5], [2000, 3.5], [2010, 5], [2020, 11], [2025, 18]],
    asic: [[1981, 0.5], [1990, 6], [2000, 15], [2010, 20], [2020, 30], [2025, 45]],
    gpu: [[1982, 0.05], [1990, 0.5], [1995, 2], [2000, 5], [2010, 15], [2016, 20], [2020, 35], [2023, 65], [2025, 150]],
    cloud: [[2006, 0.1], [2010, 5], [2015, 40], [2020, 130], [2025, 400]],
    ai: [[2012, 0.5], [2016, 3], [2020, 15], [2023, 50], [2025, 200]],
    os: [[1974, 0.01], [1980, 0.1], [1985, 1], [1990, 3], [1995, 8], [2000, 20], [2010, 35], [2020, 45], [2025, 55]],
    apps: [[1979, 0.05], [1985, 2], [1990, 8], [1995, 20], [2000, 50], [2010, 120], [2020, 250], [2025, 350]],
    games: [[1972, 0.01], [1978, 0.5], [1982, 3], [1985, 0.5], [1990, 8], [1995, 15], [2000, 20], [2010, 60], [2020, 160], [2025, 190]],
    data: [[1979, 0.02], [1985, 0.5], [1990, 2], [1995, 6], [2000, 12], [2010, 30], [2020, 70], [2025, 110]],
    quantum: [[2016, 0.05], [2020, 0.4], [2025, 1.5]]
  };
  SE.SEG_CAPEX = { foundry: 12, memory: 10, packaging: 6, tools: 2, systems: 3, equipment: 5, eda: 2, asic: 3, gpu: 3, cloud: 14, ai: 10, os: 2, apps: 2, games: 2, data: 3, quantum: 12 };
  const base = SE.segMarket;
  // worldwide market of an industry in $ per MONTH (nominal) at a fractional year
  SE.segRealMonthly = function (id, y) {
    const T = SE.SEG_REAL[id]; if (!T) return null;
    if (y < T[0][0]) return 0;
    let b = T[T.length - 1][1] * 1e9 * Math.pow(1.05, y - T[T.length - 1][0]);
    for (let i = 0; i < T.length - 1; i++) {
      const [y0, v0] = T[i], [y1, v1] = T[i + 1];
      if (y >= y0 && y <= y1) { b = v0 * 1e9 * Math.pow(v1 / v0, (y - y0) / (y1 - y0)); break; }
    }
    return b / 12;
  };
  SE.segMarket = function (s) {
    if (SE.yearFrac() < s.from) return 0;
    const m = SE.segRealMonthly(s.id, SE.yearFrac());
    return m == null ? base(s) : m;
  };
})(window.SE);
