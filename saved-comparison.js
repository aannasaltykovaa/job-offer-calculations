// save the current form values, including the selected states and custom rates
const offerForm = document.getElementById('offer-form');
const savedComparisonStatus = document.getElementById('saved-comparison-status');
const savedComparisonKey = 'job-offer-tool.saved-comparison.v1';
const offerFields = offerForm.querySelectorAll('input[id^="job1-"], input[id^="job2-"], select[id^="job1-"], select[id^="job2-"]');

document.getElementById('save-comparison').addEventListener('click', () => {
    if (!offerForm.reportValidity()) {
        savedComparisonStatus.textContent = 'Check the highlighted fields before saving.';
        return;
    }

    const values = {};
    for (const field of offerFields) {
        values[field.id] = field.value;
    }

    try {
        localStorage.setItem(savedComparisonKey, JSON.stringify(values));
        savedComparisonStatus.textContent = 'Comparison saved.';
    } catch {
        savedComparisonStatus.textContent = 'Could not save the comparison in this browser.';
    }
});

document.getElementById('load-comparison').addEventListener('click', () => {
    try {
        const saved = localStorage.getItem(savedComparisonKey);
        if (saved === null) {
            savedComparisonStatus.textContent = 'There is no saved comparison.';
            return;
        }

        const values = JSON.parse(saved);
        if (!values || !Array.from(offerFields).every(field => typeof values[field.id] === 'string')) {
            savedComparisonStatus.textContent = 'The saved comparison could not be read.';
            return;
        }

        for (const field of offerFields) {
            field.value = values[field.id];
        }

        // hide the old results until the user generates a new comparison
        document.getElementById('comparison-section').classList.add('hidden');
        savedComparisonStatus.textContent = 'Comparison loaded. Click Generate Comparison to see the results.';
    } catch {
        savedComparisonStatus.textContent = 'Could not load the saved comparison.';
    }
});

document.getElementById('delete-comparison').addEventListener('click', () => {
    try {
        if (localStorage.getItem(savedComparisonKey) === null) {
            savedComparisonStatus.textContent = 'There is no saved comparison.';
            return;
        }

        localStorage.removeItem(savedComparisonKey);
        savedComparisonStatus.textContent = 'Saved comparison deleted.';
    } catch {
        savedComparisonStatus.textContent = 'Could not delete the saved comparison.';
    }
});
