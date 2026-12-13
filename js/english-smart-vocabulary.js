
document.addEventListener("DOMContentLoaded", async function () {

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

    } catch (error) {
        console.error("Vocabulary Error:", error);
        return;
    }

    /* ==========================
       CREATE WORD MAP
    ========================== */

    const wordMap = new Map();

    vocabulary.forEach(item => {

        const variants = [
            item.word,
            ...(item.variants || [])
        ];

        variants.forEach(variant => {

            const key = variant.toLowerCase();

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
        `\\b(${words.map(escapeRegex).join("|")})\\b`,
        "gi"
    );

    /* ==========================
       HIGHLIGHT WORDS
    ========================== */

    document.querySelectorAll(".english").forEach(paragraph => {

        const walker = document.createTreeWalker(
            paragraph,
            NodeFilter.SHOW_TEXT
        );

        const textNodes = [];

        while (walker.nextNode()) {
            textNodes.push(walker.currentNode);
        }

        textNodes.forEach(node => {

            const text = node.textContent;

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

                const span = document.createElement("span");

                span.className = "ev-word";
                span.dataset.wordId = item.id;
                span.textContent = match;
                span.tabIndex = 0;
                span.setAttribute("role", "button");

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

    popup.innerHTML = `
        <button class="ev-close" aria-label="Close">&times;</button>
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

        title.textContent = item.word || "";
        meaning.textContent = item.meaning || "";
        pronunciation.textContent = item.pronunciation || "";
        example.textContent = item.example || "";
        translation.textContent = item.example_translation || "";

        popup.classList.add("active");
    }

    function closePopup() {
        popup.classList.remove("active");
    }

    /* ==========================
       CLICK EVENTS
    ========================== */

    document.addEventListener("click", function (event) {

        const word = event.target.closest(".ev-word");

        if (word) {

            const item = vocabulary.find(
                entry => entry.id === word.dataset.wordId
            );

            if (item) showPopup(item);

            return;
        }

        if (!popup.contains(event.target)) {
            closePopup();
        }

    });

    /* ==========================
       KEYBOARD SUPPORT
    ========================== */

    document.addEventListener("keydown", function (event) {

        const word = event.target.closest(".ev-word");

        if (word && (event.key === "Enter" || event.key === " ")) {

            event.preventDefault();

            const item = vocabulary.find(
                entry => entry.id === word.dataset.wordId
            );

            if (item) showPopup(item);
        }

        if (event.key === "Escape") {
            closePopup();
        }

    });

    closeButton.addEventListener("click", closePopup);

});
