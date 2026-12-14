// Export the displayed results using the same values shown on the page.
const downloadButton = document.getElementById('download-comparison');
const downloadStatus = document.getElementById('download-status');

downloadButton.addEventListener('click', () => {
    try {
        const pdf = new window.jspdf.jsPDF();
        const table = document.getElementById('comparison-table');
        const readRow = row => Array.from(row.cells, cell => cell.textContent.trim());

        pdf.setFontSize(16);
        pdf.text('Job Offer Comparison', 14, 18);
        window.jspdfAutoTable.autoTable(pdf, {
            startY: 24,
            head: [readRow(table.tHead.rows[0])],
            body: Array.from(table.tBodies[0].rows, readRow),
            rowPageBreak: 'avoid'
        });

        const notes = [
            document.getElementById('salary-difference').textContent,
            document.getElementById('compensation-difference').textContent,
            document.getElementById('pto-difference').textContent,
            document.getElementById('financial-disclosure').textContent.trim().replace(/\s+/g, ' ')
        ];

        pdf.setFontSize(10);
        let y = pdf.lastAutoTable.finalY + 8;
        for (const note of notes) {
            for (const line of pdf.splitTextToSize(note, 182)) {
                if (y > pdf.internal.pageSize.getHeight() - 14) {
                    pdf.addPage();
                    y = 14;
                }
                pdf.text(line, 14, y);
                y += 5;
            }
            y += 2;
        }

        pdf.save('job-offer-comparison.pdf');
        downloadStatus.textContent = '';
    } catch {
        downloadStatus.textContent = 'Could not download the PDF. Refresh the page and try again.';
    }
});
