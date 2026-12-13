
document.addEventListener("DOMContentLoaded", async function () {

    /* ==========================
       LOAD VOCABULARY
    ========================== */

    const script = document.querySelector("script[data-vocab]");
    if (!script) return;

    const vocabUrl = script.dataset.vocab;

    let vocabulary = [];

    try {
        const response = await fetch(vocabUrl);

        if (!response.ok) {
            throw new Error("Vocabulary file could not be loaded.");
        }

        vocabulary = await response.json();

        if (!Array.isArray(vocabulary)) {
            throw new Error("Vocabulary data must be an array.");
        }

    } catch (error) {
        console.error("Vocabulary Error:", error);
        return;
    }

    /* ==========================
       CREATE WORD MAP
    ========================== */

    const wordMap = new Map();
    const itemMap = new Map();

    vocabulary.forEach(item => {

        if (!item || !item.word || !item.id) return;

        itemMap.set(String(item.id), item);

        const variants = [
            item.word,
            ...(Array.isArray(item.variants) ? item.variants : [])
        ];

        variants.forEach(variant => {

            if (typeof variant !== "string") return;

            const key = variant.trim().toLowerCase();

            if (!key) return;

            if (wordMap.has(key)) {
                console.warn("Duplicate vocabulary variant:", key);
                return;
            }

            wordMap.set(key, item);

        });

    });

    /* ==========================
       CREATE REGEX
    ========================== */

    const words = [...wordMap.keys()]
        .sort((a, b) => b.length - a.length);

    if (!words.length) return;

    const escapeRegex = word =>
        word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const pattern = new RegExp(
        `(?<![\\p{L}\\p{N}_])(${words.map(escapeRegex).join("|")})(?![\\p{L}\\p{N}_])`,
        "giu"
    );

    /* ==========================
       HIGHLIGHT WORDS
    ========================== */

    document.querySelectorAll(".english").forEach(paragraph => {

        const walker = document.createTreeWalker(
            paragraph,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode(node) {

                    if (!node.textContent.trim()) {
                        return NodeFilter.FILTER_REJECT;
                    }

                    if (node.parentElement.closest(
                        ".ev-word, script, style, button, .ev-popup"
                    )) {
                        return NodeFilter.FILTER_REJECT;
                    }

                    return NodeFilter.FILTER_ACCEPT;
                }
            }
        );

        const textNodes = [];

        while (walker.nextNode()) {
            textNodes.push(walker.currentNode);
        }

        textNodes.forEach(node => {

            const text = node.textContent;

            pattern.lastIndex = 0;

            if (!pattern.test(text)) {
                pattern.lastIndex = 0;
                return;
            }

            pattern.lastIndex = 0;

            const fragment = document.createDocumentFragment();

            let lastIndex = 0;

            text.replace(pattern, (match, foundWord, offset) => {

                fragment.appendChild(
                    document.createTextNode(
                        text.slice(lastIndex, offset)
                    )
                );

                const item = wordMap.get(foundWord.toLowerCase());

                if (!item) {
                    return match;
                }

                const span = document.createElement("span");

                span.className = "ev-word";
                span.dataset.wordId = item.id;
                span.textContent = match;
                span.tabIndex = 0;
                span.setAttribute("role", "button");
                span.setAttribute(
                    "aria-label",
                    `${match}: ${item.meaning || ""}`
                );

                fragment.appendChild(span);

                lastIndex = offset + match.length;

                return match;
            });

            fragment.appendChild(
                document.createTextNode(text.slice(lastIndex))
            );

            node.parentNode.replaceChild(fragment, node);

        });

    });

    /* ==========================
       CREATE POPUP
    ========================== */

    const popup = document.createElement("div");

    popup.className = "ev-popup";
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-label", "Vocabulary definition");
    popup.setAttribute("aria-hidden", "true");

    popup.innerHTML = `
        <button class="ev-close" type="button" aria-label="Close">&times;</button>
        <h3 class="ev-word-title"></h3>
        <p class="ev-meaning"></p>
        <p class="ev-pronunciation"></p>
        <p class="ev-example"></p>
        <p class="ev-translation"></p>
    `;

    document.body.appendChild(popup);

    const title = popup.querySelector(".ev-word-title");
    const meaning = popup.querySelector(".ev-meaning");
    const pronunciation = popup.querySelector(".ev-pronunciation");
    const example = popup.querySelector(".ev-example");
    const translation = popup.querySelector(".ev-translation");
    const closeButton = popup.querySelector(".ev-close");

    /* ==========================
       SHOW POPUP
    ========================== */

    function showPopup(item) {

        if (!item) return;

        title.textContent = item.word || "";
        meaning.textContent = item.meaning || "";
        pronunciation.textContent = item.pronunciation || "";
        example.textContent = item.example || "";
        translation.textContent = item.example_translation || "";

        popup.classList.add("active");
        popup.setAttribute("aria-hidden", "false");
    }

    /* ==========================
       CLOSE POPUP
    ========================== */

    function closePopup() {

        popup.classList.remove("active");
        popup.setAttribute("aria-hidden", "true");
    }

    /* ==========================
       CLICK EVENTS
    ========================== */

    document.addEventListener("click", function (event) {

        const target = event.target;

        if (!(target instanceof Element)) return;

        const word = target.closest(".ev-word");

        if (word) {

            const item = itemMap.get(word.dataset.wordId);

            if (item) showPopup(item);

            return;
        }

        if (target.closest(".ev-close")) {
            closePopup();
            return;
        }

        if (!popup.contains(target)) {
            closePopup();
        }

    });

    /* ==========================
       KEYBOARD SUPPORT
    ========================== */

    document.addEventListener("keydown", function (event) {

        const target = event.target;

        if (target instanceof Element) {

            const word = target.closest(".ev-word");

            if (word && (
                event.key === "Enter" ||
                event.key === " "
            )) {

                event.preventDefault();

                const item = itemMap.get(word.dataset.wordId);

                if (item) showPopup(item);

                return;
            }
        }

        if (event.key === "Escape") {
            closePopup();
        }

    });

    closeButton.addEventListener("click", closePopup);

});
