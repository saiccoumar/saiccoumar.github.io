// Renders the full publication list from the lab page, al-folio style.
(function () {
    const root = document.querySelector("[data-papers-source]");
    if (!root || !window.fetch || !window.DOMParser || !window.CommaLab) return;
    const { fetchPublications, el, link } = window.CommaLab;
    const source = root.dataset.papersSource;
    const self = (root.dataset.self || "").toLowerCase();
    const status = root.querySelector(".papers-status");

    function toggleButton(label, panel, group) {
        const b = el("button", "pub-btn", label);
        b.type = "button";
        b.setAttribute("aria-expanded", "false");
        b.addEventListener("click", () => {
            const open = panel.hidden;
            group.forEach(([btn, pnl]) => {
                pnl.hidden = true;
                btn.setAttribute("aria-expanded", "false");
            });
            panel.hidden = !open;
            b.setAttribute("aria-expanded", String(open));
        });
        return b;
    }

    function renderPub(p) {
        const li = el("li", "paper");

        const side = el("div", "paper-side");
        if (p.badge) {
            const badge = el("span", "paper-badge", p.badge);
            if (p.badgeColor) badge.style.setProperty("--badge", p.badgeColor);
            side.appendChild(badge);
        }
        if (p.image) {
            const img = el("img", "paper-thumb");
            img.src = p.image;
            img.alt = "";
            side.appendChild(img);
        }
        li.appendChild(side);

        const main = el("div", "paper-main");
        main.appendChild(el("div", "paper-title", p.title));

        const authors = el("div", "paper-authors");
        p.authors.forEach((a, i) => {
            if (i) authors.appendChild(document.createTextNode(i === p.authors.length - 1 ? (p.authors.length > 2 ? ", and " : " and ") : ", "));
            const isSelf = a.name.toLowerCase() === self;
            const node = isSelf ? el("strong", "paper-self", a.name) : a.url ? link(a.name, a.url) : el("span", null, a.name);
            authors.appendChild(node);
        });
        main.appendChild(authors);
        if (p.venue) main.appendChild(el("div", "paper-venue", p.venue));

        const buttons = el("div", "paper-links");
        const panels = [];
        const group = [];
        if (p.abstract) {
            const panel = el("div", "paper-panel");
            panel.appendChild(el("p", null, p.abstract));
            panel.hidden = true;
            panels.push(panel);
            group.push([toggleButton("abs", panel, group), panel]);
        }
        if (p.bibtex) {
            const panel = el("div", "paper-panel");
            panel.appendChild(el("pre", null, p.bibtex));
            panel.hidden = true;
            panels.push(panel);
            group.push([toggleButton("bib", panel, group), panel]);
        }
        group.forEach(([b]) => buttons.appendChild(b));
        p.links.forEach((l) => buttons.appendChild(link(l.label.toLowerCase(), l.url)).classList.add("pub-btn"));
        main.appendChild(buttons);
        panels.forEach((pn) => main.appendChild(pn));

        li.appendChild(main);
        return li;
    }

    fetchPublications(source)
        .then((pubs) => {
            const frag = document.createDocumentFragment();
            let year = null;
            let list = null;
            pubs.forEach((p) => {
                if (p.year !== year || !list) {
                    year = p.year;
                    frag.appendChild(el("h2", "paper-year", year || "—"));
                    list = el("ol", "paper-list");
                    frag.appendChild(list);
                }
                list.appendChild(renderPub(p));
            });
            status.replaceWith(frag);
        })
        .catch((err) => {
            status.textContent = "Couldn't load papers right now (" + err.message + "). ";
            status.appendChild(link("See them on commalab.org →", source));
        });
})();
