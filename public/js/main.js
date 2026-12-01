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
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Libellés et icônes des catégories de compétences techniques
    const CATEGORIES = {
        reseau: { label: "Réseau & télécoms", icon: "fa-solid fa-network-wired" },
        wifi: { label: "Wi-Fi & radio", icon: "fa-solid fa-wifi" },
        systeme: { label: "Systèmes & virtualisation", icon: "fa-solid fa-server" },
        securite: { label: "Sécurité", icon: "fa-solid fa-shield-halved" },
        code: { label: "Scripts & dev", icon: "fa-solid fa-code" }
    };

    // Couleur d'accent de chaque carte de réalisation (variée pour le rythme visuel)
    const ACCENTS = ["var(--primary)"];
    const accent = i => ACCENTS[i % ACCENTS.length];

    // Font Awesome 6 : les anciennes classes "fas fa-..." restent valides, on les normalise quand même
    const fa = cls => (cls || "fa-solid fa-circle").replace(/^fas /, "fa-solid ").replace(/^fab /, "fa-brands ");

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

    const chips = items => `<ul class="tech-chips">${items.map(t => `<li>${t}</li>`).join("")}</ul>`;

    /* ---------- 1. Accueil ---------- */
    function renderHero() {
        const p = D.profil;
        $("[data-accroche]").textContent = p.accroche;

        // Chiffres clés calculés à partir des données
        const nbReal = D.realisations.length;
        const nbEntreprise = D.realisations.filter(r => r.categorie === "alternance").length;
        const stats = [
            { value: nbReal, label: "réalisations documentées" },
            { value: nbEntreprise, label: "projets en entreprise" },
            { value: 2, label: "ans d'alternance" },
            { value: 100, suffix: " Gb/s", label: "plus grosse liaison" }
        ];
        $("[data-stats]").innerHTML = stats.map(s => `
            <li class="stat">
                <span class="stat-value" data-count="${s.value}" data-suffix="${s.suffix || ""}">${s.value}${s.suffix || ""}</span>
                <span class="stat-label">${s.label}</span>
            </li>`).join("");

        renderTerminal();
    }

    /** Terminal : affiche les commandes de data.js ligne par ligne, avec effet machine à écrire. */
    function renderTerminal() {
        const t = D.profil.terminal;
        const box = $("[data-terminal]");
        const lines = t.lignes;
        const user = `<span class="t-user">${t.utilisateur}</span><span class="t-sym">$</span> `;

        if (reduceMotion) {
            box.innerHTML = lines.map(l => `<p>${user}${l.commande}</p><p class="t-out">${l.sortie}</p>`).join("")
                + `<p>${user}<span class="t-cursor"></span></p>`;
            return;
        }

        let i = 0;
        const next = () => {
            if (i >= lines.length) {
                box.insertAdjacentHTML("beforeend", `<p>${user}<span class="t-cursor"></span></p>`);
                return;
            }
            const l = lines[i++];
            const row = document.createElement("p");
            row.innerHTML = user + '<span class="t-cmd"></span><span class="t-cursor"></span>';
            box.appendChild(row);
            const cmd = row.querySelector(".t-cmd");
            let c = 0;
            const type = () => {
                cmd.textContent = l.commande.slice(0, ++c);
                if (c < l.commande.length) return setTimeout(type, 45);
                row.querySelector(".t-cursor").remove();
                setTimeout(() => {
                    box.insertAdjacentHTML("beforeend", `<p class="t-out">${l.sortie}</p>`);
                    setTimeout(next, 350);
                }, 200);
            };
            setTimeout(type, 250);
        };
        next();
    }

    /** Sous-titre de l'accueil : fait défiler les phrases de data.js (commandesMachineAEcrire). */
    function typeRoles() {
        const el = $("[data-typed]");
        const phrases = ["Technicien systèmes & réseaux", ...(D.profil.terminal.commandesMachineAEcrire || [])
            .map(s => s.replace(/\s*✔\s*$/, ""))];
        if (reduceMotion || phrases.length < 2) return;
        let p = 0, c = phrases[0].length, deleting = true;
        const tick = () => {
            const word = phrases[p];
            el.textContent = word.slice(0, c);
            if (deleting) {
                if (c > 0) { c--; return setTimeout(tick, 28); }
                deleting = false; p = (p + 1) % phrases.length; return setTimeout(tick, 250);
            }
            if (c < phrases[p].length) { c++; return setTimeout(tick, 55); }
            deleting = true; setTimeout(tick, 2200);
        };
        setTimeout(tick, 2500);
    }

    /* ---------- 2. À propos ---------- */
    function renderAbout() {
        const a = D.aPropos;
        $("[data-presentation]").innerHTML = a.presentation.map(p => `<p>${p}</p>`).join("");
        $("[data-objectifs]").innerHTML = a.objectifs;
        $("[data-infos]").innerHTML = (a.cartesInfos || []).map(c => `
            <li class="info-card">
                <span class="icon-tile"><i class="${fa(c.icone)}" aria-hidden="true"></i></span>
                <div><h3>${c.titre}</h3><p>${c.texte}</p></div>
            </li>`).join("");
        $("[data-qualites]").innerHTML = (a.qualites || []).map(q => `
            <li class="quality reveal">
                <i class="${fa(q.icone)}" aria-hidden="true"></i>
                <h4>${q.titre}</h4>
                <p>${q.description}</p>
            </li>`).join("");
    }

    /* ---------- 3. Réalisations ---------- */
    function renderRealisations() {
        $("[data-realisations]").innerHTML = D.realisations.map((r, i) => `
            <article class="project-card reveal" style="--accent:${accent(i)}" data-cat="${r.categorie}" id="${r.id}">
                <div class="project-top">
                    <span class="icon-tile icon-accent"><i class="${fa(r.icone)}" aria-hidden="true"></i></span>
                    <span class="badge ${r.categorie === "alternance" ? "badge-pro" : "badge-perso"}">${r.categorie === "alternance" ? "En entreprise" : "Projet personnel"}</span>
                </div>
                <p class="project-meta">${r.periode} · ${r.lieu}</p>
                <h3>${r.titre}</h3>
                <p class="project-resume">${r.resume}</p>
                ${chips(r.technologies.slice(0, 5))}
                <div class="project-foot">
                    ${codes(r.competencesValidees)}
                    <button type="button" class="btn btn-small btn-primary" data-open="${r.id}">Voir la fiche <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>
                </div>
            </article>`).join("");

        // Filtres « Toutes / En entreprise / Projets personnels »
        $$("[data-real-filters] [data-filter]").forEach(btn => btn.addEventListener("click", () => {
            const f = btn.dataset.filter;
            $$("[data-real-filters] [data-filter]").forEach(b => {
                b.classList.toggle("is-active", b === btn);
                b.setAttribute("aria-pressed", String(b === btn));
            });
            $$("[data-realisations] .project-card").forEach(card => {
                card.hidden = !(f === "all" || card.dataset.cat === f);
            });
        }));
    }

    /* ---------- Fiche détaillée (modale) ---------- */
    function openFiche(id) {
        const i = D.realisations.findIndex(r => r.id === id);
        if (i < 0) return;
        const r = D.realisations[i];
        const etapes = r.etapes.map(e => e.replace(/^\s*\d+\.\s*/, ""));
        const captures = r.captures || [];
        const figures = captures.filter(c => c.image).map(c =>
            `<figure class="proof"><a href="${c.image}" target="_blank" rel="noopener"><img src="${c.image}" alt="${c.titre}" loading="lazy"></a><figcaption><strong>${c.titre}.</strong> ${c.legende}</figcaption></figure>`).join("");
        const items = captures.filter(c => !c.image).map(c =>
            `<li><i class="fa-solid fa-image" aria-hidden="true"></i><span><strong>${c.titre}.</strong> ${c.legende} <em>Présenté au jury lors de l'oral.</em></span></li>`).join("");

        const docs = [];
        if (r.liens.docPdf) docs.push(`<li><a href="${r.liens.docPdf}" target="_blank" rel="noopener"><i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Dossier technique (PDF)</a></li>`);
        else if (r.liens.docOral) docs.push(`<li><i class="fa-solid fa-lock" aria-hidden="true"></i> Dossier technique anonymisé (accord de confidentialité) : présenté au jury sur demande.</li>`);
        if (r.liens.siteExterne) docs.push(`<li><a href="${r.liens.siteExterne}" target="_blank" rel="noopener"><i class="fa-solid fa-globe" aria-hidden="true"></i> ${r.liens.siteExterne.replace(/^https?:\/\//, "")}</a></li>`);
        if (r.liens.siteSecondaire) docs.push(`<li><a href="${r.liens.siteSecondaire}" target="_blank" rel="noopener"><i class="fa-solid fa-globe" aria-hidden="true"></i> ${r.liens.siteSecondaire.replace(/^https?:\/\//, "")}</a></li>`);
        if (r.liens.github) docs.push(`<li><a href="${r.liens.github}" target="_blank" rel="noopener"><i class="fa-brands fa-github" aria-hidden="true"></i> Dépôt GitHub</a></li>`);

        $("[data-fiche-body]").innerHTML = `
            <header class="fiche-head" style="--accent:${accent(i)}">
                <span class="icon-tile icon-accent icon-lg"><i class="${fa(r.icone)}" aria-hidden="true"></i></span>
                <div>
                    <p class="project-meta">${r.categorieLabel} · ${r.periode} · ${r.lieu}</p>
                    <h2 id="fiche-title">${r.titre}</h2>
                    <p class="fiche-sub">${r.sousTitre}</p>
                    ${chips(r.technologies)}
                </div>
            </header>
            <div class="fiche-grid">
                <div class="fiche-main">
                    <div class="fiche-duo">
                        <section class="fiche-block"><h3><i class="fa-solid fa-circle-info" aria-hidden="true"></i> Contexte</h3><p>${r.contexte}</p></section>
                        <section class="fiche-block"><h3><i class="fa-solid fa-bullseye" aria-hidden="true"></i> Besoin</h3><p>${r.besoin}</p></section>
                    </div>
                    <section class="fiche-block"><h3><i class="fa-solid fa-list-check" aria-hidden="true"></i> Objectifs</h3>${list(r.objectifs, "ul", "check-list")}</section>
                    <section class="fiche-block"><h3><i class="fa-solid fa-shoe-prints" aria-hidden="true"></i> Déroulement</h3>${list(etapes, "ol", "steps")}</section>
                    <section class="fiche-block"><h3><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Difficultés et solutions</h3>
                        <div class="problems">${r.difficultesSolutions.map(d => `
                            <div class="problem">
                                <p class="problem-q"><span>Difficulté</span>${d.difficulte}</p>
                                <p class="problem-a"><span>Solution</span>${d.solution}</p>
                            </div>`).join("")}</div>
                    </section>
                    <section class="fiche-block fiche-result"><h3><i class="fa-solid fa-trophy" aria-hidden="true"></i> Résultats</h3><p>${r.resultats}</p></section>
                    ${figures || items ? `<section class="fiche-block"><h3><i class="fa-solid fa-camera" aria-hidden="true"></i> Preuves et livrables</h3>${figures}${items ? `<ul class="proof-list">${items}</ul>` : ""}</section>` : ""}
                </div>
                <aside class="fiche-side">
                    <section class="fiche-block">
                        <h3><i class="fa-solid fa-award" aria-hidden="true"></i> Compétences validées</h3>
                        <ul class="comp-list">${r.competencesValidees.map(code => {
                            const c = competence(code);
                            return `<li><span class="code">${c.id}</span> ${c.intitule}</li>`;
                        }).join("")}</ul>
                    </section>
                    <section class="fiche-block"><h3><i class="fa-solid fa-microchip" aria-hidden="true"></i> Environnement technique</h3>${list(r.environnementTechnique, "ul", "dot-list")}</section>
                    ${docs.length ? `<section class="fiche-block"><h3><i class="fa-solid fa-folder-open" aria-hidden="true"></i> Documents</h3><ul class="doc-list">${docs.join("")}</ul></section>` : ""}
                </aside>
            </div>`;

        const dialog = $("[data-fiche]");
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
        dialog.querySelector(".modal-inner").scrollTop = 0;
    }

    /* ---------- 4. Tableau de synthèse ---------- */
    function renderMatrix() {
        const cols = D.referentiel.bloc1.competences;
        const head = `<thead><tr><th scope="col">Réalisation</th><th scope="col">Période</th>${cols.map(c =>
            `<th scope="col" class="col-code"><abbr title="${c.intitule}">${c.id}</abbr><span class="col-name">${c.nomCourt || ""}</span></th>`).join("")}</tr></thead>`;
        let groupe = "";
        const body = D.tableauSynthese.map(row => {
            const idx = D.realisations.findIndex(r => r.id === row.realisationId);
            const title = idx >= 0
                ? `<button type="button" class="row-link" data-open="${row.realisationId}" style="--accent:${accent(idx)}">${row.titre}</button>`
                : row.realisationId === "section-veille"
                    ? `<a class="row-link" href="#veille">${row.titre}</a>`
                    : `<span>${row.titre}</span>`;
            const entete = row.categorie !== groupe
                ? `<tr class="group-row"><th colspan="${cols.length + 2}" scope="rowgroup">${(groupe = row.categorie)}</th></tr>`
                : "";
            return `${entete}<tr>
                <th scope="row">${title}<span class="row-meta">${row.lieu}</span></th>
                <td class="nowrap">${row.periode}</td>
                ${cols.map(c => row.competences.includes(c.id)
                    ? `<td class="mark"><i class="fa-solid fa-circle-check" aria-hidden="true"></i><span class="visually-hidden">${c.id} mobilisée</span></td>`
                    : `<td class="mark empty"><span aria-hidden="true">·</span></td>`).join("")}
            </tr>`;
        }).join("");
        $("[data-matrix]").innerHTML = `<caption class="visually-hidden">Réalisations et compétences du bloc 1</caption>${head}<tbody>${body}</tbody>`;
        $("[data-legend]").innerHTML = cols.map(c => `<div><dt>${c.id}</dt><dd>${c.intitule}</dd></div>`).join("");
    }

    /* ---------- 5. Alternance (frise) ---------- */
    function renderExperiences() {
        $("[data-experiences]").innerHTML = D.experiences.map(e => `
            <li class="timeline-item reveal">
                <span class="timeline-dot" aria-hidden="true"><i class="fa-solid fa-briefcase"></i></span>
                <article class="timeline-card">
                    <p class="timeline-date">${e.periode}</p>
                    <h3>${e.poste}</h3>
                    <p class="timeline-org"><a href="${e.siteWeb}" target="_blank" rel="noopener">${e.entreprise}</a> · ${e.lieu} · ${e.type}</p>
                    <p>${e.contexte}</p>
                    ${list(e.missions, "ul", "check-list")}
                    ${chips(e.technologies)}
                    ${codes(e.competencesMobilisees)}
                </article>
            </li>`).join("");
    }

    /* ---------- 6. Compétences techniques (jauges filtrables) ---------- */
    function renderSkills() {
        const cats = [...new Set(D.competencesTechniques.map(s => s.categorie))];
        $("[data-skill-filters]").innerHTML = `<button type="button" class="chip is-active" data-skill="all" aria-pressed="true">Toutes</button>`
            + cats.map(c => `<button type="button" class="chip" data-skill="${c}" aria-pressed="false"><i class="${(CATEGORIES[c] || {}).icon || "fa-solid fa-circle"}" aria-hidden="true"></i> ${(CATEGORIES[c] || {}).label || c}</button>`).join("");

        $("[data-skills]").innerHTML = D.competencesTechniques.map(s => `
            <article class="skill-card reveal" data-cat="${s.categorie}">
                <div class="skill-top">
                    <span class="icon-tile"><i class="${fa(s.icone)}" aria-hidden="true"></i></span>
                    <div>
                        <h3>${s.nom}</h3>
                        <p>${s.detail}</p>
                    </div>
                </div>
                ${typeof s.niveau === "number" ? `
                <div class="gauge" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.niveau}" aria-label="Maîtrise de ${s.nom}">
                    <span class="gauge-fill" style="--level:${s.niveau}%"></span>
                </div>
                <p class="gauge-label"><span>${(CATEGORIES[s.categorie] || {}).label || s.categorie}</span><span>${s.niveau} %</span></p>` : ""}
            </article>`).join("");

        $$("[data-skill-filters] [data-skill]").forEach(btn => btn.addEventListener("click", () => {
            const f = btn.dataset.skill;
            $$("[data-skill-filters] [data-skill]").forEach(b => {
                b.classList.toggle("is-active", b === btn);
                b.setAttribute("aria-pressed", String(b === btn));
            });
            $$("[data-skills] .skill-card").forEach(card => { card.hidden = !(f === "all" || card.dataset.cat === f); });
        }));
    }

    /* ---------- 7. Veille technologique ---------- */
    function renderVeille() {
        const v = D.veille;
        $("[data-veille]").innerHTML = `
            <header class="section-head reveal">
                <p class="kicker">Veille technologique</p>
                <h2>${v.sujet}</h2>
            </header>

            <div class="veille-hero reveal">
                <i class="fa-solid fa-circle-question" aria-hidden="true"></i>
                <div>
                    <p class="veille-label">Problématique</p>
                    <p class="veille-question">${v.problematique}</p>
                    <p class="veille-why">${v.justification}</p>
                </div>
            </div>

            <h3 class="sub-title reveal">Ce qu'il faut retenir</h3>
            <ul class="key-grid">${v.pointsCles.map(p => `
                <li class="key-card reveal">
                    <span class="icon-tile"><i class="${fa(p.icone || "fas fa-lightbulb")}" aria-hidden="true"></i></span>
                    <h4>${p.titre}</h4>
                    <p>${p.texte}</p>
                </li>`).join("")}</ul>

            <h3 class="sub-title reveal">Ma méthode de veille</h3>
            <ul class="method-grid">${v.methodologie.map(m => `
                <li class="method-card reveal">
                    <span class="icon-tile"><i class="${fa(m.icone || "fas fa-rss")}" aria-hidden="true"></i></span>
                    <div>
                        <h4>${m.lien ? `<a href="${m.lien}" target="_blank" rel="noopener">${m.outil}</a>` : m.outil}</h4>
                        <p class="method-type">${m.type}</p>
                        <p>${m.description}</p>
                    </div>
                </li>`).join("")}</ul>

            <h3 class="sub-title reveal">Articles suivis</h3>
            <ol class="articles">${v.articles.map(a => `
                <li class="article-card reveal">
                    <div class="article-top">
                        <span class="date-badge"><i class="fa-regular fa-calendar" aria-hidden="true"></i> ${a.date}</span>
                        ${a.categorie ? `<span class="badge badge-soft">${a.categorie}</span>` : ""}
                    </div>
                    <h4>${a.url ? `<a href="${a.url}" target="_blank" rel="noopener">${a.titre} <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>` : a.titre}</h4>
                    <p class="article-source">${a.source}</p>
                    <p>${a.resume}</p>
                    <p class="impact"><strong>Pour mon métier :</strong> ${a.impactSISR}</p>
                </li>`).join("")}</ol>

            <div class="callout reveal">
                <i class="fa-solid fa-flag-checkered" aria-hidden="true"></i>
                <div><h3>Conclusion</h3><p>${v.conclusion}</p></div>
            </div>`;
    }

    /* ---------- 8. BTS SIO ---------- */
    function renderBts() {
        const b = D.btsSio;
        $("[data-bts-intro]").textContent = b.introduction;

        $("[data-options]").innerHTML = (b.options || []).map(o => `
            <article class="option-card reveal${o.estMonOption ? " is-mine" : ""}">
                ${o.estMonOption ? `<span class="badge badge-pro mine-badge">Mon option</span>` : ""}
                <span class="icon-tile"><i class="${fa(o.icone)}" aria-hidden="true"></i></span>
                <h3>${o.code}</h3>
                <p class="option-name">${o.nom}</p>
                <p>${o.description}</p>
                ${o.debouches ? `<p class="option-sub">Débouchés</p>${chips(o.debouches)}` : ""}
            </article>`).join("");

        const ref = D.referentiel;
        $("[data-blocs]").innerHTML = [ref.bloc1, ref.bloc2, ref.bloc3].filter(Boolean).map((bl, i) => `
            <details class="bloc reveal"${i === 0 ? " open" : ""}>
                <summary>
                    <span class="bloc-code">${bl.code}</span>
                    <span class="bloc-title">${bl.titre}${bl.sousTitre ? `<small>${bl.sousTitre}</small>` : ""}</span>
                    <i class="fa-solid fa-chevron-down bloc-chevron" aria-hidden="true"></i>
                </summary>
                <ul class="bloc-list">${bl.competences.map(c => `
                    <li><span class="code">${c.id}</span><span>${c.intitule}</span></li>`).join("")}</ul>
            </details>`).join("");

        $("[data-exams]").innerHTML = b.epreuves.map(e => `
            <article class="exam-card reveal">
                <div class="exam-top">
                    <span class="exam-code">${e.code.replace("Épreuve ", "")}</span>
                    <span class="badge badge-soft">${e.coefficient}</span>
                </div>
                <h3>${e.intitule}</h3>
                <p class="exam-meta"><i class="fa-solid fa-microphone" aria-hidden="true"></i> ${e.modalite}</p>
                <p class="exam-meta"><i class="fa-solid fa-layer-group" aria-hidden="true"></i> ${e.blocLie}</p>
                ${e.description ? `<p>${e.description}</p>` : ""}
            </article>`).join("");
    }

    /* ---------- 9. CV ---------- */
    function renderCV() {
        const c = D.cv, p = D.profil;
        $("[data-cv]").innerHTML = `
            <header class="cv-head">
                <span class="brand-mark cv-mark" aria-hidden="true">${p.initiales || "LF"}</span>
                <div>
                    <h3>${p.nomComplet}</h3>
                    <p class="cv-title">${c.titrePoste}</p>
                    <p class="cv-contact">
                        <span><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${p.localisation}</span>
                        <a href="mailto:${p.email}"><i class="fa-solid fa-envelope" aria-hidden="true"></i> ${p.email}</a>
                        <a href="${p.linkedin}" target="_blank" rel="noopener"><i class="fa-brands fa-linkedin" aria-hidden="true"></i> LinkedIn</a>
                        <a href="${p.github}" target="_blank" rel="noopener"><i class="fa-brands fa-github" aria-hidden="true"></i> GitHub</a>
                    </p>
                </div>
            </header>
            <p class="cv-accroche">${c.accroche}</p>
            <div class="cv-cols">
                <div>
                    <h4><i class="fa-solid fa-briefcase" aria-hidden="true"></i> Expérience</h4>
                    ${c.experiencesResume.map(e => `
                        <div class="cv-item">
                            <p class="cv-when">${e.periode}</p>
                            <p class="cv-what"><strong>${e.poste}</strong></p>
                            <p class="cv-where">${e.entreprise}</p>
                            ${list(e.points)}
                        </div>`).join("")}
                </div>
                <div>
                    <h4><i class="fa-solid fa-graduation-cap" aria-hidden="true"></i> Formation</h4>
                    ${c.formation.map(f => `
                        <div class="cv-item">
                            <p class="cv-when">${f.periode}</p>
                            <p class="cv-what"><strong>${f.diplome}</strong></p>
                            ${f.etablissement ? `<p class="cv-where">${f.etablissement}</p>` : ""}
                            <p>${f.details}</p>
                        </div>`).join("")}
                    <h4><i class="fa-solid fa-rocket" aria-hidden="true"></i> Projets personnels</h4>
                    ${list(c.projetsPhares)}
                    <h4><i class="fa-solid fa-language" aria-hidden="true"></i> Langues et atouts</h4>
                    ${list(c.languesEtAtouts)}
                </div>
            </div>`;
        $("[data-print]").addEventListener("click", () => window.print());
    }

    /* ---------- 10. Contact & mentions légales ---------- */
    function renderContact() {
        const p = D.profil;
        const cards = [
            { icon: "fa-solid fa-envelope", label: "E-mail", value: p.email, href: `mailto:${p.email}` },
            { icon: "fa-brands fa-linkedin", label: "LinkedIn", value: p.linkedinLabel, href: p.linkedin, ext: true },
            { icon: "fa-brands fa-github", label: "GitHub", value: p.githubLabel, href: p.github, ext: true },
            { icon: "fa-solid fa-location-dot", label: "Localisation", value: p.localisation }
        ];
        $("[data-contact]").innerHTML = cards.map(c => `
            <li>
                ${c.href ? `<a class="contact-card" href="${c.href}"${c.ext ? ' target="_blank" rel="noopener"' : ""}>` : `<div class="contact-card">`}
                    <span class="icon-tile"><i class="${c.icon}" aria-hidden="true"></i></span>
                    <span><span class="contact-label">${c.label}</span><span class="contact-value">${c.value}</span></span>
                ${c.href ? "</a>" : "</div>"}
            </li>`).join("");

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
        form.addEventListener("submit", async e => {
            e.preventDefault();
            const nom = form.nom.value.trim(), email = form.email.value.trim(), message = form.message.value.trim();
            const errors = [];
            if (nom.length < 2) errors.push("indiquez votre nom");
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("indiquez un e-mail valide");
            if (message.length < 10) errors.push("écrivez un message d'au moins 10 caractères");
            [["nom", nom.length < 2], ["email", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)], ["message", message.length < 10]]
                .forEach(([n, bad]) => form[n].setAttribute("aria-invalid", String(bad)));
            if (errors.length) {
                status.className = "form-status is-error";
                status.textContent = "Merci de corriger : " + errors.join(", ") + ".";
                return;
            }

            const endpoint = D.profil.formspreeEndpoint;
            if (endpoint) {
                try {
                    const res = await fetch(endpoint, {
                        method: "POST",
                        headers: { "Accept": "application/json" },
                        body: new FormData(form)
                    });
                    if (!res.ok) throw new Error(res.status);
                    status.className = "form-status is-ok";
                    status.textContent = "Merci, votre message a bien été envoyé.";
                    form.reset();
                    return;
                } catch (err) { /* bascule sur mailto ci-dessous */ }
            }
            const subject = encodeURIComponent(`[Portfolio BTS SIO] Message de ${nom}`);
            const body = encodeURIComponent(`De : ${nom} (${email})\n\n${message}`);
            window.location.href = `mailto:${D.profil.email}?subject=${subject}&body=${body}`;
            status.className = "form-status is-ok";
            status.textContent = "Votre logiciel de messagerie s'ouvre pour envoyer le message.";
        });
    }

    /* ---------- Navigation, thème, animations ---------- */
    function bindNavigation() {
        const navbar = $("[data-navbar]");
        const burger = $("[data-burger]");
        const links = $("[data-nav-links]");
        const topBtn = $("[data-top]");
        const progress = $("[data-progress]");

        // Menu burger (mobile)
        const closeMenu = () => {
            links.classList.remove("is-open");
            burger.classList.remove("is-open");
            burger.setAttribute("aria-expanded", "false");
            burger.setAttribute("aria-label", "Ouvrir le menu");
        };
        burger.addEventListener("click", () => {
            const open = !links.classList.contains("is-open");
            links.classList.toggle("is-open", open);
            burger.classList.toggle("is-open", open);
            burger.setAttribute("aria-expanded", String(open));
            burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
        });
        $$("[data-nav-links] a").forEach(a => a.addEventListener("click", closeMenu));
        document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });

        // Barre de progression, ombre de la navbar et bouton « retour en haut »
        const onScroll = () => {
            const y = window.scrollY;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            progress.style.width = max > 0 ? `${(y / max) * 100}%` : "0";
            navbar.classList.toggle("is-scrolled", y > 20);
            topBtn.classList.toggle("is-visible", y > 600);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
        topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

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
            const dark = root.getAttribute("data-theme") !== "light";
            btn.setAttribute("aria-label", dark ? "Passer en mode clair" : "Passer en mode sombre");
            document.querySelector('meta[name="theme-color"]').setAttribute("content", dark ? "#0b1020" : "#f6f8fc");
        };
        btn.addEventListener("click", () => {
            const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
            root.setAttribute("data-theme", next);
            try { localStorage.setItem("theme", next); } catch (e) { /* stockage indisponible */ }
            update();
        });
        update();
    }

    /** Apparition des blocs au défilement et compteurs animés. */
    function bindReveal() {
        const items = $$(".reveal");
        if (reduceMotion || !("IntersectionObserver" in window)) {
            items.forEach(el => el.classList.add("is-visible"));
            return;
        }
        const io = new IntersectionObserver(entries => {
            entries.forEach(en => {
                if (!en.isIntersecting) return;
                en.target.classList.add("is-visible");
                io.unobserve(en.target);
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
        items.forEach(el => io.observe(el));

        // Compteurs de l'accueil
        $$("[data-count]").forEach(el => {
            const target = Number(el.dataset.count), suffix = el.dataset.suffix || "";
            const start = performance.now(), dur = 1200;
            const step = now => {
                const k = Math.min(1, (now - start) / dur);
                el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))) + suffix;
                if (k < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        });
    }

    /** Ouverture des fiches et des mentions légales. */
    function bindDialogs() {
        document.addEventListener("click", e => {
            const btn = e.target.closest("[data-open]");
            if (btn) openFiche(btn.dataset.open);
        });
        // Clic sur une carte entière (hors liens et boutons) = ouvrir la fiche
        $("[data-realisations]").addEventListener("click", e => {
            if (e.target.closest("a, button, abbr")) return;
            const card = e.target.closest(".project-card");
            if (card) openFiche(card.id);
        });
        $$("dialog.modal").forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));
        $("[data-open-legal]").addEventListener("click", () => {
            const d = $("[data-legal]");
            if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
        });
    }

    renderHero();
    renderAbout();
    renderRealisations();
    renderMatrix();
    renderExperiences();
    renderSkills();
    renderVeille();
    renderBts();
    renderCV();
    renderContact();
    bindContactForm();
    bindNavigation();
    bindTheme();
    bindDialogs();
    bindReveal();
})();
