
/*
 * Priority customization for the Job Offer Evaluation Tool.
 * Calculates personalized scores using compensation, PTO,
 * and the user's preferred work setup.
 */

// Store the job offers from the most recent valid comparison.
let comparisonJob1 = null;
let comparisonJob2 = null;


// Convert a numeric value into a score between 0 and 1.
function normalizeValue(value, highestValue) {

    // If both offers have zero for a metric,
    // give both offers the same normalized score.
    if (highestValue === 0) {
        return 1;
    }

    return value / highestValue;
}


// Calculate the weighted score for one job offer.
function calculatePriorityScore(
    job, highestCompensation, highestPto, weights, preferredWork
) {
    const totalCompensation = calculateTotalCompensation(
        job.salary, job.bonus, job.stock
    );

    // Calculate the normalized compensation and PTO scores.
    const compensationScore = normalizeValue(
        totalCompensation, highestCompensation
    );

    const ptoScore = normalizeValue(job.pto, highestPto);

    // A matching work setup receives a score of 1.
    // A non-matching work setup receives a score of 0.
    let workScore = 0;

    if (job.worktype === preferredWork) {
        workScore = 1;
    }

    const totalWeight = weights.compensation
        + weights.pto
        + weights.work;

    // Avoid dividing by zero.
    if (totalWeight === 0) {
        return null;
    }

    // Calculate the weighted average.
    const score = (
        compensationScore * weights.compensation
        + ptoScore * weights.pto
        + workScore * weights.work
    ) / totalWeight;

    // Convert the result into a score out of 100.
    return score * 100;
}


// Update the displayed priority scores.
function updatePriorityScores() {

    // Read the user's selected priority weights.
    const weights = {
        compensation: Number(
            document.getElementById("compensation-weight").value
        ),

        pto: Number(
            document.getElementById("pto-weight").value
        ),

        work: Number(
            document.getElementById("work-weight").value
        )
    };

    const preferredWork = document.getElementById(
        "preferred-work"
    ).value;

    // Update the numbers shown beside the sliders.
    document.getElementById("compensation-weight-value")
        .textContent = weights.compensation;

    document.getElementById("pto-weight-value")
        .textContent = weights.pto;

    document.getElementById("work-weight-value")
        .textContent = weights.work;

    // Do not calculate until a valid comparison exists.
    if (comparisonJob1 === null || comparisonJob2 === null) {
        return;
    }

    const resultMessage = document.getElementById("priority-result");

    // At least one priority must have a positive weight.
    if (weights.compensation + weights.pto + weights.work === 0) {

        document.getElementById("job1-priority-score")
            .textContent = "N/A";

        document.getElementById("job2-priority-score")
            .textContent = "N/A";

        resultMessage.textContent =
            "Please set at least one priority above zero.";

        return;
    }

    // Calculate total compensation for both job offers.
    const compensation1 = calculateTotalCompensation(
        comparisonJob1.salary,
        comparisonJob1.bonus,
        comparisonJob1.stock
    );

    const compensation2 = calculateTotalCompensation(
        comparisonJob2.salary,
        comparisonJob2.bonus,
        comparisonJob2.stock
    );

    // Find the highest values to normalize both offers.
    const highestCompensation = Math.max(
        compensation1, compensation2
    );

    const highestPto = Math.max(
        comparisonJob1.pto, comparisonJob2.pto
    );

    // Calculate a personalized score for each job.
    const score1 = calculatePriorityScore(
        comparisonJob1,
        highestCompensation,
        highestPto,
        weights,
        preferredWork
    );

    const score2 = calculatePriorityScore(
        comparisonJob2,
        highestCompensation,
        highestPto,
        weights,
        preferredWork
    );

    // Round both scores to one decimal place.
    const displayedScore1 = score1.toFixed(1);
    const displayedScore2 = score2.toFixed(1);

    // Display the job scores.
    document.getElementById("job1-priority-score")
        .textContent = displayedScore1 + " / 100";

    document.getElementById("job2-priority-score")
        .textContent = displayedScore2 + " / 100";

    // Compare the displayed scores.
    // This also handles scores that round to the same value.
    if (displayedScore1 === displayedScore2) {

        resultMessage.textContent =
            "Both job offers have equal priority scores.";

    } else if (score1 > score2) {

        resultMessage.textContent =
            "Job Offer 1 better matches your selected priorities.";

    } else {

        resultMessage.textContent =
            "Job Offer 2 better matches your selected priorities.";
    }
}


// Save the most recent valid comparison and calculate scores.
function initializePriorityComparison(job1, job2) {

    comparisonJob1 = job1;
    comparisonJob2 = job2;

    updatePriorityScores();
}


// Restore the default priority settings.
function resetPriorities() {

    document.getElementById("compensation-weight").value = 5;

    document.getElementById("pto-weight").value = 3;

    document.getElementById("work-weight").value = 4;

    document.getElementById("preferred-work").value = "Remote";

    updatePriorityScores();
}
