// Renders the full publication list from the lab page, al-folio style.
(function () {
    const root = document.querySelector("[data-papers-source]");
    if (!root || !window.fetch || !window.DOMParser || !window.CommaLab) return;
    const { fetchPublications, el, link } = window.CommaLab;
    const source = root.dataset.papersSource;
    const self = (root.dataset.self || "").toLowerCase();
    const status = root.querySelector(".papers-status");

    // Papers not listed on the lab page, in the same shape fetchPublications returns.
    // Merged by year; skipped if the lab page later lists the same title.
    const EXTRA = [
        {
            year: "2025",
            title: "Evaluating Machine Learning Approaches for ASCII Art Generation",
            authors: [
                { name: "Sai Coumar", url: "https://commalab.org/members/sai" },
                { name: "Zachary Kingston", url: "https://commalab.org/members/kingston" },
            ],
            badge: "arXiv",
            badgeColor: "#B31B1B",
            venue: "arXiv preprint",
            image: "images/ascii-art-ml.jpg",
            abstract: "Generating structured ASCII art using computational techniques demands a careful interplay between aesthetic representation and computational precision, requiring models that can effectively translate visual information into symbolic text characters. Although Convolutional Neural Networks (CNNs) have shown promise in this domain, the comparative performance of deep learning architectures and classical machine learning methods remains unexplored. This paper explores the application of contemporary ML and DL methods to generate structured ASCII art, focusing on three key criteria: fidelity, character classification accuracy, and output quality. We investigate deep learning architectures, including Multilayer Perceptrons (MLPs), ResNet, and MobileNetV2, alongside classical approaches such as Random Forests, Support Vector Machines (SVMs) and k-Nearest Neighbors (k-NN), trained on an augmented synthetic dataset of ASCII characters. Our results show that complex neural network architectures often fall short in producing high-quality ASCII art, whereas classical machine learning classifiers, despite their simplicity, achieve performance similar to CNNs. Our findings highlight the strength of classical methods in bridging model simplicity with output quality, offering new insights into ASCII art synthesis and machine learning on image data with low dimensionality.",
            bibtex: "@article{coumar2025ascii,\n  title   = {Evaluating Machine Learning Approaches for ASCII Art Generation},\n  author  = {Coumar, Sai and Kingston, Zachary},\n  journal = {arXiv preprint arXiv:2503.14375},\n  year    = {2025}\n}",
            links: [
                { label: "PDF", url: "https://arxiv.org/pdf/2503.14375" },
                { label: "Code", url: "https://github.com/saiccoumar/deep_ascii_converter" },
            ],
        },
    ];

    // Newest year first; within a year, lab-page papers keep their order and extras follow.
    function merge(pubs) {
        const seen = new Set(pubs.map((p) => p.title.trim().toLowerCase()));
        const all = pubs.concat(EXTRA.filter((p) => !seen.has(p.title.trim().toLowerCase())));
        return all
            .map((p, i) => [p, i])
            .sort((a, b) => (parseInt(b[0].year, 10) || 0) - (parseInt(a[0].year, 10) || 0) || a[1] - b[1])
            .map(([p]) => p);
    }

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
        .then(merge)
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
