
/*
 * Input validation for the Job Offer Evaluation Tool.
 * Checks both job offers before generating a comparison.
 */

// Validate a numeric input field.
function validateNumber(id, label, min, max, optional, wholeNumber) {
    const input = document.getElementById(id);
    const rawValue = input.value.trim();

    // Reject invalid numeric input entered in the browser.
    if (input.validity.badInput) {
        return label + " must be a valid number.";
    }

    // Allow optional fields, such as bonus and stock, to be empty.
    if (rawValue === "") {
        if (optional) {
            return "";
        }

        return label + " is required.";
    }

    const number = Number(rawValue);

    // Make sure the input is a finite number.
    if (!Number.isFinite(number)) {
        return label + " must be a valid number.";
    }

    // Check the minimum and maximum values.
    if (number < min || number > max) {
        if (max === Infinity) {
            return label + " cannot be less than " + min + ".";
        }

        return label + " must be between " + min + " and " + max + ".";
    }

    // Some fields, such as PTO, must be whole numbers.
    if (wholeNumber && !Number.isInteger(number)) {
        return label + " must be a whole number.";
    }

    // Preserve the decimal precision rules in the HTML.
    if (input.validity.stepMismatch) {
        return label + " has an invalid number of decimal places.";
    }

    return "";
}


// Validate all input fields for one job offer.
function validateJob(jobNumber) {
    const errors = [];
    const prefix = "job" + jobNumber + "-";

    const title = document.getElementById(prefix + "title").value.trim();
    const company = document.getElementById(prefix + "company").value.trim();

    // Required text fields cannot contain only spaces.
    if (title === "") {
        errors.push("Job title is required.");
    }

    if (company === "") {
        errors.push("Company name is required.");
    }

    // Validate financial and PTO fields.
    const salaryError = validateNumber(
        prefix + "salary", "Base salary", 0, Infinity, false, false
    );

    const bonusError = validateNumber(
        prefix + "bonus", "Annual bonus", 0, Infinity, true, false
    );

    const stockError = validateNumber(
        prefix + "stock", "Annual stock value", 0, Infinity, true, false
    );

    const ptoError = validateNumber(
        prefix + "pto", "PTO days", 0, 260, false, true
    );

    const taxError = validateNumber(
        prefix + "state-rate", "State tax rate", 0, 40, false, false
    );

    // Add any validation errors to the list.
    if (salaryError !== "") {
        errors.push(salaryError);
    }

    if (bonusError !== "") {
        errors.push(bonusError);
    }

    if (stockError !== "") {
        errors.push(stockError);
    }

    if (ptoError !== "") {
        errors.push(ptoError);
    }

    if (taxError !== "") {
        errors.push(taxError);
    }

    // Check that a valid work setup was selected.
    const worktype = document.getElementById(prefix + "worktype").value;

    if (worktype !== "Remote" &&
        worktype !== "Hybrid" &&
        worktype !== "On-site") {
        errors.push("Please select a valid work setup.");
    }

    // Make sure total compensation does not exceed
    // the numeric range supported by JavaScript.
    if (salaryError === "" &&
        bonusError === "" &&
        stockError === "") {

        const salary = Number(
            document.getElementById(prefix + "salary").value
        );

        const bonus = Number(
            document.getElementById(prefix + "bonus").value
        );

        const stock = Number(
            document.getElementById(prefix + "stock").value
        );

        if (!Number.isFinite(salary + bonus + stock)) {
            errors.push("Total compensation is too large.");
        }
    }

    return errors;
}


// Validate both jobs and display any error messages.
function validateOffers() {
    const job1Errors = validateJob(1);
    const job2Errors = validateJob(2);

    const errorBox = document.getElementById("validation-errors");
    const errorList = document.getElementById("validation-error-list");

    // Remove any previous error messages.
    errorList.textContent = "";

    // Display errors for Job Offer 1.
    for (let i = 0; i < job1Errors.length; i++) {
        const item = document.createElement("li");
        item.textContent = "Job Offer 1: " + job1Errors[i];
        errorList.appendChild(item);
    }

    // Display errors for Job Offer 2.
    for (let i = 0; i < job2Errors.length; i++) {
        const item = document.createElement("li");
        item.textContent = "Job Offer 2: " + job2Errors[i];
        errorList.appendChild(item);
    }

    // Hide previous results when invalid information is submitted.
    if (job1Errors.length > 0 || job2Errors.length > 0) {
        errorBox.classList.remove("hidden");

        document.getElementById("comparison-section")
            .classList.add("hidden");

        errorBox.scrollIntoView({ behavior: "smooth" });

        return false;
    }

    // Hide the error box when all inputs are valid.
    errorBox.classList.add("hidden");

    return true;
}
