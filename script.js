// ===== RÉGLAGES DE LA BOUTIQUE =====
// Votre numéro WhatsApp au format international, sans "+" ni espaces (ex : "242061234567").
const NUMERO_WHATSAPP = "";

// PRIX D'EXEMPLE en FCFA : remplacez-les par vos vrais prix.
const PRIX = {
  "iPhone 11": 120000, "iPhone 11 Pro": 150000, "iPhone 11 Pro Max": 175000,
  "iPhone 12 mini": 140000, "iPhone 12": 170000, "iPhone 12 Pro": 210000, "iPhone 12 Pro Max": 250000,
  "iPhone 13 mini": 190000, "iPhone 13": 230000, "iPhone 13 Pro": 290000, "iPhone 13 Pro Max": 340000,
  "iPhone 14": 280000, "iPhone 14 Plus": 320000, "iPhone 14 Pro": 390000, "iPhone 14 Pro Max": 450000,
  "iPhone 15": 380000, "iPhone 15 Plus": 430000, "iPhone 15 Pro": 500000, "iPhone 15 Pro Max": 580000,
  "iPhone 16e": 400000, "iPhone 16": 480000, "iPhone 16 Plus": 540000, "iPhone 16 Pro": 620000, "iPhone 16 Pro Max": 720000,
  "iPhone 17e": 450000, "iPhone 17": 600000, "iPhone Air": 700000, "iPhone 17 Pro": 800000, "iPhone 17 Pro Max": 900000,
  "iPhone 18 Pro": 900000, "iPhone 18 Pro Max": 1000000,
};
const fcfa = (montant) => montant.toLocaleString("fr-FR").replace(/\s/g, " ") + " FCFA";

// Photos : placez vos fichiers .jpg dans le dossier "photos", puis mettez true.
// Par couleur : photos/iphone-17-pro_orange-cosmique.jpg
// Ou une seule par modèle : photos/iphone-17-pro.jpg
const PHOTOS_ACTIVES = false;

// ===== CATALOGUE =====
const c = (nom, code) => ({ nom, code });
const noir = c("Noir", "#1f2023"), blanc = c("Blanc", "#f5f5f0"), argent = c("Argent", "#dfe0e2"), or = c("Or", "#f1dcb8");

const G = [
  [11, ["iPhone 11"], [noir, blanc, c("Vert", "#aee1cd"), c("Jaune", "#ffe681"), c("Mauve", "#d1cdda"), c("Rouge", "#ba0c2e")]],
  [11, ["iPhone 11 Pro", "iPhone 11 Pro Max"], [c("Gris sidéral", "#52514f"), argent, or, c("Vert nuit", "#4e5851")]],
  [12, ["iPhone 12 mini", "iPhone 12"], [noir, blanc, c("Rouge", "#d82e2e"), c("Vert", "#d8efd5"), c("Bleu", "#06477a"), c("Mauve", "#b7afe6")]],
  [12, ["iPhone 12 Pro", "iPhone 12 Pro Max"], [c("Graphite", "#52514d"), argent, or, c("Bleu pacifique", "#2d4e5c")]],
  [13, ["iPhone 13 mini", "iPhone 13"], [c("Minuit", "#232a31"), c("Lumière stellaire", "#faf6f2"), c("Bleu", "#276787"), c("Rose", "#faddd7"), c("Rouge", "#bf0013"), c("Vert", "#394c38")]],
  [13, ["iPhone 13 Pro", "iPhone 13 Pro Max"], [c("Graphite", "#54524f"), or, argent, c("Bleu alpin", "#a7c1d9"), c("Vert alpin", "#576856")]],
  [14, ["iPhone 14", "iPhone 14 Plus"], [c("Minuit", "#222930"), c("Lumière stellaire", "#faf6f2"), c("Bleu", "#a0b4c7"), c("Mauve", "#e6ddeb"), c("Rouge", "#fc0324"), c("Jaune", "#f9e479")]],
  [14, ["iPhone 14 Pro", "iPhone 14 Pro Max"], [c("Noir sidéral", "#403e3d"), argent, or, c("Violet intense", "#594f63")]],
  [15, ["iPhone 15", "iPhone 15 Plus"], [noir, c("Bleu", "#d4e4ed"), c("Vert", "#cfdccb"), c("Jaune", "#ede6c8"), c("Rose", "#f4d4d6")]],
  [15, ["iPhone 15 Pro", "iPhone 15 Pro Max"], [c("Titane noir", "#45444a"), c("Titane blanc", "#e8e4dd"), c("Titane bleu", "#3d4555"), c("Titane naturel", "#bab4a9")]],
  [16, ["iPhone 16e"], [noir, blanc]],
  [16, ["iPhone 16", "iPhone 16 Plus"], [noir, blanc, c("Rose", "#f2adda"), c("Sarcelle", "#b0d4d2"), c("Outremer", "#9aadf6")]],
  [16, ["iPhone 16 Pro", "iPhone 16 Pro Max"], [c("Titane noir", "#3f4042"), c("Titane blanc", "#f2f1ed"), c("Titane naturel", "#c2bcb2"), c("Titane sable", "#bfa48f")]],
  [17, ["iPhone 17e"], [noir, blanc, c("Rose pâle", "#f3d6db")]],
  [17, ["iPhone 17"], [noir, blanc, c("Bleu brume", "#a7bcd9"), c("Sauge", "#a9b689"), c("Lavande", "#dfceea")]],
  [17, ["iPhone Air"], [c("Noir sidéral", "#17171a"), c("Blanc nuage", "#fbfbf9"), c("Or clair", "#f6eedb"), c("Bleu ciel", "#dbeaf5")]],
  [17, ["iPhone 17 Pro", "iPhone 17 Pro Max"], [argent, c("Orange cosmique", "#f77e2d"), c("Bleu intense", "#32374a")]],
  [18, ["iPhone 18 Pro", "iPhone 18 Pro Max"], [noir, argent, c("Bleu glacier", "#b9d3e3"), c("Bordeaux", "#6b1f33")]],
];

