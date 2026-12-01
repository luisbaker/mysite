/**
 * Rendu du portfolio à partir de js/data.js (objet PORTFOLIO_DATA).
 * Pas de dépendance : chaque fonction remplit un emplacement [data-*] de index.html.
 */
(function () {
    "use strict";

    const D = typeof PORTFOLIO_DATA !== "undefined" ? PORTFOLIO_DATA : null;
    if (!D) {
        document.getElementById("contenu").insertAdjacentHTML("afterbegin",
            '<p class="load-error">Le fichier js/data.js n\'a pas pu être chargé : le contenu du portfolio est indisponible.</p>');
        return;
    }

    // Code couleur des fibres optiques (TIA-598) : fibre 1 à 12.
    const FIBRES = [
        { nom: "bleu", hex: "#1f5fbf" },
        { nom: "orange", hex: "#e8792b" },
        { nom: "vert", hex: "#2e8b47" },
        { nom: "marron", hex: "#8a5a2b" },
        { nom: "ardoise", hex: "#6c7a86" },
        { nom: "blanc", hex: "#ffffff" },
        { nom: "rouge", hex: "#c8382f" },
        { nom: "noir", hex: "#1a1a1a" },
        { nom: "jaune", hex: "#e3b505" },
        { nom: "violet", hex: "#7a4fb5" },
        { nom: "rose", hex: "#e58fb1" },
        { nom: "aqua", hex: "#33b5b5" }
    ];

    const CATEGORIES = {
        reseau: "Réseau et télécoms",
        wifi: "Wi-Fi et radio",
        systeme: "Systèmes et virtualisation",
        securite: "Sécurité",
        code: "Scripts et développement"
    };

    const $ = sel => document.querySelector(sel);
    const $$ = sel => Array.from(document.querySelectorAll(sel));
    const fibre = i => FIBRES[i % FIBRES.length];
    const list = (items, tag = "ul") => `<${tag}>${items.map(x => `<li>${x}</li>`).join("")}</${tag}>`;

    function competence(code) {
        const ref = D.referentiel;
        for (const bloc of [ref.bloc1, ref.bloc2, ref.bloc3]) {
            const c = bloc.competences.find(x => x.id === code);
            if (c) return { id: c.id, intitule: c.intitule, bloc: bloc.code };
        }
        return { id: code, intitule: code, bloc: "" };
    }

    function codes(ids) {
        return `<ul class="codes">${ids.map(id => {
            const c = competence(id);
            return `<li><abbr title="${c.intitule}">${c.id}</abbr></li>`;
        }).join("")}</ul>`;
    }

    function swatch(i) {
        const f = fibre(i);
        return `<span class="swatch${f.nom === "blanc" ? " swatch-white" : ""}" style="--fibre:${f.hex}" aria-hidden="true"></span>`;
    }

    /* ---------- Panneau de brassage ---------- */
    function renderPorts() {
        $("[data-ports]").innerHTML = D.realisations.map((r, i) => {
            const f = fibre(i);
            return `
            <li class="port${f.nom === "blanc" ? " port-white" : ""}" style="--fibre:${f.hex}">
                <button type="button" data-open="${r.id}">
                    <span class="port-jack" aria-hidden="true"><span class="port-cap"></span></span>
                    <span class="port-num">${String(i + 1).padStart(2, "0")}</span>
                    <span class="port-label">${r.nomCourt || r.titre}</span>
                    <span class="visually-hidden">, fibre ${f.nom}, ${r.periode}</span>
                </button>
            </li>`;
        }).join("");
    }

    /* ---------- Présentation ---------- */
    function renderPresentation() {
        $("[data-presentation]").innerHTML = D.aPropos.presentation.map(p => `<p>${p}</p>`).join("");
        $("[data-objectifs]").innerHTML = D.aPropos.objectifs;
    }

    /* ---------- Tableau de synthèse ---------- */
    function renderMatrix() {
        const cols = D.referentiel.bloc1.competences;
        const head = `<thead><tr><th scope="col">Réalisation</th><th scope="col">Période</th>${cols.map(c =>
            `<th scope="col" class="col-code"><abbr title="${c.intitule}">${c.id}</abbr></th>`).join("")}</tr></thead>`;
        let groupe = "";
        const body = D.tableauSynthese.map(row => {
            const idx = D.realisations.findIndex(r => r.id === row.realisationId);
            const title = idx >= 0
                ? `<button type="button" class="link-button" data-open="${row.realisationId}">${swatch(idx)}${row.titre}</button>`
                : row.realisationId === "section-veille"
                    ? `<a href="#veille">${row.titre}</a>`
                    : `<span class="plain-title">${row.titre}</span>`;
            const entete = row.categorie !== groupe
                ? `<tr class="group-row"><th colspan="${cols.length + 2}" scope="rowgroup">${(groupe = row.categorie)}</th></tr>`
                : "";
            return `${entete}<tr>
                <th scope="row">${title}<span class="row-meta">${row.lieu}</span></th>
                <td class="nowrap">${row.periode}</td>
                ${cols.map(c => row.competences.includes(c.id)
                    ? `<td class="mark"><span aria-hidden="true">●</span><span class="visually-hidden">${c.id} mobilisée</span></td>`
                    : `<td class="mark"></td>`).join("")}
            </tr>`;
        }).join("");
        $("[data-matrix]").innerHTML = `<caption class="visually-hidden">Réalisations et compétences du bloc 1</caption>${head}<tbody>${body}</tbody>`;
        $("[data-legend]").innerHTML = cols.map(c => `<div><dt>${c.id}</dt><dd>${c.intitule}</dd></div>`).join("");
    }

    /* ---------- Réalisations ---------- */
    function renderRealisations() {
        $("[data-realisations]").innerHTML = D.realisations.map((r, i) => `
            <article class="entry" style="--fibre:${fibre(i).hex}" id="${r.id}">
                <div class="entry-rail${fibre(i).nom === "blanc" ? " rail-white" : ""}" aria-hidden="true"></div>
                <div class="entry-body">
                    <p class="entry-meta">${r.categorieLabel}, ${r.periode}</p>
                    <h3>${r.titre}</h3>
                    <p>${r.resume}</p>
                    ${codes(r.competencesValidees)}
                    <p class="entry-actions">
                        <button type="button" class="text-button" data-open="${r.id}">Lire la fiche complète</button>
                        ${r.liens.siteExterne ? `<a href="${r.liens.siteExterne}" target="_blank" rel="noopener">${r.liens.siteExterne.replace(/^https?:\/\//, "")}</a>` : ""}
                        ${r.liens.github ? `<a href="${r.liens.github}" target="_blank" rel="noopener">Code sur GitHub</a>` : ""}
                    </p>
                </div>
            </article>`).join("");
    }

    /* ---------- Fiche détaillée ---------- */
    function openFiche(id) {
        const i = D.realisations.findIndex(r => r.id === id);
        if (i < 0) return;
        const r = D.realisations[i];
        const etapes = r.etapes.map(e => e.replace(/^\s*\d+\.\s*/, ""));
        const captures = r.captures || [];
        const figures = captures.filter(c => c.image).map(c =>
            `<figure class="proof"><a href="${c.image}" target="_blank" rel="noopener"><img src="${c.image}" alt="${c.titre}" loading="lazy"></a><figcaption><strong>${c.titre}.</strong> ${c.legende}</figcaption></figure>`).join("");
        const items = captures.filter(c => !c.image).map(c =>
            `<li><strong>${c.titre}.</strong> ${c.legende} <em>Présenté au jury lors de l'oral.</em></li>`).join("");

        const docs = [];
        if (r.liens.docPdf) docs.push(`<li><a href="${r.liens.docPdf}" target="_blank" rel="noopener">Dossier technique (PDF)</a></li>`);
        else if (r.liens.docOral) docs.push(`<li>Dossier technique (schémas, configurations, recette) anonymisé en raison d'un accord de confidentialité : les éléments complets peuvent être présentés au jury sur demande.</li>`);
        if (r.liens.siteExterne) docs.push(`<li><a href="${r.liens.siteExterne}" target="_blank" rel="noopener">${r.liens.siteExterne.replace(/^https?:\/\//, "")}</a></li>`);
        if (r.liens.siteSecondaire) docs.push(`<li><a href="${r.liens.siteSecondaire}" target="_blank" rel="noopener">${r.liens.siteSecondaire.replace(/^https?:\/\//, "")}</a></li>`);
        if (r.liens.github) docs.push(`<li><a href="${r.liens.github}" target="_blank" rel="noopener">Dépôt GitHub</a></li>`);

        $("[data-fiche-body]").innerHTML = `
            <header class="fiche-head" style="--fibre:${fibre(i).hex}">
                <p class="entry-meta">Port ${String(i + 1).padStart(2, "0")}, fibre ${fibre(i).nom}. ${r.categorieLabel}, ${r.periode}, ${r.lieu}</p>
                <h2 id="fiche-title">${r.titre}</h2>
                <p class="fiche-sub">${r.sousTitre}</p>
            </header>
            <div class="fiche-grid">
                <div class="fiche-main">
                    <h3>Contexte</h3><p>${r.contexte}</p>
                    <h3>Besoin</h3><p>${r.besoin}</p>
                    <h3>Objectifs</h3>${list(r.objectifs)}
                    <h3>Déroulement</h3>${list(etapes, "ol")}
                    <h3>Difficultés et solutions</h3>
                    <dl class="problems">${r.difficultesSolutions.map(d =>
                        `<dt>${d.difficulte}</dt><dd>${d.solution}</dd>`).join("")}</dl>
                    <h3>Résultats</h3><p>${r.resultats}</p>
                    ${figures || items ? `<h3>Preuves et livrables</h3>${figures}${items ? `<ul class="proof-list">${items}</ul>` : ""}` : ""}
                </div>
                <aside class="fiche-side">
                    <h3>Compétences validées</h3>
                    <ul class="comp-list">${r.competencesValidees.map(code => {
                        const c = competence(code);
                        return `<li><span class="code">${c.id}</span> ${c.intitule}</li>`;
                    }).join("")}</ul>
                    <h3>Environnement technique</h3>${list(r.environnementTechnique)}
                    <h3>Technologies</h3><p>${r.technologies.join(", ")}</p>
                    ${docs.length ? `<h3>Documents</h3><ul>${docs.join("")}</ul>` : ""}
                </aside>
            </div>`;

        const dialog = $("[data-fiche]");
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
        dialog.querySelector(".fiche-inner").scrollTop = 0;
    }

    /* ---------- Alternance ---------- */
    function renderExperiences() {
        $("[data-experiences]").innerHTML = D.experiences.map(e => `
            <article class="entry entry-plain">
                <div class="entry-body">
                    <p class="entry-meta">${e.periode}</p>
                    <h3>${e.poste}</h3>
                    <p class="entry-org"><a href="${e.siteWeb}" target="_blank" rel="noopener">${e.entreprise}</a>, ${e.lieu}. ${e.type}.</p>
                    <p>${e.contexte}</p>
                    ${list(e.missions)}
                    <p class="tech-line">${e.technologies.join(", ")}</p>
                    ${codes(e.competencesMobilisees)}
                </div>
            </article>`).join("");
    }

    /* ---------- Compétences techniques ---------- */
    function renderSkills() {
        const groups = {};
        D.competencesTechniques.forEach(s => (groups[s.categorie] = groups[s.categorie] || []).push(s));
        $("[data-skills]").innerHTML = Object.keys(groups).map(cat => `
            <div class="skill-group">
                <h3>${CATEGORIES[cat] || cat}</h3>
                <dl>${groups[cat].map(s => `<dt>${s.nom}</dt><dd>${s.detail}</dd>`).join("")}</dl>
            </div>`).join("");
    }

    /* ---------- Veille ---------- */
    function renderVeille() {
        const v = D.veille;
        $("[data-veille]").innerHTML = `
            <h3 class="veille-subject">${v.sujet}</h3>
            <blockquote class="question"><p>${v.problematique}</p></blockquote>
            <p class="prose">${v.justification}</p>

            <h3>Ce qu'il faut retenir</h3>
            <dl class="keypoints">${v.pointsCles.map(p => `<dt>${p.titre}</dt><dd>${p.texte}</dd>`).join("")}</dl>

            <h3>Méthode</h3>
            <div class="table-wrap">
                <table class="method">
                    <thead><tr><th scope="col">Source</th><th scope="col">Type</th><th scope="col">Usage</th></tr></thead>
                    <tbody>${v.methodologie.map(m => `
                        <tr>
                            <th scope="row">${m.lien ? `<a href="${m.lien}" target="_blank" rel="noopener">${m.outil}</a>` : m.outil}</th>
                            <td>${m.type}</td>
                            <td>${m.description}</td>
                        </tr>`).join("")}</tbody>
                </table>
            </div>

            <h3>Articles suivis</h3>
            <ol class="articles">${v.articles.map(a => `
                <li>
                    <p class="entry-meta">${a.date}, ${a.source}</p>
                    <h4>${a.url ? `<a href="${a.url}" target="_blank" rel="noopener">${a.titre}</a>` : a.titre}</h4>
                    <p>${a.resume}</p>
                    <p class="impact"><strong>Pour mon métier :</strong> ${a.impactSISR}</p>
                </li>`).join("")}</ol>

            <h3>Conclusion</h3>
            <p class="prose">${v.conclusion}</p>`;
    }

    /* ---------- BTS SIO ---------- */
    function renderBts() {
        const b = D.btsSio;
        $("[data-bts-intro]").textContent = b.introduction;
        $("[data-exams]").innerHTML = `
            <thead><tr><th scope="col">Épreuve</th><th scope="col">Intitulé</th><th scope="col">Forme</th><th scope="col">Coeff.</th></tr></thead>
            <tbody>${b.epreuves.map(e => `
                <tr>
                    <th scope="row" class="nowrap">${e.code.replace("Épreuve ", "")}</th>
                    <td><strong>${e.intitule}</strong><span class="row-meta">${e.blocLie}</span></td>
                    <td>${e.modalite}</td>
                    <td class="nowrap">${e.coefficient.replace("Coeff. ", "")}</td>
                </tr>`).join("")}</tbody>`;
    }

    /* ---------- CV ---------- */
    function renderCV() {
        const c = D.cv, p = D.profil;
        $("[data-cv]").innerHTML = `
            <header class="cv-head">
                <h3>${p.nomComplet}</h3>
                <p>${c.titrePoste}</p>
                <p class="cv-contact">${p.localisation}. <a href="mailto:${p.email}">${p.email}</a>. <a href="${p.linkedin}" target="_blank" rel="noopener">LinkedIn</a></p>
            </header>
            <p>${c.accroche}</p>
            <h4>Formation</h4>
            ${c.formation.map(f => `<div class="cv-item"><p class="cv-when">${f.periode}</p><div><p><strong>${f.diplome}</strong></p>${f.etablissement ? `<p>${f.etablissement}</p>` : ""}<p>${f.details}</p></div></div>`).join("")}
            <h4>Expérience</h4>
            ${c.experiencesResume.map(e => `<div class="cv-item"><p class="cv-when">${e.periode}</p><div><p><strong>${e.poste}</strong>, ${e.entreprise}</p>${list(e.points)}</div></div>`).join("")}
            <h4>Projets personnels</h4>
            ${list(c.projetsPhares)}
            <h4>Langues et atouts</h4>
            ${list(c.languesEtAtouts)}`;
        $("[data-print]").addEventListener("click", () => window.print());
    }

    /* ---------- Contact & mentions ---------- */
    function renderContact() {
        const p = D.profil;
        $("[data-contact]").innerHTML = `
            <li><span>E-mail</span><a href="mailto:${p.email}">${p.email}</a></li>
            <li><span>LinkedIn</span><a href="${p.linkedin}" target="_blank" rel="noopener">${p.linkedinLabel}</a></li>
            <li><span>GitHub</span><a href="${p.github}" target="_blank" rel="noopener">${p.githubLabel}</a></li>
            <li><span>Localisation</span>${p.localisation}</li>`;
        $$('[data-link="linkedin"]').forEach(a => (a.href = p.linkedin));
        $$('[data-link="github"]').forEach(a => (a.href = p.github));

        const labels = {
            editeur: "Éditeur", contact: "Contact", hebergeur: "Hébergeur", objet: "Objet du site",
            donneesPersonnelles: "Données personnelles", proprieteIntellectuelle: "Propriété intellectuelle"
        };
        $("[data-legal]").innerHTML = Object.entries(D.mentionsLegales)
            .map(([k, v]) => `<dt>${labels[k] || k}</dt><dd>${v}</dd>`).join("");
    }

    /* ---------- Sommaire ---------- */
    function renderToc() {
        const items = $$("main section[id] > h2").map(h =>
            `<li><a href="#${h.parentElement.id}" data-toc-link="${h.parentElement.id}">${h.textContent}</a></li>`).join("");
        $$("[data-toc]").forEach(ol => (ol.innerHTML = items));

        $$(".toc-mobile a").forEach(a => a.addEventListener("click", () => a.closest("details").removeAttribute("open")));

        if (!("IntersectionObserver" in window)) return;
        const links = $$("[data-toc-link]");
        const io = new IntersectionObserver(entries => {
            entries.forEach(en => {
                if (!en.isIntersecting) return;
                links.forEach(l => l.toggleAttribute("aria-current", l.dataset.tocLink === en.target.id));
            });
        }, { rootMargin: "-30% 0px -60% 0px" });
        $$("main section[id]").forEach(s => io.observe(s));
    }

    /* ---------- Événements ---------- */
    function bindEvents() {
        document.addEventListener("click", e => {
            const btn = e.target.closest("[data-open]");
            if (btn) openFiche(btn.dataset.open);
        });
        const dialog = $("[data-fiche]");
        dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
    }

    renderPorts();
    renderPresentation();
    renderMatrix();
    renderRealisations();
    renderExperiences();
    renderSkills();
    renderVeille();
    renderBts();
    renderCV();
    renderContact();
    renderToc();
    bindEvents();
})();
