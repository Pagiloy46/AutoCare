
const API_URL = "http://127.0.0.1:8000";

const carsTableBody = document.getElementById("carsTableBody");
const totalCars = document.getElementById("totalCars");
const activeCars = document.getElementById("activeCars");
const maintenanceCount = document.getElementById("maintenanceCount");
const searchInput = document.getElementById("searchInput");
const addCarBtn = document.getElementById("addCarBtn");

let cars = [];
let editingCarId = null;

// ========================================
// MODAL STYLES
// ========================================

const modalStyles = document.createElement("style");

modalStyles.textContent = `
    .ac-modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.60);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        z-index: 9999;
        opacity: 0;
        visibility: hidden;
        transition: 0.2s ease;
    }

    .ac-modal-overlay.active {
        opacity: 1;
        visibility: visible;
    }

    .ac-modal {
        background: #fff;
        width: 100%;
        max-width: 560px;
        max-height: 90vh;
        overflow-y: auto;
        border-radius: 16px;
        padding: 30px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.2);
        transform: translateY(15px);
        transition: 0.2s ease;
    }

    .ac-modal-overlay.active .ac-modal {
        transform: translateY(0);
    }

    .ac-modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 25px;
    }

    .ac-modal-header h2 {
        font-size: 23px;
        color: #1e293b;
    }

    .ac-modal-close {
        border: none;
        background: #f1f5f9;
        color: #64748b;
        width: 34px;
        height: 34px;
        border-radius: 8px;
        font-size: 22px;
        cursor: pointer;
    }

    .ac-form-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 18px;
    }

    .ac-form-group {
        display: flex;
        flex-direction: column;
        gap: 7px;
    }

    .ac-form-group.full {
        grid-column: 1 / -1;
    }

    .ac-form-group label {
        font-size: 13px;
        font-weight: 600;
        color: #475569;
    }

    .ac-form-group input,
    .ac-form-group select {
        width: 100%;
        padding: 12px 13px;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        font-size: 14px;
        color: #1e293b;
        background: #fff;
        outline: none;
        transition: 0.2s;
    }

    .ac-form-group input:focus,
    .ac-form-group select:focus {
        border-color: #2563eb;
        box-shadow: 0 0 0 3px rgba(37,99,235,0.1);
    }

    .ac-modal-error {
        display: none;
        margin-top: 18px;
        padding: 12px;
        background: #fef2f2;
        color: #dc2626;
        border-radius: 8px;
        font-size: 13px;
    }

    .ac-modal-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 25px;
    }

    .ac-btn {
        border: none;
        padding: 11px 20px;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: 0.2s;
    }

    .ac-btn-cancel {
        background: #f1f5f9;
        color: #475569;
    }

    .ac-btn-cancel:hover {
        background: #e2e8f0;
    }

    .ac-btn-primary {
        background: #2563eb;
        color: white;
    }

    .ac-btn-primary:hover {
        background: #1d4ed8;
    }

    .ac-btn-danger {
        background: #dc2626;
        color: white;
    }

    .ac-btn-danger:hover {
        background: #b91c1c;
    }

    .ac-confirm-text {
        color: #64748b;
        line-height: 1.6;
        font-size: 14px;
    }

    .ac-btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }

    @media (max-width: 550px) {
        .ac-modal {
            padding: 22px;
        }

        .ac-form-grid {
            grid-template-columns: 1fr;
        }

        .ac-form-group.full {
            grid-column: auto;
        }
    }
`;

document.head.appendChild(modalStyles);

// ========================================
// CREATE MODAL
// ========================================

const modalOverlay = document.createElement("div");

modalOverlay.className = "ac-modal-overlay";

modalOverlay.innerHTML = `
    <div class="ac-modal">
        <div class="ac-modal-header">
            <h2 id="acModalTitle">Add Vehicle</h2>
            <button type="button" class="ac-modal-close" id="acModalClose">
                &times;
            </button>
        </div>

        <div id="acModalContent"></div>
    </div>
`;

document.body.appendChild(modalOverlay);

const modalContent = document.getElementById("acModalContent");

function openModal() {
    modalOverlay.classList.add("active");
    document.body.style.overflow = "hidden";
}

function closeModal() {
    modalOverlay.classList.remove("active");
    document.body.style.overflow = "";
    editingCarId = null;
}

document.getElementById("acModalClose").addEventListener("click", closeModal);

modalOverlay.addEventListener("click", event => {
    if (event.target === modalOverlay) {
        closeModal();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && modalOverlay.classList.contains("active")) {
        closeModal();
    }
});

// ========================================
// API HELPERS
// ========================================

