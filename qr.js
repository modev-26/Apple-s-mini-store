// Générateur de code QR autonome (mode octet, correction M, versions 1 à 10).
// Fonctionne hors ligne. Vous n'avez pas besoin de modifier ce fichier.
function matriceQR(texte) {
  const donnees = new TextEncoder().encode(texte);
  const TOTAL = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
  const ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
  const BLOCS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  const ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

  let v = 0, capacite = 0;
  for (v = 1; v <= 10; v++) {
    capacite = TOTAL[v - 1] - ECC[v - 1] * BLOCS[v - 1];
    if (4 + (v < 10 ? 8 : 16) + donnees.length * 8 <= capacite * 8) break;
  }
  if (v > 10) throw new Error("Texte trop long pour le code QR");

  const bits = [];
  const pousser = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  pousser(4, 4);
  pousser(donnees.length, v < 10 ? 8 : 16);
  donnees.forEach((o) => pousser(o, 8));
  pousser(0, Math.min(4, capacite * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const mots = [];
  for (let i = 0; i < bits.length; i += 8) mots.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let b = 236; mots.length < capacite; b ^= 236 ^ 17) mots.push(b);

  // Reed-Solomon
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
  const ne = ECC[v - 1], nb = BLOCS[v - 1];
  const gen = new Array(ne).fill(0);
  gen[ne - 1] = 1;
  let racine = 1;
  for (let i = 0; i < ne; i++) {
    for (let j = 0; j < ne; j++) { gen[j] = mul(gen[j], racine); if (j + 1 < ne) gen[j] ^= gen[j + 1]; }
    racine = mul(racine, 2);
  }
  const court = Math.floor(capacite / nb), nCourts = nb - (capacite % nb);
  const blocs = [], eccs = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const bloc = mots.slice(k, (k += court + (i < nCourts ? 0 : 1)));
    const reste = new Array(ne).fill(0);
    bloc.forEach((o) => {
      const f = o ^ reste.shift();
      reste.push(0);
      gen.forEach((g, j) => (reste[j] ^= mul(g, f)));
    });
    blocs.push(bloc); eccs.push(reste);
  }
  const flux = [];
  for (let i = 0; i <= court; i++) blocs.forEach((b) => { if (i < b.length) flux.push(b[i]); });
  for (let i = 0; i < ne; i++) eccs.forEach((e) => flux.push(e[i]));

  // Motifs fixes
  const n = 17 + 4 * v;
  const m = Array.from({ length: n }, () => new Array(n).fill(false));
  const fixe = Array.from({ length: n }, () => new Array(n).fill(false));
  const poser = (x, y, noir) => { m[y][x] = noir; fixe[y][x] = true; };

  for (let i = 0; i < n; i++) { poser(6, i, i % 2 === 0); poser(i, 6, i % 2 === 0); }
  [[3, 3], [n - 4, 3], [3, n - 4]].forEach(([cx, cy]) => {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
      if (x >= 0 && x < n && y >= 0 && y < n) poser(x, y, d !== 2 && d !== 4);
    }
  });
  const pos = ALIGN[v - 1], dernier = pos.length - 1;
  pos.forEach((cx, i) => pos.forEach((cy, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === dernier) || (i === dernier && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) poser(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }));

  const format = (masque) => {
    let r = masque; // correction M = 00
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const f = ((masque << 10) | r) ^ 0x5412;
    const bit = (i) => ((f >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) poser(8, i, bit(i));
    poser(8, 7, bit(6)); poser(8, 8, bit(7)); poser(7, 8, bit(8));
    for (let i = 9; i < 15; i++) poser(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) poser(n - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) poser(8, n - 15 + i, bit(i));
    poser(8, n - 8, true);
  };
  format(0);
  if (v >= 7) {
    let r = v;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const info = (v << 12) | r;
    for (let i = 0; i < 18; i++) {
      const noir = ((info >>> i) & 1) === 1, a = n - 11 + (i % 3), b = Math.floor(i / 3);
      poser(a, b, noir); poser(b, a, noir);
    }
  }

  // Placement des données en zigzag
  let k = 0;
  for (let droite = n - 1; droite >= 1; droite -= 2) {
    if (droite === 6) droite = 5;
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
      const x = droite - j, y = ((droite + 1) & 2) === 0 ? n - 1 - i : i;
      if (!fixe[y][x] && k < flux.length * 8) { m[y][x] = ((flux[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++; }
    }
  }

  // Choix du masque le plus lisible (règles de pénalité de la norme)
  const MASQUES = [
    (x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3),
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2,
  ];
  const appliquer = (i) => {
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fixe[y][x] && MASQUES[i](x, y) === 0) m[y][x] = !m[y][x];
    format(i);
  };
  const penalite = () => {
    let total = 0, noirs = 0;
    const lignes = m.map((l) => l.map(Number).join(""));
    const colonnes = m.map((_, x) => m.map((l) => Number(l[x])).join(""));
    [...lignes, ...colonnes].forEach((l) => {
      (l.match(/0{5,}|1{5,}/g) || []).forEach((s) => (total += s.length - 2));
      total += 40 * (l.match(/(?=10111010000|00001011101)/g) || []).length;
    });
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (m[y][x]) noirs++;
      if (x < n - 1 && y < n - 1 && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) total += 3;
    }
    return total + 10 * Math.floor(Math.abs((noirs * 100) / (n * n) - 50) / 5);
  };
  let meilleur = 0, score = Infinity;
  for (let i = 0; i < 8; i++) {
    appliquer(i);
    const p = penalite();
    if (p < score) { score = p; meilleur = i; }
    appliquer(i); // annule le masque
  }
  appliquer(meilleur);
  return m;
}

function dessinerQR(canvas, texte) {
  const m = matriceQR(texte), marge = 4, taille = 8;
  canvas.width = canvas.height = (m.length + marge * 2) * taille;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#000";
  m.forEach((ligne, y) => ligne.forEach((noir, x) => { if (noir) ctx.fillRect((x + marge) * taille, (y + marge) * taille, taille, taille); }));
}
