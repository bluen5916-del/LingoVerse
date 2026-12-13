
document.addEventListener("DOMContentLoaded", async () => {
    const script = document.querySelector('script[data-vocab]');

    if (!script) return;

    const vocabularyPath = script.dataset.vocab;

    try {
        const response = await fetch(vocabularyPath);

        if (!response.ok) {
            throw new Error("Vocabulary file not found");
        }

        const vocabulary = await response.json();

        const wordMap = new Map();

        vocabulary.forEach(item => {
            if (!item.word || !Array.isArray(item.variants)) return;

            item.variants.forEach(variant => {
                wordMap.set(variant.toLowerCase(), item);
            });
        });

        const variants = [...wordMap.keys()]
            .sort((a, b) => b.length - a.length);

        if (!variants.length) return;

        const escapeRegex = word =>
            word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        const pattern = new RegExp(
            `(?<![\\p{L}\\p{M}])(?:${variants.map(escapeRegex).join("|")})(?![\\p{L}\\p{M}])`,
            "giu"
        );

        document.querySelectorAll(".spanish").forEach(paragraph => {
            const walker = document.createTreeWalker(
                paragraph,
                NodeFilter.SHOW_TEXT
            );

            const nodes = [];

            while (walker.nextNode()) {
                nodes.push(walker.currentNode);
            }

            nodes.forEach(node => {
                const text = node.textContent;
                const matches = [...text.matchAll(pattern)];

                if (!matches.length) return;

                const fragment = document.createDocumentFragment();
                let lastIndex = 0;

                matches.forEach(match => {
                    const matchedWord = match[0];
                    const start = match.index;
                    const item = wordMap.get(matchedWord.toLowerCase());

                    if (!item) return;

                    fragment.append(
                        document.createTextNode(
                            text.slice(lastIndex, start)
                        )
                    );

                    const span = document.createElement("span");

                    span.className = "sv-word";
                    span.dataset.wordId = item.id;
                    span.textContent = matchedWord;
                    span.setAttribute("role", "button");
                    span.setAttribute("tabindex", "0");
                    span.setAttribute(
                        "aria-label",
                        `${matchedWord} - نمایش معنی`
                    );

                    fragment.append(span);

                    lastIndex = start + matchedWord.length;
                });

                fragment.append(
                    document.createTextNode(text.slice(lastIndex))
                );

                node.replaceWith(fragment);
            });
        });

        createVocabularyPopup(vocabulary);

    } catch (error) {
        console.error("Smart Vocabulary:", error);
    }
});


function createVocabularyPopup(vocabulary) {

    const popup = document.createElement("div");

    popup.className = "sv-popup";
    popup.hidden = true;

    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-label", "معنی و تلفظ لغت");

    popup.innerHTML = `
        <button class="sv-close" aria-label="بستن">×</button>
        <h3 class="sv-word-title"></h3>
        <p class="sv-meaning"></p>
        <p class="sv-pronunciation"></p>
        <hr>
        <p class="sv-example"></p>
        <p class="sv-translation"></p>
    `;

    document.body.append(popup);

    function showWord(id) {

        const item = vocabulary.find(word => word.id === id);
        if (!item) return;

        popup.querySelector(".sv-word-title").textContent =
            item.word;

        popup.querySelector(".sv-meaning").textContent =
            "معنی: " + item.meaning;

        popup.querySelector(".sv-pronunciation").textContent =
            "تلفظ: " + item.pronunciation;

        popup.querySelector(".sv-example").textContent =
            "مثال: " + item.example;

        popup.querySelector(".sv-translation").textContent =
            "ترجمه: " + item.example_translation;

        popup.hidden = false;
        popup.classList.add("sv-open");

    }

    function closePopup() {
        popup.hidden = true;
        popup.classList.remove("sv-open");
    }

    document.addEventListener("click", event => {

        const word = event.target.closest(".sv-word");

        if (word) {
            showWord(word.dataset.wordId);
            return;
        }

        if (!event.target.closest(".sv-popup")) {
            closePopup();
        }
    });

    document.addEventListener("keydown", event => {

        const word = event.target.closest(".sv-word");

        if (
            word &&
            (event.key === "Enter" || event.key === " ")
        ) {
            event.preventDefault();
            showWord(word.dataset.wordId);
        }

        if (event.key === "Escape") {
            closePopup();
        }
    });

    popup.querySelector(".sv-close").addEventListener(
        "click",
        closePopup
    );
}
