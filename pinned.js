// Replaces the pinned window with the newest publication from the lab page.
// The window's static content (from _data/home.yml) stays if anything fails.
(function () {
    const win = document.querySelector("[data-live-source]");
    if (!win || !window.fetch || !window.DOMParser || !window.CommaLab) return;
    const { fetchPublications, el, link } = window.CommaLab;
    const source = win.dataset.liveSource;

    fetchPublications(source)
        .then(([p]) => {
            const body = win.querySelector(".window-body");
            const cmd = body.querySelector(".cmd");
            if (win.dataset.liveCommand) cmd.textContent = win.dataset.liveCommand;
            if (win.dataset.liveFilename) win.querySelector(".titlebar").textContent = win.dataset.liveFilename;

            const links = p.links.concat([{ label: "Lab page", url: source }]);
            const main = links.find((l) => /pdf|arxiv|paper/i.test(l.label)) || links[0];
            const frag = document.createDocumentFragment();
            frag.appendChild(cmd);

            if (p.image) {
                const i = el("img", "img-left w-40");
                i.src = p.image;
                i.alt = "Preview figure for " + p.title;
                frag.appendChild(i);
            }

            const h = el("h3", "pub-title");
            const ha = el("a", null, p.title);
            ha.href = main.url;
            h.appendChild(ha);
            frag.appendChild(h);

            if (p.badge || p.venue) {
                const meta = el("p", "pub-meta");
                if (p.badge) meta.appendChild(el("span", "pub-badge", p.badge));
                if (p.venue) meta.appendChild(document.createTextNode(p.venue));
                frag.appendChild(meta);
            }
            if (p.authors.length) frag.appendChild(el("p", "pub-authors", p.authors.map((a) => a.name).join(", ")));
            if (p.abstract) {
                const prose = el("div", "prose");
                prose.appendChild(el("p", null, p.abstract));
                frag.appendChild(prose);
            }

            const nav = el("p", "pub-links");
            links.forEach((l) => {
                nav.appendChild(link("[" + l.label.toLowerCase() + "]", l.url));
                nav.appendChild(document.createTextNode(" "));
            });
            frag.appendChild(nav);
            body.replaceChildren(frag);
        })
        .catch((err) => console.warn("Pinned project: keeping static content (" + err.message + ")"));
})();
