// ======================================
// MATI FUEL FINDER
// FUEL PRICE MANAGEMENT
// DEMONSTRATION DATA ONLY
// ======================================

document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "matiFuelDemoStations";

    const priceStation = document.getElementById("priceStation");
    const priceForm = document.getElementById("fuelPriceForm");
    const priceTable = document.getElementById("fuelPriceTable");
    const priceMessage = document.getElementById("priceMessage");

    const regularInput = document.getElementById("regularPrice");
    const premiumInput = document.getElementById("premiumPrice");
    const dieselInput = document.getElementById("dieselPrice");

    const clearButton = document.getElementById("clearPriceBtn");

    if (!priceStation || !priceForm || !priceTable) {
        return;
    }


    // GET CURRENT STATION RECORDS

    function getStations() {

        if (typeof adminStations !== "undefined" &&
            Array.isArray(adminStations)) {

            return adminStations;

        }

        try {

            const saved = localStorage.getItem(STORAGE_KEY);

            return saved ? JSON.parse(saved) : [];

        } catch (error) {

            console.error("Unable to load stations:", error);

            return [];

        }
    }


    // SAVE PRICE RECORDS

    function savePriceRecords(stations) {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(stations)
            );

            return true;

        } catch (error) {

            priceMessage.textContent =
                "Unable to save fuel prices.";

            return false;

        }
    }


    // FORMAT A PRICE

    function formatPrice(value) {

        if (
            value === null ||
            value === undefined ||
            !Number.isFinite(Number(value))
        ) {
            return "Not Set";
        }

        return "₱" + Number(value).toFixed(2);
    }


    // DISPLAY STATION OPTIONS

    function loadStationOptions() {

        const stations = getStations();

        const selectedId = priceStation.value;

        priceStation.replaceChildren();

        const placeholder = document.createElement("option");

        placeholder.value = "";
        placeholder.textContent = "-- Select Station --";

        priceStation.appendChild(placeholder);

        stations.forEach(station => {

            const option = document.createElement("option");

            option.value = String(station.id);
            option.textContent = station.name;

            priceStation.appendChild(option);

        });

        if (
            [...priceStation.options].some(
                option => option.value === selectedId
            )
        ) {
            priceStation.value = selectedId;
        }
    }


    // CREATE TABLE CELL

    function addCell(row, text, className = "") {

        const td = document.createElement("td");

        td.textContent = text;

        if (className) {
            td.className = className;
        }

        row.appendChild(td);

        return td;
    }


    // DISPLAY SAVED PRICES

    function displayPrices() {

        const stations = getStations();

        priceTable.replaceChildren();

        stations.forEach(station => {

            const row = document.createElement("tr");

            const prices = station.prices || {};

            addCell(row, station.name);

            addCell(
                row,
                formatPrice(prices.regular),
                "price-value"
            );

            addCell(
                row,
                formatPrice(prices.premium),
                "price-value"
            );

            addCell(
                row,
                formatPrice(prices.diesel),
                "price-value"
            );

            addCell(
                row,
                station.priceUpdatedAt
                    ? new Date(station.priceUpdatedAt).toLocaleString()
                    : "Not Updated"
            );


            // EDIT BUTTON

            const actionCell = document.createElement("td");

            const button = document.createElement("button");

            button.type = "button";
            button.className = "edit-price-btn";
            button.textContent = "✏️ Edit";

            button.addEventListener("click", function () {

                priceStation.value = String(station.id);

                loadSelectedPrices();

                priceForm.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

            });

            actionCell.appendChild(button);
            row.appendChild(actionCell);

            priceTable.appendChild(row);

        });

    }


    // LOAD PRICES FOR SELECTED STATION

    function loadSelectedPrices() {

        const stations = getStations();

        const station = stations.find(
            item => String(item.id) === priceStation.value
        );

        regularInput.value = "";
        premiumInput.value = "";
        dieselInput.value = "";

        if (!station) {
            return;
        }

        const prices = station.prices || {};

        if (prices.regular != null) {
            regularInput.value = prices.regular;
        }

        if (prices.premium != null) {
            premiumInput.value = prices.premium;
        }

        if (prices.diesel != null) {
            dieselInput.value = prices.diesel;
        }

    }


    // VALIDATE PRICE

    function readPrice(input) {

        if (input.value.trim() === "") {
            return null;
        }

        const value = Number(input.value);

        if (
            !Number.isFinite(value) ||
            value <= 0 ||
            value > 1000
        ) {
            throw new Error(
                "Enter valid positive prices up to ₱1,000."
            );
        }

        return Math.round(value * 100) / 100;
    }


    // SAVE PRICES

    priceForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const stationId = priceStation.value;

        if (!stationId) {

            priceMessage.textContent =
                "Please select a gasoline station.";

            return;

        }

        let regular;
        let premium;
        let diesel;

        try {

            regular = readPrice(regularInput);
            premium = readPrice(premiumInput);
            diesel = readPrice(dieselInput);

        } catch (error) {

            priceMessage.textContent = error.message;

            return;

        }

        if (
            regular === null &&
            premium === null &&
            diesel === null
        ) {

            priceMessage.textContent =
                "Enter at least one fuel price.";

            return;

        }


        const stations = getStations();

        const station = stations.find(
            item => String(item.id) === stationId
        );

        if (!station) {

            priceMessage.textContent =
                "Station not found.";

            return;

        }


        // SAVE PRICE VALUES

        station.prices = {
            regular: regular,
            premium: premium,
            diesel: diesel
        };

        station.priceUpdatedAt = new Date().toISOString();


        if (!savePriceRecords(stations)) {
            return;
        }


        priceMessage.textContent =
            "Fuel prices saved successfully (Demo)!";

        displayPrices();

    });


    // STATION SELECTION

    priceStation.addEventListener(
        "change",
        loadSelectedPrices
    );


    // CLEAR BUTTON

    clearButton.addEventListener("click", function () {

        priceForm.reset();

        priceMessage.textContent = "";

    });


    // REFRESH IF STATIONS CHANGE

    window.addEventListener("storage", function (event) {

        if (event.key === STORAGE_KEY) {

            loadStationOptions();
            displayPrices();

        }

    });

window.addEventListener("stationsUpdated", function () {
    loadStationOptions();
    displayPrices();
});
    // INITIAL LOAD

    loadStationOptions();
    displayPrices();

});