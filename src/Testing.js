require('dotenv').config(); // Load .env variables


const {dataSourceUrls} = require('./config');
const {onet, fileSystem, excel} = require('./DataAccessLayer');

// Initialize Global variables
let blsNationalRawData, blsMetropolitanRawData, blsNonMetropolitanRawData, blsStateWideRawData;

/**
 * Gets the occupation details based on the given ONET url
 * @param {string} occupationDetailsUrl The ONET source url to get the occupation details
 * @returns {Promise<Object>} A promise that resolves on successfully fetching the occupation details
 */
const getOccupationDetails = async (occupationDetailsUrl) => {
    // Get more details about the occupation from ONET
    let occupation = await onet.careerDetails(occupationDetailsUrl)

    if (occupation?.details_resources?.resource) {
        for(const detailedResource of occupation.details_resources.resource) {
            // Get the details resources of the occupation from ONET
            detailedResource['details'] = await onet.careerDetails(detailedResource.href+`?all=1&display=long`);
        }
    }
    
    if (occupation?.custom_resources?.resource) {
        for(const customResource of occupation.custom_resources.resource) {
            // Get the custom resources of the occupation from ONET
            customResource['details'] = await onet.careerDetails(customResource.href+`?all=1&display=long`);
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
 * Fetches data from the respective datasets which are in excel sheet format
 */

/*
const fetchRawBlsData = async () => {
    // TODO: As of now, we are reading the BLS data from a downloaded excel sheet. But this needs to be updated to read them dynamically at the runtime

    blsNationalRawData = await excel.read(dataSourceUrls.bls.nationalData);
    blsNationalRawData = blsNationalRawData.reduce( reduceFunction, Object.create(null));    
    
    blsMetropolitanRawData = await excel.read(dataSourceUrls.bls.metropolitanAreaData);
    blsMetropolitanRawData = blsMetropolitanRawData.reduce( reduceFunction, Object.create(null));
    
    blsNonMetropolitanRawData = await excel.read(dataSourceUrls.bls.nonMetropolitanData);
    blsNonMetropolitanRawData = blsNonMetropolitanRawData.reduce( reduceFunction, Object.create(null));

    blsStateWideRawData = await excel.read(dataSourceUrls.bls.stateWideData);
    blsStateWideRawData = blsStateWideRawData.reduce( reduceFunction, Object.create(null));

}
    */


const fetchRawBlsData = async () => {
    // 1. National BLS data
    blsNationalRawData = await excel.read(dataSourceUrls.bls.nationalData);
    blsNationalRawData = blsNationalRawData.reduce(reduceFunction, Object.create(null));
    fileSystem.write({
        filePath: './resources/blsDataJson/blsNationalRawData.json',
        data: blsNationalRawData
    });

    // 2. Metropolitan Area BLS data
    blsMetropolitanRawData = await excel.read(dataSourceUrls.bls.metropolitanAreaData);
    blsMetropolitanRawData = blsMetropolitanRawData.reduce(reduceFunction, Object.create(null));
    fileSystem.write({
        filePath: './resources/blsDataJson/blsMetropolitanAreaRawData.json',
        data: blsMetropolitanRawData
    });

    // 3. Non-Metropolitan Area BLS data
    blsNonMetropolitanRawData = await excel.read(dataSourceUrls.bls.nonMetropolitanData);
    blsNonMetropolitanRawData = blsNonMetropolitanRawData.reduce(reduceFunction, Object.create(null));
    fileSystem.write({
        filePath: './resources/blsDataJson/blsNonMetropolitanRawData.json',
        data: blsNonMetropolitanRawData
    });

    // 4. Statewide BLS data
    blsStateWideRawData = await excel.read(dataSourceUrls.bls.stateWideData);
    blsStateWideRawData = blsStateWideRawData.reduce(reduceFunction, Object.create(null));
    fileSystem.write({
        filePath: './resources/blsDataJson/blsStateWideRawData.json',
        data: blsStateWideRawData
    });
};


/**
 * To generate the mapping between career data and relevant programs
 */
const careerToProgramMapping = async () => {
    const occupationsTotal = await onet.occupations(dataSourceUrls.onet.occupations);
    const occupations = await onet.occupations(dataSourceUrls.onet.occupations+'?start=1&end='+occupationsTotal.total);
    // TODO: The below line is for development and testing purposes only. This needs to be removed before deployment to PROD
    // const occupations = await onet.occupations(dataSourceUrls.onet.occupations+'?start=1&end=5');

    // Initialize an object to collect occupations data
    const occupations_dictionary = [];    

    // Iterate through occupations list and get top level details along with other occupation related data
    for (const occupationItem of occupations.occupation) {
        console.log(`Reading ${occupationItem.title}...`);
        occupations_dictionary[occupationItem.code] = await getOccupationDetails(occupationItem.href);

        occupations_dictionary[occupationItem.code].blsCode = occupationItem.code.substring(0, occupationItem.code.length - 3);

        occupations_dictionary[occupationItem.code].easyReadLink = dataSourceUrls.easyReadLink+`${occupationItem.code}`;

        occupations_dictionary[occupationItem.code].href = occupationItem.href;

        delete occupations_dictionary[occupationItem.code].summary_resources;

        occupations_dictionary[occupationItem.code].detailsResources = occupations_dictionary[occupationItem.code].details_resources.resource;        
        delete occupations_dictionary[occupationItem.code].details_resources;
        
        occupations_dictionary[occupationItem.code].customResources = occupations_dictionary[occupationItem.code].custom_resources.resource;
        delete occupations_dictionary[occupationItem.code].custom_resources;

        // Initiating an empty object to store program keyword and it's relevance score
        occupations_dictionary[occupationItem.code].programKeywordRelevanceScore = {}

        // Add BLS data to the main dictionary
        // Get National career data based on occupation code from BLS and map it to the main dictionary
        //occupations_dictionary[occupationItem.code].blsNationalCareerData = blsNationalRawData[occupationItem.code.substring(0, occupationItem.code.length - 3)]
        
        // Get Metropolitan Area career data based on occupation code from BLS and map it to the main dictionary
        //occupations_dictionary[occupationItem.code].blsMetropolitanAreaCareerData = blsMetropolitanRawData[occupationItem.code.substring(0, occupationItem.code.length - 3)];        

        // Get Non Metropolitan Area career data based on occupation code from BLS and map it to the main dictionary
        //occupations_dictionary[occupationItem.code].blsNonMetropolitanCareerData = blsNonMetropolitanRawData[occupationItem.code.substring(0, occupationItem.code.length - 3)];

        // Get Statewide career data based on occupation code from BLS and map it to the main dictionary
        //occupations_dictionary[occupationItem.code].blsStateWideCareerData = blsStateWideRawData[occupationItem.code.substring(0, occupationItem.code.length - 3)];       
    }

    const tasks_dictionary = [];
    const technology_skills_dictionary = [];
    const tools_used_dictionary = [];
    const knowledge_dictionary = [];
    const skills_dictionary = [];
    const abilities_dictionary = [];
    const work_activities_dictionary = [];
    const detailed_work_activities_dictionary = [];
    const work_context_dictionary = [];
    const education_dictionary = [];
    const interests_dictionary = [];
    const work_styles_dictionary = [];
    const work_values_dictionary = [];
    const related_occupations_dictionary = [];
    const source_dictionary = [];

    Object.values(occupations_dictionary).forEach(occupation => {
        // occupations_dictionary[occupationItem.code].detailsResources = occupations_dictionary[occupationItem.code].details_resources.resource;

        for (const resource of occupation.detailsResources) {
            // Tasks
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/tasks`) {
                for (const task of resource.details.task) {
                    if (task && task !== null && task !== undefined) {
                        tasks_dictionary.push(task);
                    }                    
                }
            }

            // Technology Skills
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/technology_skills`) {                
                for (const category of resource.details.category) {
                    technology_skills_dictionary.push(category);
                }
            }

            // Tools Used
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/tools_used`) {                
                for (const category of resource.details.category) {
                    tools_used_dictionary.push(category);
                }
            }

            // Knowledge
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/knowledge`) {                
                for (const element of resource.details.element) {
                    knowledge_dictionary.push(element);
                }
            }

            // Skills
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/skills`) {                
                for (const element of resource.details.element) {
                    skills_dictionary.push(element);
                }
            }

            // Abilities
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/abilities`) {                
                for (const element of resource.details.element) {
                    abilities_dictionary.push(element);
                }
            }

            // Work Activities
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/work_activities`) {                
                for (const element of resource.details.element) {
                    work_activities_dictionary.push(element);
                }
            }

            // Detailed Work Activities
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/detailed_work_activities`) {                
                for (const activity of resource.details.activity) {
                    detailed_work_activities_dictionary.push(activity);
                }
            }

            // Work Context
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/work_context`) {                
                for (const element of resource.details.element) {
                    work_context_dictionary.push(element);
                }
            }

            // Education
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/education`) {                
                for (const category of resource.details.level_required.category) {
                    education_dictionary.push(category);
                }
            }

            // Interests
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/interests`) {                
                for (const element of resource.details.element) {
                    interests_dictionary.push(element);
                }
            }

            // Work Styles
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/work_styles`) {                
                for (const element of resource.details.element) {
                    work_styles_dictionary.push(element);
                }
            }

            // Work Values
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/work_values`) {                
                for (const element of resource.details.element) {
                    work_values_dictionary.push(element);
                }
            }

            // Related Occupations
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/related_occupations`) {                
                related_occupations_dictionary[resource.details.code] = resource.details.occupation;
            } 
            
            // Sources of Additional Information
            if (resource.href === `https://services.onetcenter.org/ws/online/occupations/${resource.details.code}/details/additional_information`) {                
                for (const source of resource.details.source) {
                    source_dictionary.push(source);
                }
            }
        }        
    });

    // console.log(related_occupations_dictionary);return false;
    // Write the resources data to the respective files by passing the resourceType as a parameter
    /*
    fileSystem.write({filePath: dataSourceUrls.detailsResourcesLookupData('tasks'), data: tasks_dictionary});
    fileSystem.write({filePath: dataSourceUrls.detailsResourcesLookupData('technologySkills'), data: technology_skills_dictionary});
    fileSystem.write({filePath: dataSourceUrls.detailsResourcesLookupData('toolsUsed'), data: tools_used_dictionary});
    fileSystem.write({filePath: dataSourceUrls.detailsResourcesLookupData('knowledge'), data: knowledge_dictionary});
    fileSystem.write({filePath: dataSourceUrls.detailsResourcesLookupData('skills'), data: skills_dictionary});
    fileSystem.write({filePath: dataSourceUrls.detailsResourcesLookupData('abilities'), data: abilities_dictionary});
    fileSystem.write({filePath: dataSourceUrls.detailsResourcesLookupData('workActivities'), data: work_activities_dictionary});
    fileSystem.write({filePath: dataSourceUrls.detailsResourcesLookupData('detailedWorkActivities'), data: detailed_work_activities_dictionary});
    fileSystem.write({filePath: dataSourceUrls.detailsResourcesLookupData('workContext'), data: work_context_dictionary});
    fileSystem.write({filePath: dataSourceUrls.detailsResourcesLookupData('education'), data: education_dictionary});
    fileSystem.write({filePath: dataSourceUrls.detailsResourcesLookupData('workStyles'), data: work_styles_dictionary});
    fileSystem.write({filePath: dataSourceUrls.detailsResourcesLookupData('workValues'), data: work_values_dictionary});
    fileSystem.write({filePath: dataSourceUrls.detailsResourcesLookupData('relatedOccupations'), data: Object.entries(related_occupations_dictionary)});
    fileSystem.write({filePath: dataSourceUrls.detailsResourcesLookupData('additionalResources'), data: source_dictionary});

    */

    // Read program titles from JSON file located on file system
    // TODO: As of now, we are reading the program titles from a static JSON file. This needs to be updated to get the data generated by a different cron job.
    const readProgramTitle = JSON.parse(fileSystem.read({filePath: dataSourceUrls.programTitles, encoding: 'utf8'}));
    // 1. Extract all program titles into a flat array for easier lookup
    const programTitles = readProgramTitle.map(p => p.program_title);



    // 2. Initialize the programKeywordRelevanceScore dictionary for all occupations (if not already present)
    Object.values(occupations_dictionary).forEach(occupation => {
        if (!occupation.programKeywordRelevanceScore) {
            occupation.programKeywordRelevanceScore = {};
        }
    });

    // 3. Map ONET relevance scores for each program and occupation
    for (const [index, program] of readProgramTitle.entries()) {
        // Get first response just to know the total
        const careersData = await onet.careers(program.program_title, '20');
        // Get all occupations related to this program
        const careersList = await onet.careers(program.program_title, careersData.total);
        const occupations = careersList.occupation;

        if (occupations && Array.isArray(occupations)) {
            for (const occupationItem of occupations) {
                if (occupations_dictionary[occupationItem.code]) {
                    // Set the actual relevance score from ONET API
                    occupations_dictionary[occupationItem.code].programKeywordRelevanceScore[program.program_title] = occupationItem.relevance_score;
            }
        }
    }
        console.log(`Processed program "${program.program_title}" [${index + 1}/${programTitles.length}]`);
}

    // 4. Fill missing program entries with score 0 (ensuring complete matrix)
    Object.values(occupations_dictionary).forEach(occupation => {
        programTitles.forEach(programTitle => {
            if (!(programTitle in occupation.programKeywordRelevanceScore)) {
                occupation.programKeywordRelevanceScore[programTitle] = 0;
        }
    });
});

    // 5. (Optional) Write out the final results (per occupation)
    Object.values(occupations_dictionary).forEach(occupation => {
        fileSystem.write({ filePath: dataSourceUrls.careerData(occupation.code), data: occupation });
    });

    

    // Iterate through the program titles to generate the career data
    /*
    for(const [index, program] of readProgramTitle.entries()) {
        const careersData = await onet.careers(program.program_title, '20');            
        const careersList = await onet.careers(program.program_title, careersData.total);
        const occupations = careersList.occupation;
        
        if (careersList.occupation) {            
            // Iterate through the careers list received from ONET and map both onet data and bls data based on the matching occupation code
            for(const occupationItem of occupations) {                
                if (occupations_dictionary[occupationItem.code]) {
                    occupations_dictionary[occupationItem.code].programKeywordRelevanceScore[program.program_title] = occupationItem.relevance_score;                    
                    console.log(`Currently writing ${occupationItem.code}`);
                }
            }            
        }
        console.log(`-------------------------------------Current Program Title passed is ${program.program_title} and the count is at ${index} -----------------------------------------`);
    }

    // Write the generated career data as a JSON file on the file system
    Object.values(occupations_dictionary).forEach(occupation => {        
        fileSystem.write({filePath: dataSourceUrls.careerData(occupation.code), data: occupation});
    });
    */
}

