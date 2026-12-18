// ======================================
// MATI FUEL FINDER
// STATION CLOSURE MANAGEMENT
// LOCAL DEMONSTRATION ONLY
// ======================================

document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("closureForm");
    const stationSelect = document.getElementById("closureStation");
    const statusSelect = document.getElementById("closureStatus");
    const reasonSelect = document.getElementById("closureReason");
    const customReason = document.getElementById("customClosureReason");
    const customGroup = document.getElementById("customReasonGroup");
    const reopeningInput = document.getElementById("reopeningDate");
    const advisoryInput = document.getElementById("closureAdvisory");
    const details = document.getElementById("closureDetails");
    const table = document.getElementById("closureTable");
    const message = document.getElementById("closureMessage");
    const clearButton = document.getElementById("clearClosureBtn");

    if (
        !form || !stationSelect || !statusSelect ||
        !reasonSelect || !customReason || !customGroup ||
        !reopeningInput || !advisoryInput || !details ||
        !table || !message || !clearButton
    ) {
        console.error("Closure management elements are missing.");
        return;
    }


    // USE EXISTING STATION RECORDS

    function getStations() {
        return adminStations;
    }


    // SHOW OR HIDE CLOSURE FIELDS

    function toggleClosureFields() {

        const isClosed = statusSelect.value === "closed";

        details.hidden = !isClosed;

        reasonSelect.required = isClosed;

        const needsCustomReason =
            isClosed && reasonSelect.value === "Other";

        customGroup.hidden = !needsCustomReason;

        customReason.required = needsCustomReason;
    }


    // LOAD STATION OPTIONS

    function loadStationOptions() {

        const previousId = stationSelect.value;

        stationSelect.replaceChildren();

        const placeholder = document.createElement("option");

        placeholder.value = "";
        placeholder.textContent = "-- Select Station --";

        stationSelect.appendChild(placeholder);

        getStations().forEach(station => {

            const option = document.createElement("option");

            option.value = String(station.id);
            option.textContent = station.name;

            stationSelect.appendChild(option);
        });

        if ([...stationSelect.options].some(
            option => option.value === previousId
        )) {
            stationSelect.value = previousId;
        }
    }


    // LOAD EXISTING RECORD

    function loadSelectedClosure() {

        const station = getStations().find(
            item => String(item.id) === stationSelect.value
        );

        statusSelect.value = "unknown";
        reasonSelect.value = "";
        customReason.value = "";
        reopeningInput.value = "";
        advisoryInput.value = "";

        if (station) {

            statusSelect.value = ["open", "closed", "unknown"]
                .includes(station.status)
                ? station.status
                : "unknown";

            const reason = station.closureReason || "";

            const knownReasons = [...reasonSelect.options]
                .map(option => option.value);

            if (knownReasons.includes(reason)) {
                reasonSelect.value = reason;
            } else if (reason) {
                reasonSelect.value = "Other";
                customReason.value = reason;
            }

            reopeningInput.value = station.reopeningDate || "";
            advisoryInput.value = station.closureAdvisory || "";
        }

        toggleClosureFields();
    }


    // SIMPLE TABLE CELL

    function addCell(row, value) {

        const cell = document.createElement("td");

        cell.textContent = value;

        row.appendChild(cell);

        return cell;
    }


    // DISPLAY CLOSURE RECORDS

    function displayClosures() {

        table.replaceChildren();

        getStations().forEach(station => {

            const row = document.createElement("tr");

            addCell(row, station.name);

            const statusCell = document.createElement("td");
            const badge = document.createElement("span");

            const statusLabels = {
                open: "Open (Demo)",
                closed: "Closed (Demo)",
                unknown: "Not Verified"
            };

            const status = ["open", "closed", "unknown"]
                .includes(station.status)
                ? station.status
                : "unknown";

            badge.className = "table-status " + status;
            badge.textContent = statusLabels[status];

            statusCell.appendChild(badge);
            row.appendChild(statusCell);

            addCell(
                row,
                status === "closed"
                    ? (station.closureReason || "Not recorded")
                    : "—"
            );

            addCell(
                row,
                status === "closed"
                    ? (station.reopeningDate || "To be confirmed")
                    : "—"
            );

            addCell(
                row,
                station.closureUpdatedAt
                    ? new Date(station.closureUpdatedAt)
                        .toLocaleString()
                    : "Not Updated"
            );


            // EDIT BUTTON

            const actionCell = document.createElement("td");
            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.className = "closure-edit-btn";
            editButton.textContent = "✏️ Edit";

            editButton.addEventListener("click", function () {

                stationSelect.value = String(station.id);

                loadSelectedClosure();

                form.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            });

            actionCell.appendChild(editButton);
            row.appendChild(actionCell);
            table.appendChild(row);
        });
    }


    // SAVE CLOSURE INFORMATION

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const station = getStations().find(
            item => String(item.id) === stationSelect.value
        );

        if (!station) {
            message.textContent = "Please select a station.";
            return;
        }

        const status = statusSelect.value;

        if (!["open", "closed", "unknown"].includes(status)) {
            message.textContent = "Invalid station status.";
            return;
        }

        let reason = "";

        if (status === "closed") {

            reason = reasonSelect.value === "Other"
                ? customReason.value.trim()
                : reasonSelect.value;

            if (!reason) {
                message.textContent =
                    "Please enter a closure reason.";
                return;
            }
        }

        // BACK UP PREVIOUS RECORD

        const previous = {
            status: station.status,
            closureReason: station.closureReason,
            reopeningDate: station.reopeningDate,
            closureAdvisory: station.closureAdvisory,
            closureUpdatedAt: station.closureUpdatedAt
        };


        station.status = status;

        station.closureReason =
            status === "closed" ? reason : "";

        station.reopeningDate =
            status === "closed" ? reopeningInput.value : "";

        station.closureAdvisory =
            status === "closed" ? advisoryInput.value.trim() : "";

        station.closureUpdatedAt = new Date().toISOString();


        // SAVE THROUGH EXISTING ADMIN CODE

        if (!saveStations()) {

            Object.assign(station, previous);

            message.textContent =
                "Unable to save closure information.";

            return;
        }


        // UPDATE DASHBOARD AND TABLES

        displayAdminStations();
        displayClosures();

        message.textContent =
            "Station operating status saved successfully (Demo)!";
    });


    // CHANGE EVENTS

    stationSelect.addEventListener(
        "change",
        loadSelectedClosure
    );

    statusSelect.addEventListener(
        "change",
        toggleClosureFields
    );

    reasonSelect.addEventListener(
        "change",
        toggleClosureFields
    );


    // CLEAR BUTTON

    clearButton.addEventListener("click", function () {

        form.reset();
        message.textContent = "";
        toggleClosureFields();
    });


    // UPDATE WHEN STATIONS CHANGE

    window.addEventListener("stationsUpdated", function () {

        loadStationOptions();
        displayClosures();
    });


    // INITIAL LOAD

    loadStationOptions();
    toggleClosureFields();
    displayClosures();

});