async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);

    if (!response.ok) {
        let message = `Request failed (${response.status})`;

        try {
            const error = await response.json();

            if (typeof error.detail === "string") {
                message = error.detail;
            } else if (error.detail) {
                message = JSON.stringify(error.detail);
            }
        } catch {
            // Keep the default error message.
        }

        throw new Error(message);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

// ========================================
// LOAD VEHICLES
// ========================================

async function loadCars() {
    try {
        carsTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    Loading vehicles...
                </td>
            </tr>
        `;

        cars = await apiRequest(`${API_URL}/cars/`);

        updateStatistics();
        applySearch();

    } catch (error) {
        console.error("Error loading vehicles:", error);

        carsTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    Unable to load vehicles. Check API connection.
                </td>
            </tr>
        `;
    }
}

// ========================================
// DASHBOARD STATISTICS
// ========================================

function updateStatistics() {
    totalCars.textContent = cars.length;
    activeCars.textContent = cars.length;
    maintenanceCount.textContent = "0";
}

// ========================================
// HTML ESCAPE
// ========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// ========================================
// RENDER VEHICLES
// ========================================

function renderCars(carsToRender) {
    if (carsToRender.length === 0) {
        carsTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    No vehicles found.
                </td>
            </tr>
        `;
        return;
    }

    carsTableBody.innerHTML = carsToRender.map(car => `
        <tr>
            <td>
                <strong>
                    ${escapeHTML(car.make)} ${escapeHTML(car.model)}
                </strong>
            </td>

            <td>${escapeHTML(car.year)}</td>

            <td>
                ${Number(car.current_mileage).toLocaleString()} km
            </td>

            <td>${escapeHTML(car.fuel_type)}</td>

            <td>
                <button class="edit-btn" data-id="${car.id}">
                    Edit
                </button>

                <button class="delete-btn" data-id="${car.id}">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

// ========================================
// SEARCH
// ========================================

function applySearch() {
    const query = searchInput.value.toLowerCase().trim();

    const filteredCars = cars.filter(car =>
        String(car.make).toLowerCase().includes(query) ||
        String(car.model).toLowerCase().includes(query)
    );

    renderCars(filteredCars);
}

searchInput.addEventListener("input", applySearch);

// ========================================
// ADD / EDIT VEHICLE FORM
// ========================================

function showCarForm(car = null) {
    editingCarId = car ? car.id : null;

    document.getElementById("acModalTitle").textContent =
        car ? "Edit Vehicle" : "Add New Vehicle";

    const fuelTypes = [
        "Petrol",
        "Diesel",
        "LPG",
        "Hybrid",
        "Electric"
    ];

    if (car?.fuel_type && !fuelTypes.includes(car.fuel_type)) {
        fuelTypes.push(car.fuel_type);
    }

    modalContent.innerHTML = `
        <form id="carForm">

            <div class="ac-form-grid">

                <div class="ac-form-group">
                    <label for="carMake">Make *</label>
                    <input
                        type="text"
                        id="carMake"
                        maxlength="100"
                        required
                        value="${escapeHTML(car?.make || "")}"
                        placeholder="e.g. BMW"
                    >
                </div>

                <div class="ac-form-group">
                    <label for="carModel">Model *</label>
                    <input
                        type="text"
                        id="carModel"
                        maxlength="100"
                        required
                        value="${escapeHTML(car?.model || "")}"
                        placeholder="e.g. 316i Touring"
                    >
                </div>

                <div class="ac-form-group">
                    <label for="carYear">Production Year *</label>
                    <input
                        type="number"
                        id="carYear"
                        min="1886"
                        max="2100"
                        required
                        value="${car?.year ?? ""}"
                    >
                </div>

                <div class="ac-form-group">
                    <label for="carMileage">Current Mileage (km) *</label>
                    <input
                        type="number"
                        id="carMileage"
                        min="0"
                        step="1"
                        required
                        value="${car?.current_mileage ?? 0}"
                    >
                </div>

                <div class="ac-form-group">
                    <label for="carVin">VIN</label>
                    <input
                        type="text"
                        id="carVin"
                        maxlength="17"
                        value="${escapeHTML(car?.vin || "")}"
                        placeholder="17-character VIN"
                    >
                </div>

                <div class="ac-form-group">
                    <label for="carPlate">License Plate</label>
                    <input
                        type="text"
                        id="carPlate"
                        maxlength="20"
                        value="${escapeHTML(car?.license_plate || "")}"
                        placeholder="e.g. WX 12345"
                    >
                </div>

                <div class="ac-form-group full">
                    <label for="carFuel">Fuel Type *</label>

                    <select id="carFuel" required>
                        ${fuelTypes.map(fuel => `
                            <option
                                value="${escapeHTML(fuel)}"
                                ${car?.fuel_type === fuel ? "selected" : ""}
                            >
                                ${escapeHTML(fuel)}
                            </option>
                        `).join("")}
                    </select>
                </div>

            </div>

            <div class="ac-modal-error" id="acModalError"></div>

            <div class="ac-modal-actions">

                <button
                    type="button"
                    class="ac-btn ac-btn-cancel"
                    id="acCancelBtn"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    class="ac-btn ac-btn-primary"
                    id="acSaveBtn"
                >
                    ${car ? "Save Changes" : "Save Vehicle"}
                </button>

            </div>

        </form>
    `;

    document.getElementById("acCancelBtn").addEventListener("click", closeModal);

    document.getElementById("carForm").addEventListener("submit", saveCar);

    openModal();

    document.getElementById("carMake").focus();
}

// ========================================
// SAVE VEHICLE
// ========================================

async function saveCar(event) {
    event.preventDefault();

    const make = document.getElementById("carMake").value.trim();
    const model = document.getElementById("carModel").value.trim();
    const year = Number(document.getElementById("carYear").value);
    const mileage = Number(document.getElementById("carMileage").value);
    const vin = document.getElementById("carVin").value.trim().toUpperCase();
    const licensePlate = document.getElementById("carPlate").value.trim();
    const fuelType = document.getElementById("carFuel").value;

    const errorElement = document.getElementById("acModalError");
    const saveButton = document.getElementById("acSaveBtn");

    function showError(message) {
        errorElement.textContent = message;
        errorElement.style.display = "block";
    }

    errorElement.style.display = "none";

    if (!make || !model || !fuelType) {
        showError("Please fill in all required fields.");
        return;
    }

    if (!Number.isInteger(year) || year < 1886 || year > 2100) {
        showError("Please enter a valid production year.");
        return;
    }

    if (!Number.isInteger(mileage) || mileage < 0) {
        showError("Mileage must be a non-negative integer.");
        return;
    }

    if (vin && vin.length !== 17) {
        showError("VIN must contain exactly 17 characters.");
        return;
    }

    if (vin && /[^A-HJ-NPR-Z0-9]/.test(vin)) {
        showError("VIN contains invalid characters.");
        return;
    }

    const carData = {
        make,
        model,
        year,
        vin: vin || null,
        license_plate: licensePlate || null,
        current_mileage: mileage,
        fuel_type: fuelType
    };

    const isEditing = editingCarId !== null;

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
        const url = isEditing
            ? `${API_URL}/cars/${editingCarId}`
            : `${API_URL}/cars/`;

        await apiRequest(url, {
            method: isEditing ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(carData)
        });

        closeModal();

        await loadCars();

    } catch (error) {
        console.error("Error saving vehicle:", error);
        showError(error.message);

        saveButton.disabled = false;
        saveButton.textContent = isEditing ? "Save Changes" : "Save Vehicle";
    }
}

// ========================================
// ADD BUTTON
// ========================================

addCarBtn.addEventListener("click", () => {
    showCarForm();
});

// ========================================
// EDIT / DELETE BUTTONS
// ========================================

carsTableBody.addEventListener("click", async event => {

    const editButton = event.target.closest(".edit-btn");
    const deleteButton = event.target.closest(".delete-btn");

    // EDIT

    if (editButton) {
        const carId = Number(editButton.dataset.id);

        const car = cars.find(item => item.id === carId);

        if (!car) return;

        showCarForm(car);
    }

    // DELETE

    if (deleteButton) {
        const carId = Number(deleteButton.dataset.id);

        const car = cars.find(item => item.id === carId);

        if (!car) return;

        showDeleteConfirmation(car);
    }
});

// ========================================
// DELETE CONFIRMATION
// ========================================

function showDeleteConfirmation(car) {
    document.getElementById("acModalTitle").textContent =
        "Delete Vehicle";

    modalContent.innerHTML = `
        <p class="ac-confirm-text">
            Are you sure you want to delete
            <strong>
                ${escapeHTML(car.make)} ${escapeHTML(car.model)}
            </strong>?

            <br><br>
            This action cannot be undone.
        </p>

        <div class="ac-modal-error" id="acModalError"></div>

        <div class="ac-modal-actions">

            <button
                type="button"
                class="ac-btn ac-btn-cancel"
                id="acDeleteCancel"
            >
                Cancel
            </button>

            <button
                type="button"
                class="ac-btn ac-btn-danger"
                id="acDeleteConfirm"
            >
                Delete Vehicle
            </button>

        </div>
    `;

    document.getElementById("acDeleteCancel").addEventListener("click", closeModal);

    document.getElementById("acDeleteConfirm").addEventListener("click", async () => {
        const button = document.getElementById("acDeleteConfirm");
        const errorElement = document.getElementById("acModalError");

        button.disabled = true;
        button.textContent = "Deleting...";

        try {
            await apiRequest(`${API_URL}/cars/${car.id}`, {
                method: "DELETE"
            });

            closeModal();
            await loadCars();

        } catch (error) {
            console.error("Error deleting vehicle:", error);

            errorElement.textContent = error.message;
            errorElement.style.display = "block";

            button.disabled = false;
            button.textContent = "Delete Vehicle";
        }
    });

    openModal();
}

// ========================================
// INITIALIZE APPLICATION
// ========================================

document.addEventListener("DOMContentLoaded", loadCars);
