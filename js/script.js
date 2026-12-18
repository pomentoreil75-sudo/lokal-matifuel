// =============================================
// MATI FUEL FINDER
// PUBLIC GASOLINE STATION DISPLAY
// CONNECTED TO LOCAL ADMIN DEMO DATA
// =============================================

document.addEventListener("DOMContentLoaded", function () {

    const container = document.getElementById("stationContainer");

    // This script also runs on the homepage.
    if (!container) return;

    const searchInput = document.getElementById("searchStation");
    const fuelSelect = document.getElementById("fuelType");
    const statusSelect = document.getElementById("stationStatus");
    const sortSelect = document.getElementById("sortPrice");
    const resultCount = document.getElementById("resultCount");

    const STORAGE_KEY = "matiFuelDemoStations";

    // Match your existing Images folder filenames.
    const stationImages = {
    "shell": "../images/shell.webp",
    "petron": "../images/petron.webp",
    "seaoil": "../images/seaoil.jpeg",
    "caltex": "../images/caltex.jpeg",
    "phoenix": "../images/phoenix.jpeg",
    "flying v": "../images/flyingv.jpeg",
    "jetti": "../images/jetti.jpeg",
    "my gas": "../images/mygas.jpeg"
};


    // =====================================
    // LOAD ADMIN STATION DATA
    // =====================================

    function loadPublicStations() {

        try {

            const saved = localStorage.getItem(STORAGE_KEY);

            if (!saved) return [];

            const stations = JSON.parse(saved);

            return Array.isArray(stations) ? stations : [];

        } catch (error) {

            console.error("Unable to load station data.", error);

            return [];

        }

    }


    // =====================================
    // FORMAT FUEL NAMES
    // =====================================

    function fuelName(fuel) {

        const names = {
            regular: "Regular Gasoline",
            premium: "Premium Gasoline",
            diesel: "Diesel"
        };

        return names[fuel] || "Unknown Fuel";

    }


    // =====================================
    // FORMAT PRICES
    // =====================================

    function getPrice(station, fuel) {

        const price = station.prices?.[fuel];

        if (price === null || price === undefined || price === "") {
            return null;
        }

        const number = Number(price);

        return Number.isFinite(number) && number > 0
            ? number
            : null;

    }


    // =====================================
    // STATUS TEXT
    // =====================================

    function stationStatusText(status) {

        if (status === "open") return "🟢 Open (Demo)";

        if (status === "closed") return "🔴 Closed (Demo)";

        return "🟡 Not Verified";

    }


    // =====================================
    // FUEL AVAILABILITY
    // =====================================

    function fuelStatusText(status) {

        if (status === "available") return "✅ Available (Demo)";

        if (status === "unavailable") return "❌ Unavailable (Demo)";

        return "🟡 Not Verified";

    }


    // =====================================
    // CREATE HTML ELEMENT
    // =====================================

    function createElement(tag, className, text) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;

    }


    // =====================================
    // DISPLAY STATIONS
    // =====================================

    function displayStations() {

        let stations = loadPublicStations();

        const search = searchInput.value.toLowerCase().trim();

        const fuel = fuelSelect.value;

        const selectedStatus = statusSelect.value;

        const sort = sortSelect.value;


        // FILTER SEARCH AND STATUS

        stations = stations.filter(station => {

            const name = String(station.name || "").toLowerCase();

            const location = String(station.location || "").toLowerCase();

            const matchesSearch =
                name.includes(search) || location.includes(search);

            const matchesStatus =
                selectedStatus === "all" ||
                station.status === selectedStatus;

            return matchesSearch && matchesStatus;

        });


        // SORT PRICES

        stations.sort((a, b) => {

            if (sort === "name") {
                return String(a.name).localeCompare(String(b.name));
            }

            const priceA = getPrice(a, fuel);
            const priceB = getPrice(b, fuel);

            // Stations without a price always go last.
            if (priceA === null && priceB === null) return 0;
            if (priceA === null) return 1;
            if (priceB === null) return -1;

            return sort === "highest"
                ? priceB - priceA
                : priceA - priceB;

        });


        // CLEAR CARDS

        container.replaceChildren();

        resultCount.textContent =
            stations.length +
            " station(s) found • Local demonstration data";


        // EMPTY RESULTS

        if (stations.length === 0) {

            const empty = createElement(
                "div",
                "empty-results"
            );

            empty.appendChild(
                createElement(
                    "h3",
                    "",
                    "No station records found"
                )
            );

            empty.appendChild(
                createElement(
                    "p",
                    "",
                    "Add stations in the Admin Dashboard or change your filters."
                )
            );

            container.appendChild(empty);

            return;

        }


        // CREATE STATION CARDS

        stations.forEach(station => {

            const card = createElement(
                "article",
                "fuel-result-card"
            );

            const name = String(station.name || "Unnamed Station");

            const imagePath =
                stationImages[name.toLowerCase()] || "";

            // STATION IMAGE

            if (imagePath) {

                const image = document.createElement("img");

                image.src = imagePath;

                image.alt = name + " Gas Station";

                image.className = "fuel-result-image";

                card.appendChild(image);

            }


            const content = createElement(
                "div",
                "fuel-result-content"
            );


            // NAME

            content.appendChild(
                createElement(
                    "h3",
                    "fuel-result-name",
                    name
                )
            );


            // LOCATION

            content.appendChild(
                createElement(
                    "p",
                    "fuel-location",
                    "📍 " + (station.location || "Location not recorded")
                )
            );


            // STATION STATUS

            const statusClass = ["open", "closed"].includes(station.status)
                ? station.status
                : "unknown";

            content.appendChild(
                createElement(
                    "span",
                    "fuel-status " + statusClass,
                    stationStatusText(station.status)
                )
            );


            // PRICE BOX

            const priceBox = createElement(
                "div",
                "fuel-price-box"
            );

            priceBox.appendChild(
                createElement(
                    "p",
                    "fuel-price-label",
                    fuelName(fuel)
                )
            );

            const price = getPrice(station, fuel);

            const priceText = price === null
                ? "Price Not Set"
                : "₱" + price.toFixed(2) + " / liter";

            priceBox.appendChild(
                createElement(
                    "div",
                    "fuel-price",
                    priceText
                )
            );

            priceBox.appendChild(
                createElement(
                    "p",
                    "fuel-price-label",
                    "Local demo record, not a verified pump price"
                )
            );

            content.appendChild(priceBox);


            // PRICE LAST UPDATED

            if (station.priceUpdatedAt) {

                const updated = new Date(station.priceUpdatedAt);

                if (!Number.isNaN(updated.getTime())) {

                    content.appendChild(
                        createElement(
                            "p",
                            "fuel-location",
                            "💰 Price recorded: " +
                            updated.toLocaleString()
                        )
                    );

                }
            }


            // FUEL AVAILABILITY

            const fuelBox = createElement(
                "div",
                "fuel-types"
            );

            fuelBox.appendChild(
                createElement(
                    "h4",
                    "",
                    "Fuel Availability"
                )
            );

            const fuelList = createElement(
                "div",
                "fuel-type-list"
            );

            ["regular", "premium", "diesel"].forEach(type => {

                const availability =
                    station.fuelAvailability?.[type] || "unknown";

                let tagClass = "fuel-tag";

                if (availability === "unavailable") {
                    tagClass += " unavailable";
                }

                if (availability === "unknown") {
                    tagClass += " fuel-unknown";
                }

                const tag = createElement(
                    "span",
                    tagClass,
                    fuelName(type) + ": " +
                    fuelStatusText(availability)
                );

                fuelList.appendChild(tag);

            });

            fuelBox.appendChild(fuelList);

            content.appendChild(fuelBox);


            // CLOSURE INFORMATION

            if (station.status === "closed") {

                const closure = createElement(
                    "div",
                    "closure-info"
                );

                closure.appendChild(
                    createElement(
                        "h4",
                        "",
                        "⚠️ Temporarily Closed (Demo)"
                    )
                );

                closure.appendChild(
                    createElement(
                        "p",
                        "",
                        "Reason: " +
                        (station.closureReason || "Not recorded")
                    )
                );

                closure.appendChild(
                    createElement(
                        "p",
                        "",
                        "Expected Reopening: " +
                        (station.reopeningDate || "To be confirmed")
                    )
                );

                if (station.closureAdvisory) {

                    closure.appendChild(
                        createElement(
                            "p",
                            "",
                            "📢 " + station.closureAdvisory
                        )
                    );

                }

                content.appendChild(closure);

            }


            // GOOGLE MAPS BUTTON

            const mapQuery = encodeURIComponent(
                name + " Gas Station " +
                (station.location || "Mati City Davao Oriental")
            );

            const mapButton = createElement(
                "a",
                "fuel-direction-btn",
                "📍 Find on Google Maps ↗"
            );

            mapButton.href =
                "https://www.google.com/maps/search/?api=1&query=" +
                mapQuery;

            mapButton.target = "_blank";
            mapButton.rel = "noopener noreferrer";

            content.appendChild(mapButton);


            card.appendChild(content);

            container.appendChild(card);

        });

    }


    // =====================================
    // FILTER EVENTS
    // =====================================

    searchInput.addEventListener("input", displayStations);

    fuelSelect.addEventListener("change", displayStations);

    statusSelect.addEventListener("change", displayStations);

    sortSelect.addEventListener("change", displayStations);


    // REFRESH IF ANOTHER TAB UPDATES DATA

    window.addEventListener("storage", function (event) {

        if (event.key === STORAGE_KEY) {
            displayStations();
        }

    });


    // INITIAL DISPLAY

    displayStations();

});