require('dotenv').config(); // Load .env variables

const { dataSourceUrls } = require('./config');
const { onet, fileSystem, excel } = require('./DataAccessLayer');
const axios = require('axios');
const axiosRetry = require('axios-retry');

// Utility: sleep/delay
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Robust retry wrapper for any async function
async function withRetry(fn, args = [], opts = {}) {
    const {
        retries = 5,
        delayMs = 600,        // Wait 600ms between attempts
        exponential = true,   // Exponential backoff
        name = 'operation'
    } = opts;
    let attempt = 0, lastError;
    while (attempt < retries) {
        try {
            if (attempt > 0) {
                const wait = exponential ? delayMs * Math.pow(2, attempt - 1) : delayMs;
                console.warn(`[${name}] Retrying attempt ${attempt + 1} after ${wait}ms...`);
                await sleep(wait);
            }
            return await fn(...args);
        } catch (err) {
            lastError = err;
            attempt++;
            console.error(`[${name}] Attempt ${attempt} failed:`, err.code || err.message);
        }
    }
    throw new Error(`[${name}] All ${retries} attempts failed. Last error: ${lastError && lastError.message}`);
}

// Initialize Global variables
let blsNationalRawData, blsMetropolitanRawData, blsNonMetropolitanRawData, blsStateWideRawData;

/**
 * Gets the occupation details based on the given ONET url, with retries and throttling
 */
const getOccupationDetails = async (occupationDetailsUrl) => {
    let occupation = await withRetry(onet.careerDetails, [occupationDetailsUrl], { name: 'careerDetails', retries: 5, delayMs: 800 });
    await sleep(200);

    if (occupation?.details_resources?.resource) {
        for (const detailedResource of occupation.details_resources.resource) {
            detailedResource['details'] = await withRetry(
                onet.careerDetails,
                [detailedResource.href + `?all=1&display=long`],
                { name: 'detailedResource', retries: 5, delayMs: 800 }
            );
            await sleep(200);
        }
    }

    if (occupation?.custom_resources?.resource) {
        for (const customResource of occupation.custom_resources.resource) {
            customResource['details'] = await withRetry(
                onet.careerDetails,
                [customResource.href + `?all=1&display=long`],
                { name: 'customResource', retries: 5, delayMs: 800 }
            );
            await sleep(200);
        }
    }

    return occupation;
}

const reduceFunction = (r, a) => {
    r[a.OCC_CODE] = r[a.OCC_CODE] || [];
    r[a.OCC_CODE].push(a);
    return r;
}


/**
 * To generate the mapping between career data and relevant programs
 */
const careerToProgramMapping = async () => {
    //const occupationsTotal = await withRetry(onet.occupations, [dataSourceUrls.onet.occupations], { name: 'occupationsTotal', retries: 5, delayMs: 800 });
    await sleep(200);
    //const occupations = await withRetry(onet.occupations, [dataSourceUrls.onet.occupations + '?start=1&end=' + occupationsTotal.total], { name: 'occupationsList', retries: 5, delayMs: 800 });
    const occupations = await withRetry(
        onet.occupations,
        [dataSourceUrls.onet.occupations + '?start=1&end=1'],
        { name: 'occupationsList', retries: 5, delayMs: 800 }
      );
      
    await sleep(200);

    const occupations_dictionary = [];

    for (const occupationItem of occupations.occupation) {
        console.log(`Reading ${occupationItem.title}...`);
        occupations_dictionary[occupationItem.code] = await getOccupationDetails(occupationItem.href);
        await sleep(400);

        occupations_dictionary[occupationItem.code].blsCode = occupationItem.code.substring(0, occupationItem.code.length - 3);
        occupations_dictionary[occupationItem.code].easyReadLink = dataSourceUrls.easyReadLink + `${occupationItem.code}`;
        occupations_dictionary[occupationItem.code].href = occupationItem.href;
        delete occupations_dictionary[occupationItem.code].summary_resources;
        occupations_dictionary[occupationItem.code].detailsResources = occupations_dictionary[occupationItem.code].details_resources.resource;
        delete occupations_dictionary[occupationItem.code].details_resources;
        occupations_dictionary[occupationItem.code].customResources = occupations_dictionary[occupationItem.code].custom_resources.resource;
        delete occupations_dictionary[occupationItem.code].custom_resources;
        occupations_dictionary[occupationItem.code].programKeywordRelevanceScore = {};
    }

    // --- The rest of your resource mapping logic remains as in your code ---

    // Example for robust retry on program/career mapping
    const readProgramTitle = JSON.parse(fileSystem.read({ filePath: dataSourceUrls.programTitles, encoding: 'utf8' }));
    const programTitles = readProgramTitle.map(p => p.program_title);

    Object.values(occupations_dictionary).forEach(occupation => {
        if (!occupation.programKeywordRelevanceScore) {
            occupation.programKeywordRelevanceScore = {};
        }
    });

    for (const [index, program] of readProgramTitle.entries()) {
        // Get first response just to know the total
        const careersData = await withRetry(onet.careers, [program.program_title, '20'], { name: 'careersData', retries: 5, delayMs: 800 });
        await sleep(200);
        // Get all occupations related to this program
        const careersList = await withRetry(onet.careers, [program.program_title, careersData.total], { name: 'careersList', retries: 5, delayMs: 800 });
        await sleep(200);

        const occupations = careersList.occupation;
        if (occupations && Array.isArray(occupations)) {
            for (const occupationItem of occupations) {
                if (occupations_dictionary[occupationItem.code]) {
                    occupations_dictionary[occupationItem.code].programKeywordRelevanceScore[program.program_title] = occupationItem.relevance_score;
                }
            }
        }
        console.log(`Processed program "${program.program_title}" [${index + 1}/${programTitles.length}]`);
    }

    Object.values(occupations_dictionary).forEach(occupation => {
        programTitles.forEach(programTitle => {
            if (!(programTitle in occupation.programKeywordRelevanceScore)) {
                occupation.programKeywordRelevanceScore[programTitle] = 0;
            }
        });
    });

    Object.values(occupations_dictionary).forEach(occupation => {
        fileSystem.write({ filePath: dataSourceUrls.careerData(occupation.code), data: occupation });
    });
}

/**
 * Initiates the process of generating career data
 */
const main = async () => {
    try {
        await careerToProgramMapping();
        console.log('Data generation completed successfully!');
    } catch (error) {
        console.log('Error in generating the career data', error);
    }
}

// Initiate the career data generation process
main();