/*

const brightOutlookDataSet = async () => {
    const brightOutlook = await onet.occupations(dataSourceUrls.onet.brightOutlook);
    // console.log(brightOutlook);return false;

    const bo_dictionary = [];
    for (const bo of brightOutlook.bright_outlook) {        
        bo_dictionary[bo.category.id] = bo;    

        const boCategoryItemsTotal = await onet.careerDetails(bo.href);
        const boCategoryDetails = await onet.careerDetails(bo.href+`/${boCategoryItemsTotal.category_id}?start=1&end=${boCategoryItemsTotal.total}&sort=code`);        
        bo_dictionary[bo.category.id].occupations = boCategoryDetails.occupation;
    }
    
    fileSystem.write({filePath: dataSourceUrls.brightOutlookData, data: Object.values(bo_dictionary)});
}

const careerClustersDataSet = async () => {
    const careerClusters = await onet.occupations(dataSourceUrls.onet.careerClusters);

    const cc_dictionary = [];
    for (const cc of careerClusters.career_cluster) {
        cc_dictionary[cc.code] = cc;
        
        const clusterItemsTotal = await onet.careerDetails(cc.href);
        const clusterDetails = await onet.careerDetails(cc.href+`?cluster=${cc.code}&sort=pathway&start=1&end=${clusterItemsTotal.total}`)
        cc_dictionary[cc.code].occupations = clusterDetails.occupation;

        for (const careerClusterDetail of cc_dictionary[cc.code].occupations) {
            delete careerClusterDetail.career_cluster;
        }        
    }
    fileSystem.write({filePath: dataSourceUrls.careerClustersData, data: Object.values(cc_dictionary)});
}

const industriesDataSet = async () => {
    const industries = await onet.occupations(dataSourceUrls.onet.industries);
    
    const industries_dictionary = [];
    for (const industry of industries.industry) {
        industries_dictionary[industry.code] = industry;

        const industriesTotal = await onet.careerDetails(industry.href);
        const industryDetails = await onet.careerDetails(industry.href+`?industry=${industry.code}&sort=percent&start=1&end=${industriesTotal.total}`)        
        industries_dictionary[industry.code].occupations = industryDetails.occupation;
    }
    fileSystem.write({filePath: dataSourceUrls.industriesData, data: Object.values(industries_dictionary)});
}

const jobFamiliesDataSet = async () => {
    const jobFamilies = await onet.occupations(dataSourceUrls.onet.jobFamilies);
    
    const jf_dictionary = [];
    for (const jf of jobFamilies.job_family) {
        jf_dictionary[jf.code] = jf;

        const jobFamiliesTotal = await onet.careerDetails(jf.href);
        const jobFamiliesDetails = await onet.careerDetails(jf.href+`?family=${jf.code}&sort=name&start=1&end=${jobFamiliesTotal.total}`);
        jf_dictionary[jf.code].occupations = jobFamiliesDetails.occupation;

        for (const jobFamilyDetail of jf_dictionary[jf.code].occupations) {
            delete jobFamilyDetail.job_family;
        }
    }
    fileSystem.write({filePath: dataSourceUrls.jobFamiliesData, data: Object.values(jf_dictionary)});
}

const jobZonesDataSet = async () => {
    const jobZones = await onet.occupations(dataSourceUrls.onet.jobZones);
    
    const jz_dictionary = [];
    for (const jz of jobZones.job_zone) {
        jz_dictionary[jz.value] = jz;

        const jobZonesTotal = await onet.careerDetails(jz.href);
        const jobZonesDetails = await onet.careerDetails(jz.href+`?zone=${jz.value}&sort=name&start=1&end=${jobZonesTotal.total}`);
        jz_dictionary[jz.value].occupations = jobZonesDetails.occupation;

        for (const jobZoneDetail of jz_dictionary[jz.value].occupations) {
            delete jobZoneDetail.job_zone;
        }
    }    
    fileSystem.write({filePath: dataSourceUrls.jobZonesData, data: Object.values(jz_dictionary)});
}

const stemOccupationsDataSet = async () => {
    const stemOccupations = await onet.occupations(dataSourceUrls.onet.stemOccupations);
    
    const so_dictionary = [];
    for (const so of stemOccupations.occupation_type) {
        so_dictionary[so.code] = so;

        const stemOccupationsTotal = await onet.careerDetails(so.href);
        const stemOccupationsDetails = await onet.careerDetails(so.href+`?start=1&end=${stemOccupationsTotal.total}`);
        so_dictionary[so.code].occupations = stemOccupationsDetails.occupation;

        for (const soDetail of so_dictionary[so.code].occupations) {
            delete soDetail.stem_occupation_type;
        }
    }
    fileSystem.write({filePath: dataSourceUrls.stemOccupationsData, data: Object.values(so_dictionary)});
}

const hotTechnologiesDataSet = async () => {
    const hotTechnologies = await onet.occupations(dataSourceUrls.onet.hotTechnology);
    
    const ht_dictionary = [];
    for (const ht of hotTechnologies.technology) {
        ht_dictionary[ht.id] = ht;
        const relatedOccupationsTotal = await onet.occupations(`${dataSourceUrls.onet.hotTechnology}/${ht.id}`);
        const relatedOccupations = await onet.occupations(`${dataSourceUrls.onet.hotTechnology}/${ht.id}?start=1&end=${relatedOccupationsTotal.total}`);
        ht_dictionary[ht.id].title = ht_dictionary[ht.id].name;
        ht_dictionary[ht.id].occupations = relatedOccupations.occupation;                
        delete ht_dictionary[ht.id].name;
    }
    fileSystem.write({filePath: dataSourceUrls.hotTechnologiesData, data: Object.values(ht_dictionary)});
}

*/

