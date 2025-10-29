require('dotenv').config({ path: '../.env' });
const {dataSourceUrls} = require('../config');
const axios = require('axios');

const options = {
    auth: {
        username: process.env.ONET_API_USERNAME,  
        password: process.env.ONET_API_PASSWORD   
    },
    headers: {
        Accept: 'application/vnd.org.onetcenter.online.occupation+json' // Request JSON response
    },
    responseType: 'json'
}

/**
 * Fetches the careers based on the given program title
 * @param {string} programTitle The program title
 * @returns {Promise<Object>} A promise that resolves on successfully fetching the career data from ONET
 */
const careers = async (programTitle, totalPages) => {
    try {
        return (await axios.get(dataSourceUrls.onet.keywordSearch(programTitle, totalPages), options)).data;
    } catch (error) {
        console.log(`Error in fetching career data from ONET service for the program with title '${programTitle}'`, error);
        throw error;
    }
}

/**
 * Fetches the career details based on the given occupation url
 * @param {string} url The occupation url
 * @returns {Promise<Object>} A promise that resolves on successfully fetching the occupation details from ONET
 */
const careerDetails = async (url) => {
    try {
        return (await axios.get(url, options))?.data;
    } catch (error) {
        console.log(`Error in fetching career details from ONET '${url}''`, error);
        throw error;
    }
}

const occupations = async (url) => {
    try {
        return (await axios.get(url, options))?.data;
    } catch (error) {
        console.log(`Error in fetching career details from ONET '${url}''`, error);
        throw error;
    }
}

module.exports = {
    onet: {
        careers, careerDetails, occupations
    }
}