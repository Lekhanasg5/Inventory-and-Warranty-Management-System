// OCR functionality for warranty date extraction
let scheduler = null;
let tesseractWorker = null;

// Initialize Tesseract
async function initTesseract() {
    try {
        if (!tesseractWorker) {
            scheduler = Tesseract.createScheduler();
            tesseractWorker = await Tesseract.createWorker({
                logger: m => console.log(m),
                errorHandler: e => console.error('Tesseract Error:', e)
            });
            await tesseractWorker.loadLanguage('eng');
            await tesseractWorker.initialize('eng');
            await scheduler.addWorker(tesseractWorker);
        }
        return tesseractWorker;
    } catch (error) {
        console.error('Tesseract initialization error:', error);
        throw new Error('Failed to initialize text recognition system');
    }
}

// Extract dates from text
async function extractDatesFromText(text) {
    const dateFormats = [
        /\b(\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})\b/g,
        /\b(\d{4}[-/.]\d{1,2}[-/.]\d{1,2})\b/g,
        /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4}\b/gi,
        /\b\d{1,2}(?:st|nd|rd|th)?\s+(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{4}\b/gi
    ];

    let dates = [];
    for (let pattern of dateFormats) {
        const matches = text.match(pattern) || [];
        dates.push(...matches);
    }

    const validDates = dates.map(dateStr => {
        try {
            dateStr = dateStr.replace(/(?:st|nd|rd|th),?/g, '');
            const date = new Date(dateStr);
            return isNaN(date) ? null : date;
        } catch (e) {
            return null;
        }
    }).filter(date => date !== null);

    validDates.sort((a, b) => a - b);
    return validDates;
}

// Process image for warranty dates
async function processWarrantyImage(imageFile) {
    try {
        const worker = await initTesseract();
        const result = await worker.recognize(imageFile);
        const text = result.data.text;
        const dates = await extractDatesFromText(text);
        return dates;
    } catch (error) {
        console.error('Error processing warranty image:', error);
        throw error;
    }
}

// Clean up Tesseract when done
async function terminateOCR() {
    if (tesseractWorker) {
        await tesseractWorker.terminate();
        tesseractWorker = null;
    }
    if (scheduler) {
        await scheduler.terminate();
        scheduler = null;
    }
}