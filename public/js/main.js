/**
 * Rendu du portfolio à partir de js/data.js (objet PORTFOLIO_DATA).
 * JavaScript vanilla, sans dépendance : chaque fonction remplit un emplacement [data-*] de index.html.
 * Pour modifier un texte, éditez js/data.js, pas ce fichier.
 */
(function () {
    "use strict";

    const D = typeof PORTFOLIO_DATA !== "undefined" ? PORTFOLIO_DATA : null;
    if (!D) {
        document.getElementById("contenu").insertAdjacentHTML("afterbegin",
            '<p class="load-error">Le fichier js/data.js n\'a pas pu être chargé : le contenu du portfolio est indisponible.</p>');
        return;
    }

    /* ---------- Outils ---------- */
    const $ = sel => document.querySelector(sel);
    const $$ = sel => Array.from(document.querySelectorAll(sel));
    const list = (items, tag = "ul", cls = "") => `<${tag}${cls ? ` class="${cls}"` : ""}>${items.map(x => `<li>${x}</li>`).join("")}</${tag}>`;

    // Deux lignes, comme sur un plan de métro : E (en entreprise) et P (projets personnels).
    const LIGNES = {
        alternance: { code: "E", nom: "En entreprise", cls: "ligne-e" },
        formation: { code: "P", nom: "Projets personnels", cls: "ligne-p" }
    };
    const ligne = r => LIGNES[r.categorie] || LIGNES.formation;
    const parLigne = () => Object.entries(LIGNES)
        .map(([cat, l]) => ({ cat, l, stations: D.realisations.filter(r => r.categorie === cat) }))
        .filter(g => g.stations.length);
    const disque = l => `<span class="disque ${l.cls}" aria-hidden="true">${l.code}</span>`;

    // Libellés des catégories de compétences techniques
    const CATEGORIES = {
        reseau: "Réseau et télécoms",
        wifi: "Wi-Fi et radio",
        systeme: "Systèmes et virtualisation",
        securite: "Sécurité",
        code: "Scripts et développement"
    };

    /** Retrouve l'intitulé d'une compétence du référentiel à partir de son code (ex. "B1.4"). */
    function competence(code) {
        const ref = D.referentiel;
        for (const bloc of [ref.bloc1, ref.bloc2, ref.bloc3]) {
            if (!bloc) continue;
            const c = bloc.competences.find(x => x.id === code);
            if (c) return { id: c.id, intitule: c.intitule, bloc: bloc.code };
        }
        return { id: code, intitule: code, bloc: "" };
    }

    const codes = ids => `<ul class="codes">${ids.map(id => {
        const c = competence(id);
        return `<li><abbr title="${c.intitule}">${c.id}</abbr></li>`;
    }).join("")}</ul>`;

    const tags = items => `<ul class="tags">${items.map(t => `<li>${t}</li>`).join("")}</ul>`;

    /** Niveau de 0 à 100 converti en stations desservies (1 à 5). */
    function niveau(n) {
        const s = n >= 90 ? 5 : n >= 80 ? 4 : n >= 70 ? 3 : n >= 60 ? 2 : 1;
        return `<span class="niveau" role="img" aria-label="Niveau ${s} sur 5">${[1, 2, 3, 4, 5]
            .map(b => `<span class="${b <= s ? "on" : ""}"></span>`).join("")}</span>`;
    }

    /* ---------- Accueil ---------- */
    function renderHero() {
        $("[data-accroche]").textContent = D.profil.accroche;

        const nbEntreprise = D.realisations.filter(r => r.categorie === "alternance").length;
        $("[data-spec]").textContent = [
            `${D.realisations.length} réalisations`,
            `${nbEntreprise} en entreprise`,
            "2 ans d'alternance",
            "liaison max. 100 Gb/s"
        ].join(" · ");

        // Plan du réseau : stations réparties entre 20 % et 70 % de la largeur, puis correspondance
        $("[data-plan]").innerHTML = `
            <svg class="plan-trace" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <path class="ligne-e" d="M140 50H790L840 100"/>
                <path class="ligne-p" d="M140 150H790L840 100"/>
            </svg>
            ${parLigne().map(({ l, stations }) => `
            <div class="plan-ligne ${l.cls}">
                <p class="plan-nom">${disque(l)} ${l.nom}</p>
                <ol>${stations.map((r, i) => `
                    <li style="--x:${20 + i * 50 / Math.max(stations.length - 1, 1)}%">
                        <button type="button" class="arret" data-open="${r.id}">
                            <span class="arret-point" aria-hidden="true"></span>
                            <span class="arret-nom">${r.nomCourt || r.titre}</span>
                            <span class="visually-hidden">, ouvrir la fiche</span>
                        </button>
                    </li>`).join("")}</ol>
            </div>`).join("")}
            <a class="plan-correspondance" href="#synthese">
                <span class="capsule" aria-hidden="true"></span>
                <span class="arret-nom">Tableau de synthèse E5</span>
            </a>`;
    }

    /* ---------- Réalisations (stations des deux lignes) ---------- */
    function renderRealisations() {
        $("[data-realisations]").innerHTML = parLigne().map(({ cat, l, stations }) => `
            <section class="ligne ${l.cls}" data-cat="${cat}">
                <h3 class="ligne-nom">${disque(l)} ${l.nom}</h3>
                <ol class="stations">${stations.map(r => `
                    <li class="station" id="${r.id}">
                        <div class="station-corps">
                            <h4><button type="button" class="station-titre" data-open="${r.id}">${r.titre}</button></h4>
                            <p class="station-meta">${r.periode} · ${r.lieu}</p>
                            <p class="station-resume">${r.resume}</p>
                            ${tags(r.technologies)}
                        </div>
                        <div class="station-cote">
                            <p class="station-codes-titre">Compétences validées</p>
                            ${codes(r.competencesValidees)}
                        </div>
                    </li>`).join("")}</ol>
            </section>`).join("");

        // Filtres « Toutes / En entreprise / Projets personnels »
        $$("[data-real-filters] [data-filter]").forEach(btn => btn.addEventListener("click", () => {
            const f = btn.dataset.filter;
            $$("[data-real-filters] [data-filter]").forEach(b => {
                b.classList.toggle("is-active", b === btn);
                b.setAttribute("aria-pressed", String(b === btn));
            });
            $$("[data-realisations] .ligne").forEach(s => { s.hidden = !(f === "all" || s.dataset.cat === f); });
        }));
    }

    /* ---------- Labo perso : un panneau de direction par projet ---------- */
    function renderLabo() {
        $("[data-labo]").innerHTML = D.realisations.filter(r => r.categorie === "formation").map(r => {
            const liens = [r.liens.siteExterne, r.liens.siteSecondaire, r.liens.github].filter(Boolean)
                .map(l => `<a href="${l}" target="_blank" rel="noopener">${l.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")} <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>`).join("");
            return `
                <li class="sortie">
                    <div>
                        <h3>${r.nomCourt || r.titre}</h3>
                        <p>${r.sousTitre}</p>
                    </div>
                    <div class="sortie-liens">${liens}</div>
                    <button type="button" class="btn btn-contour" data-open="${r.id}">Lire la fiche<span class="visually-hidden"> : ${r.nomCourt || r.titre}</span></button>
                </li>`;
        }).join("");
    }

    /* ---------- Fiche détaillée (modale) ---------- */
    function openFiche(id) {
        const r = D.realisations.find(x => x.id === id);
        if (!r) return;
        const etapes = r.etapes.map(e => e.replace(/^\s*\d+\.\s*/, ""));
        const captures = r.captures || [];
        const figures = captures.filter(c => c.image).map(c =>
            `<figure class="proof"><a href="${c.image}" target="_blank" rel="noopener"><img src="${c.image}" alt="${c.titre}" loading="lazy"></a><figcaption><strong>${c.titre}.</strong> ${c.legende}</figcaption></figure>`).join("");
        const items = captures.filter(c => !c.image).map(c =>
            `<li><strong>${c.titre}.</strong> ${c.legende} <em>Présenté au jury lors de l'oral.</em></li>`).join("");

        const docs = [];
        if (r.liens.docPdf) docs.push(`<li><a href="${r.liens.docPdf}" target="_blank" rel="noopener">Dossier technique (PDF)</a></li>`);
        else if (r.liens.docOral) docs.push(`<li>Dossier technique anonymisé (accord de confidentialité), présenté au jury sur demande.</li>`);
        if (r.liens.siteExterne) docs.push(`<li><a href="${r.liens.siteExterne}" target="_blank" rel="noopener">${r.liens.siteExterne.replace(/^https?:\/\//, "")}</a></li>`);
        if (r.liens.siteSecondaire) docs.push(`<li><a href="${r.liens.siteSecondaire}" target="_blank" rel="noopener">${r.liens.siteSecondaire.replace(/^https?:\/\//, "")}</a></li>`);
        if (r.liens.github) docs.push(`<li><a href="${r.liens.github}" target="_blank" rel="noopener">Dépôt GitHub</a></li>`);

        // Les autres stations de la même ligne, pour passer d'une fiche à l'autre
        const l = ligne(r);
        const voisines = D.realisations.filter(x => x.categorie === r.categorie);
        const suivante = voisines[voisines.indexOf(r) + 1];
        const parcours = `
            <nav class="parcours ${l.cls}" aria-label="Stations de la ligne ${l.code}">
                <ol>${voisines.map(x => `
                    <li><button type="button" class="arret" data-open="${x.id}"${x === r ? ' aria-current="true"' : ""}>
                        <span class="arret-point" aria-hidden="true"></span>
                        <span class="arret-nom">${x.nomCourt || x.titre}</span>
                    </button></li>`).join("")}</ol>
            </nav>`;

        $("[data-fiche-body]").innerHTML = `
            <header class="fiche-head">
                <p class="fiche-ligne">${disque(l)} ${l.nom}</p>
                <h2 id="fiche-title" tabindex="-1">${r.titre}</h2>
                <p class="fiche-sub">${r.categorieLabel} · ${r.periode} · ${r.lieu}</p>
                ${tags(r.technologies)}
                ${parcours}
            </header>
            <div class="fiche-grid">
                <div class="fiche-main">
                    <section><h3>Contexte</h3><p>${r.contexte}</p></section>
                    <section><h3>Besoin</h3><p>${r.besoin}</p></section>
                    <section><h3>Objectifs</h3>${list(r.objectifs, "ul", "check-list")}</section>
                    <section><h3>Déroulement</h3>${list(etapes, "ol", "steps")}</section>
                    <section><h3>Difficultés et solutions</h3>
                        <dl class="problems">${r.difficultesSolutions.map(d => `
                            <div><dt>${d.difficulte}</dt><dd>${d.solution}</dd></div>`).join("")}</dl>
                    </section>
                    <section class="fiche-result"><h3>Résultat</h3><p>${r.resultats}</p></section>
                    ${figures || items ? `<section><h3>Preuves et livrables</h3>${figures}${items ? `<ul class="proof-list">${items}</ul>` : ""}</section>` : ""}
                </div>
                <aside class="fiche-side">
                    <section>
                        <h3>Compétences validées</h3>
                        <ul class="comp-list">${r.competencesValidees.map(code => {
                            const c = competence(code);
                            return `<li><span class="code">${c.id}</span><span>${c.intitule}</span></li>`;
                        }).join("")}</ul>
                    </section>
                    <section><h3>Environnement technique</h3>${list(r.environnementTechnique, "ul", "dash-list")}</section>
                    ${docs.length ? `<section><h3>Documents</h3><ul class="dash-list">${docs.join("")}</ul></section>` : ""}
                </aside>
            </div>
            <footer class="fiche-fin no-print"><button type="button" class="btn" data-imprimer-fiche><i class="fa-solid fa-print" aria-hidden="true"></i> Imprimer la fiche</button>${suivante
                ? `<button type="button" class="btn" data-open="${suivante.id}">Station suivante : ${suivante.nomCourt || suivante.titre}</button>`
                : `<a class="btn" href="#synthese" data-fermer>Terminus : voir le tableau de synthèse</a>`}</footer>`;

        const dialog = $("[data-fiche]");
        const dejaOuverte = dialog.open;
        if (!dejaOuverte) {
            if (typeof dialog.showModal === "function") dialog.showModal();
            else dialog.setAttribute("open", "");
        }
        dialog.querySelector(".modal-inner").scrollTop = 0;
        // D'une fiche à l'autre, le bouton cliqué disparaît : le focus va au nouveau titre
        if (dejaOuverte) $("#fiche-title").focus({ preventScroll: true });
    }

    /* ---------- Tableau de synthèse ---------- */
    function renderMatrix() {
        const cols = D.referentiel.bloc1.competences;
        const head = `<thead><tr><th scope="col">Réalisation</th><th scope="col">Période</th>${cols.map(c =>
            `<th scope="col" class="col-code"><abbr title="${c.intitule}">${c.id}</abbr><span class="col-name">${c.nomCourt || ""}</span></th>`).join("")}</tr></thead>`;
        let groupe = "";
        const body = D.tableauSynthese.map(row => {
            const real = D.realisations.find(r => r.id === row.realisationId);
            const title = real
                ? `<button type="button" class="row-link" data-open="${row.realisationId}">${row.titre}</button>`
                : row.realisationId === "section-veille"
                    ? `<a class="row-link" href="#veille">${row.titre}</a>`
                    : `<span class="row-plain">${row.titre}</span>`;
            const entete = row.categorie !== groupe
                ? `<tr class="group-row"><th colspan="${cols.length + 2}" scope="rowgroup"><span>${(groupe = row.categorie)}</span></th></tr>`
                : "";
            return `${entete}<tr>
                <th scope="row">${title}<span class="row-meta">${row.lieu}</span></th>
                <td class="nowrap">${row.periode}</td>
                ${cols.map(c => row.competences.includes(c.id)
                    ? `<td class="mark"><i class="point" aria-hidden="true"></i><span class="visually-hidden">${c.id} mobilisée</span></td>`
                    : `<td class="mark empty"></td>`).join("")}
            </tr>`;
        }).join("");
        $("[data-matrix]").innerHTML = `<caption class="visually-hidden">Réalisations et compétences du bloc 1</caption>${head}<tbody>${body}</tbody>`;
        $("[data-legend]").innerHTML = cols.map(c => `<div><dt>${c.id}</dt><dd>${c.intitule}</dd></div>`).join("");
    }

    /** Épreuve E6 : réalisations croisées avec les compétences du bloc 2, d'après leurs fiches. */
    function renderMatrixE6() {
        const cols = D.referentiel.bloc2.competences;
        const lignes = D.realisations.filter(r => cols.some(c => r.competencesValidees.includes(c.id)));
        $("[data-matrix-e6]").innerHTML = `
            <caption class="visually-hidden">Réalisations et compétences du bloc 2</caption>
            <thead><tr><th scope="col">Réalisation</th>${cols.map(c =>
                `<th scope="col" class="col-code"><abbr title="${c.intitule}">${c.id}</abbr><span class="col-name">${c.intitule}</span></th>`).join("")}</tr></thead>
            <tbody>${lignes.map(r => `<tr>
                <th scope="row"><button type="button" class="row-link" data-open="${r.id}">${r.titre}</button><span class="row-meta">${ligne(r).nom}</span></th>
                ${cols.map(c => r.competencesValidees.includes(c.id)
                    ? `<td class="mark"><i class="point" aria-hidden="true"></i><span class="visually-hidden">${c.id} mobilisée</span></td>`
                    : `<td class="mark empty"></td>`).join("")}
            </tr>`).join("")}</tbody>`;
    }

    /* ---------- Alternance ---------- */
    function renderExperiences() {
        $("[data-experiences]").innerHTML = D.experiences.map(e => `
            <li class="timeline-item">
                <p class="timeline-date">${e.periode}</p>
                <div class="timeline-body">
                    <h3>${e.poste}</h3>
                    <p class="timeline-org"><a href="${e.siteWeb}" target="_blank" rel="noopener">${e.entreprise}</a> · ${e.lieu} · ${e.type}</p>
                    <p>${e.contexte}</p>
                    ${list(e.missions, "ul", "check-list")}
                    ${tags(e.technologies)}
                    ${codes(e.competencesMobilisees)}
                </div>
            </li>`).join("");
    }

    /* ---------- Compétences techniques ---------- */
    function renderSkills() {
        const cats = [...new Set(D.competencesTechniques.map(s => s.categorie))];
        $("[data-skill-filters]").innerHTML = `<button type="button" class="chip is-active" data-skill="all" aria-pressed="true">Toutes</button>`
            + cats.map(c => `<button type="button" class="chip" data-skill="${c}" aria-pressed="false">${CATEGORIES[c] || c}</button>`).join("");

        $("[data-skills]").innerHTML = cats.map(cat => `
            <section class="skill-group" data-cat="${cat}">
                <h3>${CATEGORIES[cat] || cat}</h3>
                <ul class="skill-list">${D.competencesTechniques.filter(s => s.categorie === cat).map(s => `
                    <li class="skill">
                        <div class="skill-text">
                            <p class="skill-name">${s.nom}</p>
                            <p class="skill-detail">${s.detail}</p>
                        </div>
                        ${typeof s.niveau === "number" ? niveau(s.niveau) : ""}
                    </li>`).join("")}</ul>
            </section>`).join("");

        $$("[data-skill-filters] [data-skill]").forEach(btn => btn.addEventListener("click", () => {
            const f = btn.dataset.skill;
            $$("[data-skill-filters] [data-skill]").forEach(b => {
                b.classList.toggle("is-active", b === btn);
                b.setAttribute("aria-pressed", String(b === btn));
            });
            $$("[data-skills] .skill-group").forEach(g => { g.hidden = !(f === "all" || g.dataset.cat === f); });
        }));
    }

    /* ---------- Veille technologique ---------- */
    function renderVeille() {
        const v = D.veille;
        $("[data-veille]").innerHTML = `
            <header class="section-head">
                <h2>Veille technologique</h2>
                <p class="section-lede">${v.sujet}</p>
            </header>

            <div class="question">
                <h3>Problématique</h3>
                <p class="question-text">${v.problematique}</p>
                <p class="question-why">${v.justification}</p>
            </div>

            <h3 class="sub-title">Ce qu'il faut retenir</h3>
            <dl class="key-grid">${v.pointsCles.map(p => `
                <div><dt>${p.titre}</dt><dd>${p.texte}</dd></div>`).join("")}</dl>

            <h3 class="sub-title">Sources et outils</h3>
            <ul class="source-list">${v.methodologie.map(m => `
                <li>
                    <p class="source-name">${m.lien ? `<a href="${m.lien}" target="_blank" rel="noopener">${m.outil}</a>` : m.outil}</p>
                    <p class="source-type">${m.type}</p>
                    <p class="source-desc">${m.description}</p>
                </li>`).join("")}</ul>

            <h3 class="sub-title">Journal de veille</h3>
            <ol class="log">${v.articles.map(a => `
                <li class="log-entry">
                    <p class="log-date">${a.date}</p>
                    <div class="log-body">
                        <p class="log-source">${a.source}${a.categorie ? ` · ${a.categorie}` : ""}</p>
                        <h4>${a.url ? `<a href="${a.url}" target="_blank" rel="noopener">${a.titre}</a>` : a.titre}</h4>
                        <p>${a.resume}</p>
                        <p class="impact"><strong>Pour mon métier :</strong> ${a.impactSISR}</p>
                    </div>
                </li>`).join("")}</ol>

            <div class="callout">
                <h3>Conclusion</h3>
                <p>${v.conclusion}</p>
            </div>`;
    }

    /* ---------- BTS SIO ---------- */
    function renderBts() {
        const b = D.btsSio;
        $("[data-bts-intro]").textContent = b.introduction;

        $("[data-options]").innerHTML = (b.options || []).map(o => `
            <article class="option${o.estMonOption ? " is-mine" : ""}">
                <p class="option-code">${o.code}${o.estMonOption ? ` <span class="mine">Mon option</span>` : ""}</p>
                <p class="option-name">${o.nom}</p>
                <p>${o.description}</p>
                ${o.debouches ? `<p class="option-debouches">Débouchés</p>${tags(o.debouches)}` : ""}
            </article>`).join("");

        const ref = D.referentiel;
        $("[data-blocs]").innerHTML = [ref.bloc1, ref.bloc2, ref.bloc3].filter(Boolean).map((bl, i) => `
            <details class="bloc"${i === 0 ? " open" : ""}>
                <summary>
                    <span class="bloc-code">${bl.code}</span>
                    <span class="bloc-title">${bl.titre}${bl.sousTitre ? `<small>${bl.sousTitre}</small>` : ""}</span>
                    <i class="fa-solid fa-chevron-down bloc-chevron" aria-hidden="true"></i>
                </summary>
                <ul class="bloc-list">${bl.competences.map(c => `
                    <li><span class="code">${c.id}</span><span>${c.intitule}</span></li>`).join("")}</ul>
            </details>`).join("");

        $("[data-exams]").innerHTML = b.epreuves.map(e => `
            <article class="exam">
                <p class="exam-code">${e.code.replace("Épreuve ", "")} <span>${e.coefficient}</span></p>
                <h4>${e.intitule}</h4>
                <p class="exam-meta">${e.modalite}</p>
                <p class="exam-meta">${e.blocLie}</p>
                ${e.description ? `<p class="exam-texte">${e.description}</p>` : ""}
                ${e.attendus ? `<div class="attendus"><h5>Ce que le jury attend, et où le trouver</h5><ul>${e.attendus.map(a =>
                    `<li>${a.texte} : <a href="#${a.ancre}">${a.lien}</a></li>`).join("")}</ul></div>` : ""}
            </article>`).join("");
    }

    /* ---------- À propos ---------- */
    function renderAbout() {
        const a = D.aPropos;
        $("[data-presentation]").innerHTML = a.presentation.map(p => `<p>${p}</p>`).join("");
        $("[data-objectifs]").innerHTML = a.objectifs;
        $("[data-infos]").innerHTML = (a.cartesInfos || []).map(c => `
            <div><dt>${c.titre}</dt><dd>${c.texte}</dd></div>`).join("");
        $("[data-qualites]").innerHTML = (a.qualites || []).map(q => `
            <li>
                <h4>${q.titre}</h4>
                <p>${q.description}</p>
            </li>`).join("");
    }

    /* ---------- CV ---------- */
    function renderCV() {
        const c = D.cv, p = D.profil;
        $("[data-cv]").innerHTML = `
            <header class="cv-head">
                <h3>${p.nomComplet}</h3>
                <p class="cv-title">${c.titrePoste}</p>
                <p class="cv-contact">
                    <span>${p.localisation}</span>
                    ${p.email ? `<a href="mailto:${p.email}">${p.email}</a>` : ""}
                    <a href="${p.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
                    <a href="${p.github}" target="_blank" rel="noopener">GitHub</a>
                </p>
            </header>
            <p class="cv-accroche">${c.accroche}</p>
            <div class="cv-cols">
                <div>
                    <h4>Expérience</h4>
                    ${c.experiencesResume.map(e => `
                        <div class="cv-item">
                            <p class="cv-when">${e.periode}</p>
                            <p class="cv-what">${e.poste}</p>
                            <p class="cv-where">${e.entreprise}</p>
                            ${list(e.points)}
                        </div>`).join("")}
                </div>
                <div>
                    <h4>Formation</h4>
                    ${c.formation.map(f => `
                        <div class="cv-item">
                            <p class="cv-when">${f.periode}</p>
                            <p class="cv-what">${f.diplome}</p>
                            ${f.etablissement ? `<p class="cv-where">${f.etablissement}</p>` : ""}
                            <p>${f.details}</p>
                        </div>`).join("")}
                    <h4>Projets personnels</h4>
                    ${list(c.projetsPhares)}
                    <h4>Langues et atouts</h4>
                    ${list(c.languesEtAtouts)}
                </div>
            </div>`;
        $("[data-print]").addEventListener("click", () => window.print());
    }

    /* ---------- Contact & mentions légales ---------- */
    function renderContact() {
        const p = D.profil;
        $("[data-contact]").innerHTML = `
            ${p.email ? `<div><dt>E-mail</dt><dd><a href="mailto:${p.email}">${p.email}</a></dd></div>` : ""}
            <div><dt>LinkedIn</dt><dd><a href="${p.linkedin}" target="_blank" rel="noopener">${p.linkedinLabel}</a></dd></div>
            <div><dt>GitHub</dt><dd><a href="${p.github}" target="_blank" rel="noopener">${p.githubLabel}</a></dd></div>
            <div><dt>Localisation</dt><dd>${p.localisation}</dd></div>`;

        const labels = {
            editeur: "Éditeur", contact: "Contact", hebergeur: "Hébergeur", objet: "Objet du site",
            donneesPersonnelles: "Données personnelles", proprieteIntellectuelle: "Propriété intellectuelle"
        };
        $("[data-legal-body]").innerHTML = Object.entries(D.mentionsLegales)
            .map(([k, v]) => `<dt>${labels[k] || k}</dt><dd>${v}</dd>`).join("");
        $("[data-year]").textContent = new Date().getFullYear();
    }

    /** Formulaire : validation côté client, puis envoi via Formspree (si configuré) ou le client mail (mailto). */
    function bindContactForm() {
        const form = $("[data-contact-form]");
        const status = $("[data-form-status]");

        // Sans Formspree ni e-mail, le formulaire n'a nulle part où envoyer : on renvoie vers LinkedIn
        if (!D.profil.formspreeEndpoint && !D.profil.email) {
            form.outerHTML = `<div class="contact-alt">
                <p>Le plus simple pour me joindre : un message sur LinkedIn.</p>
                <a class="btn btn-clair" href="${D.profil.linkedin}" target="_blank" rel="noopener"><i class="fa-brands fa-linkedin" aria-hidden="true"></i> M'écrire sur LinkedIn</a>
            </div>`;
            return;
        }
        const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        form.addEventListener("submit", async e => {
            e.preventDefault();
            const nom = form.nom.value.trim(), email = form.email.value.trim(), message = form.message.value.trim();
            const checks = [
                ["nom", nom.length >= 2, "indiquez votre nom"],
                ["email", emailOk(email), "indiquez un e-mail valide"],
                ["message", message.length >= 10, "écrivez un message d'au moins 10 caractères"]
            ];
            checks.forEach(([n, ok]) => form[n].setAttribute("aria-invalid", String(!ok)));
            const errors = checks.filter(c => !c[1]).map(c => c[2]);
            if (errors.length) {
                status.className = "form-status is-error";
                status.textContent = "À corriger : " + errors.join(", ") + ".";
                return;
            }

            const endpoint = D.profil.formspreeEndpoint;
            if (endpoint) {
                try {
                    const res = await fetch(endpoint, { method: "POST", headers: { "Accept": "application/json" }, body: new FormData(form) });
                    if (!res.ok) throw new Error(res.status);
                    status.className = "form-status is-ok";
                    status.textContent = "Message envoyé.";
                    form.reset();
                    return;
                } catch (err) { /* bascule sur mailto ci-dessous */ }
            }
            const subject = encodeURIComponent(`[Portfolio BTS SIO] Message de ${nom}`);
            const body = encodeURIComponent(`De : ${nom} (${email})\n\n${message}`);
            window.location.href = `mailto:${D.profil.email}?subject=${subject}&body=${body}`;
            status.className = "form-status is-ok";
            status.textContent = `Votre messagerie s'ouvre. Sinon, écrivez directement à ${D.profil.email}.`;
        });
    }

    /* ---------- Navigation, thème ---------- */
    function bindNavigation() {
        const navbar = $("[data-navbar]");
        const burger = $("[data-burger]");
        const links = $("[data-nav-links]");
        const topBtn = $("[data-top]");

        // Menu burger (mobile)
        const setMenu = open => {
            links.classList.toggle("is-open", open);
            burger.classList.toggle("is-open", open);
            burger.setAttribute("aria-expanded", String(open));
            burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
        };
        burger.addEventListener("click", () => setMenu(!links.classList.contains("is-open")));
        $$("[data-nav-links] a").forEach(a => a.addEventListener("click", () => setMenu(false)));
        document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

        // Ombre de la navbar et bouton « retour en haut »
        const onScroll = () => {
            navbar.classList.toggle("is-scrolled", window.scrollY > 10);
            topBtn.classList.toggle("is-visible", window.scrollY > 600);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
        topBtn.addEventListener("click", () => window.scrollTo({ top: 0 }));

        // Section active surlignée dans la navigation
        if ("IntersectionObserver" in window) {
            const navLinks = $$("[data-nav-links] a");
            const io = new IntersectionObserver(entries => {
                entries.forEach(en => {
                    if (!en.isIntersecting) return;
                    navLinks.forEach(l => {
                        const active = l.getAttribute("href") === `#${en.target.id}`;
                        l.classList.toggle("is-active", active);
                        if (active) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
                    });
                });
            }, { rootMargin: "-45% 0px -50% 0px" });
            $$("main section[id]").forEach(s => io.observe(s));
        }
    }

    /** Mode clair / sombre, mémorisé dans localStorage. */
    function bindTheme() {
        const btn = $("[data-theme-toggle]");
        const root = document.documentElement;
        const update = () => {
            const dark = root.getAttribute("data-theme") === "dark";
            btn.setAttribute("aria-label", dark ? "Passer en mode clair" : "Passer en mode sombre");
            document.querySelector('meta[name="theme-color"]').setAttribute("content", dark ? "#0f1a63" : "#16258a");
        };
        btn.addEventListener("click", () => {
            const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
            root.setAttribute("data-theme", next);
            try { localStorage.setItem("theme", next); } catch (e) { /* stockage indisponible */ }
            update();
        });
        update();
    }

    /** Ouverture des fiches et des mentions légales. */
    function bindDialogs() {
        document.addEventListener("click", e => {
            const btn = e.target.closest("[data-open]");
            if (btn) { openFiche(btn.dataset.open); return; }
            if (e.target.closest("[data-imprimer-fiche]")) {
                document.body.classList.add("imprime-fiche");
                window.addEventListener("afterprint", () => document.body.classList.remove("imprime-fiche"), { once: true });
                window.print();
                return;
            }
            if (e.target.closest("[data-fermer]")) { $("[data-fiche]").close(); return; }
            // Clic n'importe où sur une ligne de réalisation (hors liens) : ouvre sa fiche
            const row = e.target.closest(".station");
            if (row && !e.target.closest("a, abbr")) openFiche(row.id);
        });
        $$("dialog.modal").forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));
        $("[data-open-legal]").addEventListener("click", () => {
            const d = $("[data-legal]");
            if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
        });
    }

    renderHero();
    renderRealisations();
    renderLabo();
    renderMatrix();
    renderMatrixE6();
    renderExperiences();
    renderSkills();
    renderVeille();
    renderBts();
    renderAbout();
    renderCV();
    renderContact();
    bindContactForm();
    bindNavigation();
    bindTheme();
    bindDialogs();
})();
