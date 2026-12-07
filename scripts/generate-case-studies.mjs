// NE PAS RELANCER : les pages cas-concrets ont été réécrites à la main le 2026-11-03 ;
// ce générateur produirait d’anciens textes et écraserait les pages actuelles.
// Il refuse de s’exécuter sans le flag --force (à n’utiliser qu’après avoir
// reporté dans ce script tous les textes réécrits).

import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { caseStudies } from '../data/case-studies.mjs';
import { demoPage } from './render-demo-world.mjs';

if (!process.argv.includes("--force")) {
  console.error("Refusé : les pages cas-concrets ont été réécrites à la main le 2026-11-03. Ce générateur produirait d’anciens textes. Relancer avec --force uniquement après mise à jour du script.");
  process.exit(1);
}

const root = fileURLToPath(new URL('..', import.meta.url));
const today = '2026-09-30';
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug = (item) => `/cas-concrets/${item.id}`;
const requestedCase = process.argv.find((arg) => arg.startsWith('--case='))?.slice(7);
if (requestedCase && !caseStudies.some((item) => item.id === requestedCase)) throw new Error(`Unknown case: ${requestedCase}`);
const selectedCases = requestedCase ? caseStudies.filter((item) => item.id === requestedCase) : caseStudies;
function socialCard(item) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="title"><title id="title">${esc(item.descriptor)} — Cas concret Purity</title><rect width="1200" height="630" fill="${item.palette[1]}"/><path d="M0 448C190 355 312 545 505 442S836 361 1200 467V630H0Z" fill="${item.palette[0]}" opacity=".13"/><circle cx="1037" cy="159" r="174" fill="${item.palette[2]}" opacity=".9"/><circle cx="1037" cy="159" r="108" fill="${item.palette[1]}"/><text x="88" y="134" font-family="Arial, sans-serif" font-size="30" fill="${item.palette[0]}" letter-spacing="4">PURITY AGENCY · CAS CONCRET</text><text x="88" y="288" font-family="Arial, sans-serif" font-size="77" font-weight="700" fill="${item.palette[0]}">${esc(item.descriptor)}</text><text x="88" y="363" font-family="Arial, sans-serif" font-size="38" fill="${item.palette[0]}" opacity=".78">${esc(item.promise)}</text></svg>`;
}

function purityHeader(active = '') {
  return `<header class="header"><a class="header__brand" href="/"><img src="/assets/logo-mark.webp" alt="" aria-hidden="true" width="26" height="26"><span>Purity Agency</span></a><nav class="header__nav" aria-label="Principal"><a href="/#services">Services</a><a ${active === 'cases' ? 'aria-current="page"' : ''} href="/cas-concrets">Réalisations</a><a href="/blog">Blog</a><a href="/contact">Contact</a></nav><button class="burger" type="button" command="toggle-popover" commandfor="menu" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="menu"><span class="burger__box" aria-hidden="true"><span class="burger__bar"></span><span class="burger__bar"></span></span></button></header><div id="menu" popover="auto" class="menu"><div class="menu__top"><span class="menu__brand"><img src="/assets/logo-mark.webp" alt="" aria-hidden="true" width="24" height="24"><span>Purity Agency</span></span><button class="burger burger--close" type="button" command="hide-popover" commandfor="menu" aria-label="Fermer le menu"><span class="burger__box" aria-hidden="true"><span class="burger__bar"></span><span class="burger__bar"></span></span></button></div><nav class="menu__nav" aria-label="Menu mobile"><a href="/#services" style="--i:0">Services</a><a href="/cas-concrets" style="--i:1">Réalisations</a><a href="/blog" style="--i:2">Blog</a><a href="/contact" style="--i:3">Contact</a></nav></div>`;
}
function purityFooter() {
  return `<footer class="site-footer"><div class="site-footer__inner"><div><a class="site-footer__brand" href="/"><img src="/assets/logo-mark.webp" alt="" width="32" height="32">Purity Agency</a><p>Modernisation, optimisation et solutions digitales pour les indépendants et PME.</p></div><nav aria-label="Navigation de pied de page"><h2>Explorer</h2><a href="/#services">Services</a><a href="/cas-concrets">Réalisations</a><a href="/blog">Blog</a><a href="/contact">Contact</a></nav><div><h2>Parlons-en</h2><a href="mailto:contact@purity-agency.be">contact@purity-agency.be</a></div></div><div class="site-footer__legal"><span>© 2026 Purity Agency</span><a href="/legal">Légal</a><a href="/confidentialite">Confidentialité</a><a href="/cookies">Cookies</a><a href="/conditions-generales">CGV</a></div></footer>`;
}
function base(title, description, content, canonical, css = '/css/cases.css?v=20261116b', script = '/js/cases-gallery.js?v=20261101', schema = '') {
  const socialImage = '/assets/og-purity.jpg';
  return `<!doctype html><html lang="fr-BE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="https://purity-agency.be${canonical}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="https://purity-agency.be${socialImage}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="icon" href="/assets/favicon-32.png" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest"><link rel="stylesheet" href="/css/app.css?v=20261207-studio"><link rel="stylesheet" href="/css/menu.css"><link rel="stylesheet" href="${css}">${schema ? `<script type="application/ld+json">${schema}</script>` : ''}<link rel="stylesheet" href="/css/studio-colors.css?v=20261207-da1"></head><body>${content}<script src="/js/menu.js?v=20261207-studio" defer></script><script src="${script}" defer></script></body></html>`;
}
function preview(item, live = false) {
  const subject = live
    ? `<div class="case-preview__site"><iframe class="case-preview__frame-site" src="/demos/${item.id}/" title="" tabindex="-1" loading="lazy" aria-hidden="true"></iframe></div>`
    : `<img src="/assets/cases/visuals/${item.id}.png" width="1536" height="1024" loading="lazy" decoding="async" alt="">`;
  return `<div class="case-preview${live ? ' case-preview--live' : ''}" style="--case-ink:${item.palette[0]};--case-paper:${item.palette[1]};--case-accent:${item.palette[2]}" aria-hidden="true">${subject}<span class="case-preview__wash"></span><span class="case-preview__frame"></span><span class="case-preview__orb"></span></div>`;
}
function gallery() {
  const filters = ['Tous', ...new Set(caseStudies.map((item) => item.category))];
  const cards = caseStudies.map((item) => `<article class="case-card" data-category="${esc(item.category)}"><a href="/demos/${item.id}/" class="case-card__link">${preview(item, true)}<div class="case-card__content"><span>${esc(item.category)}</span><h2>${esc(item.name)}</h2><p>${esc(item.descriptor)}</p><b>Entrer dans le site <i aria-hidden="true">↗</i></b></div></a><a class="case-card__case-link" href="${slug(item)}">Voir le cas concret</a></article>`).join('');
  const filterButtons = filters.map((filter, index) => `<button type="button" class="case-filter${index === 0 ? ' is-active' : ''}" data-filter="${esc(filter)}" aria-pressed="${index === 0}">${esc(filter)}</button>`).join('');
  const schema = JSON.stringify({ '@context':'https://schema.org', '@type':'CollectionPage', name:'Cas concrets — Purity Agency', description:'Douze démonstrations de solutions digitales par métier.', url:'https://purity-agency.be/cas-concrets' });
  return base('Cas concrets : 12 démonstrations de sites par métier', 'Découvrez douze démonstrations de solutions digitales conçues pour des indépendants, artisans, commerces et PME.', `${purityHeader('cases')}<main class="cases"><section class="cases__intro"><p class="section-kicker">Cas concrets</p><h1>Des solutions concrètes<br>pour votre métier.</h1><p>Essayez un parcours pensé pour une activité réelle. Chaque démonstration montre l’expérience côté client et l’organisation qui peut suivre derrière.</p></section><section class="cases__gallery" aria-labelledby="gallery-title"><div class="cases__toolbar"><h2 id="gallery-title">Choisissez un univers</h2><div class="case-filters" role="group" aria-label="Filtrer les cas concrets">${filterButtons}</div><label class="case-select-label">Filtrer les cas concrets<select class="case-select">${filters.map((filter) => `<option value="${esc(filter)}">${esc(filter)}</option>`).join('')}</select></label></div><p class="case-status" aria-live="polite"></p><div class="case-grid">${cards}</div></section></main>${purityFooter()}`, '/cas-concrets', '/css/cases.css?v=20261116b', '/js/cases-gallery.js?v=20261101', schema);
}
function casePage(item) {
  const demo = `/demos/${item.id}/`;
  const canonical = slug(item);
  const schema = JSON.stringify({ '@context':'https://schema.org', '@graph':[ { '@type':'WebPage', name:`${item.descriptor} : une démonstration digitale`, description:`Un exemple de solution digitale pour ${item.descriptor.toLowerCase()}.`, url:`https://purity-agency.be${canonical}`, isPartOf:{ '@type':'WebSite', name:'Purity Agency', url:'https://purity-agency.be/' } }, { '@type':'BreadcrumbList', itemListElement:[ { '@type':'ListItem', position:1, name:'Accueil', item:'https://purity-agency.be/' }, { '@type':'ListItem', position:2, name:'Cas concrets', item:'https://purity-agency.be/cas-concrets' }, { '@type':'ListItem', position:3, name:item.descriptor, item:`https://purity-agency.be${canonical}` } ] } ] });
  return base(`${item.descriptor} : une démonstration digitale`, `Un exemple de solution digitale pour ${item.descriptor.toLowerCase()} : parcours client, organisation et automatisation à adapter.`, `${purityHeader('cases')}<main class="case-detail"><nav class="case-crumb" aria-label="Fil d’Ariane"><ol><li><a href="/">Accueil</a></li><li><a href="/cas-concrets">Réalisations</a></li><li aria-current="page">${esc(item.descriptor)}</li></ol></nav><section class="case-detail__hero" style="--case-ink:${item.palette[0]};--case-paper:${item.palette[1]};--case-accent:${item.palette[2]}"><div><p class="section-kicker">Démonstration · ${esc(item.category)}</p><h1>${esc(item.descriptor)}<br>qui travaille avec l’activité.</h1><p>${esc(item.problem)}</p><div class="case-detail__actions"><a class="btn btn--primary" href="${demo}">Essayer la démonstration</a><a class="btn btn--ghost" href="/contact?case=${item.id}">Je veux une solution similaire</a></div><small>Entreprise fictive. Aucune réservation, commande ou donnée personnelle n’est transmise.</small></div>${preview(item)}</section><section class="case-detail__story"><div><p class="section-kicker">Le scénario</p><h2>${esc(item.promise)}</h2><p>Dans ce parcours, la personne obtient d’abord une réponse claire. L’équipe reçoit ensuite une information plus utile, sans que l’outil remplace les décisions humaines.</p></div><ol class="case-flow"><li><span>01</span><strong>Le besoin prend forme</strong><p>${esc(item.action)} : un premier choix réduit les allers-retours inutiles.</p></li><li><span>02</span><strong>Le parcours reste simple</strong><p>Les informations importantes arrivent au moment où elles aident à décider.</p></li><li><span>03</span><strong>Le suivi devient lisible</strong><p>${esc(item.dashboard)} présente une organisation possible, à adapter aux outils déjà utilisés.</p></li></ol></section><section class="case-detail__capabilities"><p class="section-kicker">Ce qui est réellement montré</p><h2>Trois briques, un même parcours.</h2><div>${item.features.map((feature, index) => `<article><span>0${index + 1}</span><h3>${esc(feature)}</h3><p>Une base à configurer selon l’équipe, les contraintes et le niveau de maturité numérique.</p></article>`).join('')}</div></section><section class="case-detail__limits"><div><p class="section-kicker">À cadrer ensemble</p><h2>Le principe est prêt. L’intégration dépend de votre réalité.</h2></div><p>Agenda, paiement, CRM, messagerie, catalogue, documents et droits d’accès doivent être choisis puis validés avec l’entreprise. Cette démo rend visible un usage ; elle ne prétend pas remplacer ce cadrage.</p><a href="/contact?case=${item.id}" class="text-link">Parler de mon activité <span aria-hidden="true">↗</span></a></section><aside class="case-detail__related"><span>Pour aller plus loin</span><a href="/${item.related}">Lire un article Purity utile à ce projet <span aria-hidden="true">↗</span></a></aside></main>${purityFooter()}`, canonical, '/css/cases.css?v=20261116b', '/js/cases-gallery.js?v=20261101', schema);
}

await writeFile(join(root, 'cas-concrets.html'), gallery());
await mkdir(join(root, 'assets', 'cases'), { recursive:true });
await writeFile(join(root, 'assets', 'cases', 'cas-concrets-og.svg'), socialCard({ descriptor:'Des solutions concrètes', promise:'pour votre métier.', palette:['#1f1731','#f6f1fb','#6c3caa'] }));
for (const item of selectedCases) {
  await mkdir(join(root, 'cas-concrets'), { recursive:true });
  await writeFile(join(root, 'cas-concrets', `${item.id}.html`), casePage(item));
  await writeFile(join(root, 'assets', 'cases', `${item.id}-og.svg`), socialCard(item));
  const demoRoot = join(root, 'demos', item.id);
  await mkdir(demoRoot, { recursive:true });
  for (const page of ['index','services','univers','contact','studio']) {
    await writeFile(join(demoRoot, page === 'index' ? 'index.html' : `${page}.html`), demoPage(item, page));
  }
}
console.log(`Generated ${selectedCases.length} cases and ${selectedCases.length * 5} demo screens.`);
