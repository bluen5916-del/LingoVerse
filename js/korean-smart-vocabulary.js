
/* =====================================
   LINGOVERSE - KOREAN SMART VOCABULARY
===================================== */

document.addEventListener("DOMContentLoaded", async () => {

    const script = document.querySelector('script[data-vocab]');

    if (!script) return;

    const vocabularyPath = script.dataset.vocab;

    try {
        const response = await fetch(vocabularyPath);

        if (!response.ok) {
            throw new Error("Korean vocabulary file not found");
        }

        const vocabulary = await response.json();

        const wordMap = new Map();

        vocabulary.forEach(item => {
            (item.variants || [item.word]).forEach(variant => {
                if (variant) {
                    wordMap.set(variant, item);
                }
            });
        });

        const variants = [...wordMap.keys()]
            .sort((a, b) => b.length - a.length);

        if (!variants.length) return;

        const escapeRegex = word =>
            word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        const pattern = new RegExp(
            variants.map(escapeRegex).join("|"),
            "gu"
        );

        document.querySelectorAll(".korean").forEach(paragraph => {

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
                    const item = wordMap.get(matchedWord);

                    if (!item) return;

                    fragment.append(
                        document.createTextNode(
                            text.slice(lastIndex, start)
                        )
                    );

                    const span = document.createElement("span");

                    span.className = "kv-word";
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

        createKoreanVocabularyPopup(vocabulary);

    } catch (error) {
        console.error("Korean Smart Vocabulary:", error);
    }
});


/* =====================================
   KOREAN VOCABULARY POPUP
===================================== */

function createKoreanVocabularyPopup(vocabulary) {

    const popup = document.createElement("div");

    popup.className = "kv-popup";

    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-label", "معنی و تلفظ لغت");

    popup.innerHTML = `
        <button class="kv-close" aria-label="بستن">×</button>

        <h2 class="kv-word-title"></h2>

        <div class="kv-meaning"></div>

        <div class="kv-romanization"></div>

        <div class="kv-example"></div>

        <div class="kv-translation"></div>
    `;

    document.body.append(popup);

    const title = popup.querySelector(".kv-word-title");
    const meaning = popup.querySelector(".kv-meaning");
    const romanization = popup.querySelector(".kv-romanization");
    const example = popup.querySelector(".kv-example");
    const translation = popup.querySelector(".kv-translation");
    const closeButton = popup.querySelector(".kv-close");

    function closePopup() {
        popup.classList.remove("active");
    }

    function showWord(item) {

        title.textContent = item.word || "";

        meaning.textContent =
            "معنی: " + (item.meaning || "");

        romanization.textContent =
            "Romanization: " + (item.romanization || "");

        example.textContent =
            "مثال: " + (item.example || "");

        translation.textContent =
            "ترجمه: " + (item.example_translation || "");

        popup.classList.add("active");
    }

    document.addEventListener("click", event => {

        const word = event.target.closest(".kv-word");

        if (word) {

            const item = vocabulary.find(
                entry => entry.id === word.dataset.wordId
            );

            if (item) showWord(item);

            return;
        }

        if (
            event.target.closest(".kv-close") ||
            !event.target.closest(".kv-popup")
        ) {
            closePopup();
        }
    });

    document.addEventListener("keydown", event => {

        const word = event.target.closest(".kv-word");

        if (word && (event.key === "Enter" || event.key === " ")) {

            event.preventDefault();

            const item = vocabulary.find(
                entry => entry.id === word.dataset.wordId
            );

            if (item) showWord(item);
        }

        if (event.key === "Escape") {
            closePopup();
        }
    });

    closeButton.addEventListener("click", closePopup);
}