/**
 * Initiates the process of generating career data
 */
/*const main = async () => {
    try {
        await careerToProgramMapping(); // Fetch careers/ occupations using ONET API (https://services.onetcenter.org/ws/online/occupations)
        await fetchRawBlsData(); // Fetch BLS data from the excels files that can be found under resources/blsData folder
        // All the below are based on this API - https://services.onetcenter.org/ws/online
        await brightOutlookDataSet(); 
        await careerClustersDataSet();
        await industriesDataSet();
        await jobFamiliesDataSet();
        await jobZonesDataSet();
        await stemOccupationsDataSet();
        await hotTechnologiesDataSet();
    } catch (error) {
        console.log('Error in generating the career data', error);
    }
}*/

const main = async () => {
    try {
        //await fetchRawBlsData();         // ✅ Load Excel BLS data first
        await careerToProgramMapping();  // ✅ Then use it

        // The following ONET data extraction tasks
        //await brightOutlookDataSet(); 
        //await careerClustersDataSet();
        //await industriesDataSet();
        //await jobFamiliesDataSet();
        //await jobZonesDataSet();
        //await stemOccupationsDataSet();
        //await hotTechnologiesDataSet();
    } catch (error) {
        console.log('Error in generating the career data', error);
    }
}


// Initiate the career data generation process
main();