const catalogue = document.querySelector("#catalogue");
const filtres = document.querySelector("#filtres");
const dialogue = document.querySelector("#confirmation");
const livraison = document.querySelector("#livraison");
const formulaire = document.querySelector("#formulaire");
let commande = null;

function creer(balise, attributs = {}, texte = "") {
  const el = document.createElement(balise);
  Object.entries(attributs).forEach(([k, v]) => el.setAttribute(k, v));
  el.textContent = texte;
  return el;
}

const simplifier = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ /g, "-");

// Affiche la première photo trouvée, sinon garde l'illustration colorée.
function afficherPhoto(zone, modele, couleur) {
  if (!PHOTOS_ACTIVES) return;
  const base = `photos/${simplifier(modele)}`;
  const chemins = [`${base}_${simplifier(couleur)}.jpg`, `${base}.jpg`];
  zone.dataset.demande = chemins[0];
  const essayer = (i) => {
    if (i >= chemins.length) { zone.classList.remove("photo"); zone.style.backgroundImage = ""; return; }
    const image = new Image();
    image.onload = () => {
      if (zone.dataset.demande !== chemins[0]) return;
      zone.classList.add("photo");
      zone.style.backgroundImage = `url("${chemins[i]}")`;
    };
    image.onerror = () => essayer(i + 1);
    image.src = chemins[i];
  };
  essayer(0);
}

G.forEach(([generation, modeles, couleurs]) => {
  modeles.forEach((modele) => {
    let choix = null;
    const carte = creer("article", { class: "carte", "data-generation": generation });
    const dessin = creer("div", { class: "telephone", "aria-hidden": "true" });
    dessin.style.backgroundColor = couleurs[0].code;
    const nomCouleur = creer("p", { class: "nom-couleur", "aria-live": "polite" }, "Choisissez une couleur");
    const pastilles = creer("div", { class: "couleurs" });
    const bouton = creer("button", { class: "commander", type: "button" }, "Commander");
    bouton.disabled = true;

    couleurs.forEach((couleur) => {
      const p = creer("button", { class: "pastille", type: "button", title: couleur.nom, "aria-label": couleur.nom, "aria-pressed": "false" });
      p.style.backgroundColor = couleur.code;
      p.addEventListener("click", () => {
        choix = couleur;
        pastilles.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === p)));
        dessin.style.backgroundColor = couleur.code;
        nomCouleur.textContent = couleur.nom;
        bouton.disabled = false;
        afficherPhoto(dessin, modele, couleur.nom);
      });
      pastilles.append(p);
    });

    let quantite = 1;
    const zoneQuantite = creer("div", { class: "quantite" });
    const moins = creer("button", { type: "button", "aria-label": "Diminuer la quantité" }, "−");
    const plus = creer("button", { type: "button", "aria-label": "Augmenter la quantité" }, "+");
    const affichage = creer("output", { "aria-label": "Quantité" }, "1");
    const changer = (pas) => { quantite = Math.min(10, Math.max(1, quantite + pas)); affichage.textContent = quantite; };
    moins.addEventListener("click", () => changer(-1));
    plus.addEventListener("click", () => changer(1));
    zoneQuantite.append(moins, affichage, plus);

    bouton.addEventListener("click", () => ouvrirLivraison(modele, choix.nom, quantite));
    afficherPhoto(dessin, modele, couleurs[0].nom);
    carte.append(dessin, creer("h2", {}, modele), creer("p", { class: "prix" }, fcfa(PRIX[modele])), pastilles, nomCouleur, zoneQuantite, bouton);
    catalogue.append(carte);
  });
});

