module.exports = {
    dataSourceUrls : {
        onet: {
            keywordSearch: (programTitle, totalPages) => `https://services.onetcenter.org/ws/online/search?keyword=${programTitle}&start=1&end=${totalPages}`,
            occupations: 'https://services.onetcenter.org/ws/online/occupations/',
            brightOutlook: 'https://services.onetcenter.org/ws/online/bright_outlook/',
            careerClusters: 'https://services.onetcenter.org/ws/online/career_clusters/',
            industries: 'https://services.onetcenter.org/ws/online/industries/',
            jobFamilies: 'https://services.onetcenter.org/ws/online/job_families/',
            jobZones: 'https://services.onetcenter.org/ws/online/job_zones/',
            stemOccupations: 'https://services.onetcenter.org/ws/online/stem_occupations/',
            hotTechnology: 'https://services.onetcenter.org/ws/online/hot_technology/'
        },
        bls: {
            nationalData: './resources/blsData/national_M2023_dl.xlsx',
            metropolitanAreaData: './resources/blsData/MSA_M2023_dl.xlsx',
            nonMetropolitanData: './resources/blsData/BOS_M2023_dl.xlsx',
            stateWideData: './resources/blsData/state_M2023_dl.xlsx'
        },
        programTitles: './resources/programs.json',
        careerData: (title) => `./resources/generatedCareerData_Testing/${title}.json`,
        brightOutlookData: `./resources/careersLookupData/brightOutlook.json`,
        careerClustersData: `./resources/careersLookupData/careerCluster.json`,
        industriesData: `./resources/careersLookupData/industries.json`,
        jobFamiliesData: `./resources/careersLookupData/jobFamilies.json`,
        jobZonesData: `./resources/careersLookupData/jobZones.json`,
        stemOccupationsData: `./resources/careersLookupData/stemOccupations.json`,
        hotTechnologiesData: `./resources/careersLookupData/hotTechnologies.json`,
        easyReadLink: `https://www.mynextmove.org/profile/summary/`,
        detailsResourcesLookupData: (resourceType) => `./resources/detailsResourcesLookupData/${resourceType}.json`
    }
}
