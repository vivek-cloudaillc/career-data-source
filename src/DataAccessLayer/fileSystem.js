const fs = require('fs');

/**
 * Reads a file from file system
 * @param {Object} params The file path and the encoding needed to read the file
 * @param {string} params.filePath The path of the file to read from the file system
 * @param {string} params.encoding The encoding detail
 * @returns {Object} The data read from the file
 */
const read = ({filePath, encoding}) => {
    try {
        return fs.readFileSync(filePath, encoding);
    } catch (error) {
        console.log('Error reading file %s with encoding %s', filePath, encoding);
        throw error;
    }
}

/**
 * Writes the given data to the file at the given path
 * @param {Object} params The file path and the data to be written to the file
 * @param {string} params.filePath The path of the file to write into the file system
 * @param {Object} params.data The data to be written to the file system
 */
const write = ({filePath, data}) => {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data))
    } catch (error) {
        console.log('Error writing into file ', filePath);
        throw error;
    }
}

module.exports = {
    fileSystem: {read, write}
}