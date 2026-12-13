
document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("bookSearch");
    const bookCards = document.querySelectorAll(".book-card");

    if (!searchInput) return;

    searchInput.addEventListener("input", function () {

        const searchText = searchInput.value
            .trim()
            .toLowerCase();

        bookCards.forEach(function (card) {

            const bookInfo = card.textContent.toLowerCase();

            if (bookInfo.includes(searchText)) {
                card.style.display = "";
            } else {
                card.style.display = "none";
            }

        });

    });

});

const allBooks = [
    
       {
        title: "Un verano en familia",
        language: "Spanish",
        level: "Beginner",
        category: "Family / Travel",
        link: "st.html",
        image: "8.jfif"
    },
    {
        title: "Olaberri el macabro",
        language: "Spanish",
        level: "Beginner",
        category: "Humor negro",
        link: "os.html",
        image: "9.jfif"
    },
    {
        title: "Los Tres Cerditos",
        language: "Spanish",
        level: "Beginner",
        category: "Fairy tale",
        link: "mm1.html",
        image: "mm.jfif"
    },
    {
        title: "Caperucita Roja",
        language: "Spanish",
        level: "Beginner",
        category: "Fairy tale",
        link: "sa01.html",
        image: "sa1.jpg"
    },
    {
        title: "El pájaro y la ballena",
        language: "Spanish",
        level: "Beginner",
        category: "Love story",
        link: "sa2.html",
        image: "sa2.jpg"
    },
    {
        title: "Ricitos de Oro y los tres osos",
        language: "Spanish",
        level: "Beginner",
        category: "Children's tale",
        link: "sa3.html",
        image: "sa3.jpg"
    },
{
        title: "El Corazón Artificial",
        language: "Spanish",
        level: "Advanced",
        category: "Sci-Fi / Ethical Drama",
        link: "esc1.html"
    },
    {
        title: "Entre Libros y Opiniones",
        language: "Spanish",
        level: "Advanced",
        category: "University Life / Friendship",
        link: "esc2.html"
    },
    {
        title: "Una Melodía Inesperada",
        language: "Spanish",
        level: "Advanced",
        category: "Romance / Music",
        link: "esc3.html"
    },
    {
        title: "El Último Verano",
        language: "Spanish",
        level: "Advanced",
        category: "Drama / Friendship",
        link: "esc4.html"
    },
    {
        title: "La receta de una tarde",
        language: "Spanish",
        level: "Advanced",
        category: "Cooking / Daily Life",
        link: "esc5.html"
    },
    {
        title: "Más Allá de un Sueño",
        language: "Spanish",
        level: "Advanced",
        category: "Personal Growth",
        link: "esc6.html"
    }
    
];
