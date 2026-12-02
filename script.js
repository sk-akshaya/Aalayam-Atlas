
const templeResults = document.getElementById("templeResults");
const templeSearch = document.getElementById("templeSearch");
const apiStatus = document.getElementById("apiStatus");

let temples = [];
let currentPage = 1;
const itemsPerPage = 8;
let currentTemples = [];


async function fetchTemples() {
    apiStatus.textContent = "Loading temples...";
    const cachedTemples = localStorage.getItem("temples");
    if (cachedTemples) {
        temples = JSON.parse(cachedTemples);
        displayTemples(temples);
        apiStatus.textContent = "Showing cached temple data";
        return;
    }
    try {
        const response = await fetch(
            "https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=temples%20in%20Tamil%20Nadu&gsrnamespace=0&gsrlimit=20&prop=pageimages%7Cextracts&piprop=thumbnail&pithumbsize=400&exintro=1&explaintext=1&format=json&origin=*"
        );
        if (!response.ok) {
            throw new Error("Failed to load temples");
        }
        const data = await response.json();
        temples = Object.values(data.query?.pages || {});
        localStorage.setItem("temples", JSON.stringify(temples));
        displayTemples(temples);
    } catch (error) {
        apiStatus.textContent = "Unable to load temples. Please try again.";
        console.error(error);
    }
}

function displayTemples(list) {
    currentTemples = list;
    const totalPages = Math.ceil(list.length / itemsPerPage);
    if (currentPage > totalPages) {
        currentPage = Math.max(1, totalPages);
    }
    templeResults.innerHTML = "";
    if (list.length === 0) {
        apiStatus.textContent = "No temples found!";
        document.getElementById("pageNumber").textContent = "Page 0";
        return;
    }
    apiStatus.textContent = `Showing ${list.length} temples`;
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const pageTemples = list.slice(start, end);
    pageTemples.forEach(temple => {
        const card = document.createElement("div");
        card.className = "api-card";
        const image = temple.thumbnail?.source ||
            "https://placehold.co/400x250?text=Temple+Image";
        card.innerHTML = `
            <img src="${image}" alt="${temple.title}">
            <h3>${temple.title}</h3>
            <p>${temple.extract?.slice(0, 180) || "Temple information is unavailable."}</p>
            <p>Page ID: ${temple.pageid}</p>
            <a href="https://en.wikipedia.org/?curid=${temple.pageid}"
               target="_blank" rel="noopener noreferrer">
               Read More
            </a>
        `;
        templeResults.appendChild(card);
    });
    document.getElementById("pageNumber").textContent =
        `Page ${currentPage} of ${totalPages}`;
    document.getElementById("prevBtn").disabled = currentPage === 1;
    document.getElementById("nextBtn").disabled = currentPage === totalPages;
}
document.getElementById("prevBtn").addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        displayTemples(currentTemples);
    }
});

document.getElementById("nextBtn").addEventListener("click", () => {
    const totalPages = Math.ceil(currentTemples.length / itemsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        displayTemples(currentTemples);
    }
});
templeSearch.addEventListener("input", () => {
    const searchValue = templeSearch.value.toLowerCase();
    const filteredTemples = temples.filter(temple =>
        temple.title.toLowerCase().includes(searchValue) ||
        (temple.extract || "").toLowerCase().includes(searchValue)
    );
    displayTemples(filteredTemples);
});
fetchTemples();


const sortTemples = document.getElementById("sortTemples");
sortTemples.addEventListener("change", () => {
    let sortedTemples = [...temples];
    if (sortTemples.value === "az") {
        sortedTemples.sort((a, b) =>
            a.title.localeCompare(b.title)
        );
    } 
    else if (sortTemples.value === "za") {
        sortedTemples.sort((a, b) =>
            b.title.localeCompare(a.title)
        );
    }
    const searchValue = templeSearch.value.toLowerCase();
    sortedTemples = sortedTemples.filter(temple =>
        temple.title.toLowerCase().includes(searchValue) ||
        (temple.extract || "").toLowerCase().includes(searchValue)
    );
    displayTemples(sortedTemples);
});

const filterLocation = document.getElementById("filterLocation");
filterLocation.addEventListener("change", () => {
    let filteredTemples = [...temples];
    const location = filterLocation.value.toLowerCase();
    const searchValue = templeSearch.value.toLowerCase();
    if (location) {
        filteredTemples = filteredTemples.filter(temple =>
            temple.extract?.toLowerCase().includes(location) ||
            temple.title.toLowerCase().includes(location)
        );
    }
    filteredTemples = filteredTemples.filter(temple =>
        temple.title.toLowerCase().includes(searchValue) ||
        (temple.extract || "").toLowerCase().includes(searchValue)
    );
    displayTemples(filteredTemples);
});