["Tous", ...new Set(G.map((g) => g[0]))].forEach((valeur) => {
  const b = creer("button", { type: "button", "aria-pressed": String(valeur === "Tous") }, valeur === "Tous" ? "Tous" : `iPhone ${valeur}`);
  b.addEventListener("click", () => {
    filtres.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    catalogue.querySelectorAll(".carte").forEach((carte) => {
      carte.hidden = valeur !== "Tous" && carte.dataset.generation !== String(valeur);
    });
  });
  filtres.append(b);
});

function ouvrirLivraison(modele, couleur, quantite) {
  commande = { modele, couleur, quantite, total: PRIX[modele] * quantite };
  document.querySelector("#resume").textContent = `${quantite} × ${modele} (${couleur}) : ${fcfa(commande.total)}`;
  livraison.showModal();
}

// Carte de test uniquement : une vraie carte ne commence jamais par 0000,
// tout autre début est effacé dès la saisie.
document.querySelector("#carte").addEventListener("input", (evenement) => {
  let chiffres = evenement.target.value.replace(/\D/g, "").slice(0, 16);
  while (chiffres && !"0000".startsWith(chiffres.slice(0, 4))) chiffres = chiffres.slice(0, -1);
  evenement.target.value = (chiffres.match(/.{1,4}/g) || []).join(" ");
});

// Validation par clic : certains aperçus bloquent l'envoi classique des formulaires.
function valider() {
  if (!formulaire.reportValidity()) return;
  const client = Object.fromEntries(new FormData(formulaire));
  livraison.close();
  afficherRecu(client);
}
document.querySelector("#valider").addEventListener("click", valider);
formulaire.addEventListener("submit", (evenement) => { evenement.preventDefault(); valider(); });

function afficherRecu(client) {
  const { modele, couleur, quantite, total } = commande;
  const maintenant = new Date();
  const reference = "AMS-" + maintenant.getTime().toString(36).toUpperCase().slice(-6);
  const article = [
    ["Référence", reference],
    ["Modèle", modele],
    ["Couleur", couleur],
    ["Quantité", String(quantite)],
    ["Prix unitaire", fcfa(PRIX[modele])],
    ["Total", fcfa(total)],
    ["Date", maintenant.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })],
  ];
  const destinataire = [
    ["Client", client.nom],
    ["Téléphone", client.telephone],
    ["Livraison", `${client.adresse}, ${client.ville}`],
    ...(client.note ? [["Précisions", client.note]] : []),
  ];
  const enTexte = (lignes) => lignes.map(([k, v]) => `${k}: ${v}`).join("\n");
  const entete = "APPLE'S MINI STORE\nDEMO EDUCATIVE\n";

  // Le code QR reste court : il ne contient pas les coordonnées du client.
  dessinerQR(document.querySelector("#qr"), entete + enTexte(article.filter(([k]) => k !== "Prix unitaire")));

  document.querySelector("#recap").replaceChildren(
    ...[...article, ...destinataire].flatMap(([k, v]) => [creer("dt", {}, k), creer("dd", {}, v)]),
  );

  const lien = document.querySelector("#whatsapp");
  lien.hidden = !NUMERO_WHATSAPP;
  if (NUMERO_WHATSAPP) lien.href = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(entete + enTexte([...article, ...destinataire]))}`;

  formulaire.reset();
  dialogue.showModal();
}

document.querySelectorAll("[data-fermer]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));
