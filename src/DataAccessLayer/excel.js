const xlsx = require('xlsx');
const {fileSystem} = require('./fileSystem');

/**
 * Extracts data from the excel sheet's workbook
 * @param {Object} workbook The selected workbook details
 * @returns {Object} The data extracted from the excel sheet's workbook
 */
const extractDataFromSheet = (workbook) => {
    try {
        const sheetName = workbook.SheetNames[0];
        console.log("sheet name is --> ", sheetName);
        const sheet = workbook.Sheets[sheetName];
        if (!sheet) {
            throw new Error(`Sheet named "${sheetName}" not found.`);
        }

        const range = xlsx.utils.decode_range(sheet['!ref']);
        const data = [];
        const headers = {};

        // Read headers from the first row
        for (let col = range.s.c; col <= range.e.c; col++) {
            const headerCellAddress = xlsx.utils.encode_cell({ c: col, r: range.s.r });
            const headerCell = sheet[headerCellAddress];
            if (headerCell && headerCell.v) {
                const header = headerCell.v.trim(); // Save header names, trimmed to remove extra spaces
                headers[col] = header;
            }
        }

        // Read data rows
        for (let row = range.s.r + 1; row <= range.e.r; row++) { // Skip header row
            const rowData = {};
            for (let col = range.s.c; col <= range.e.c; col++) {
                const cellAddress = xlsx.utils.encode_cell({ c: col, r: row });
                const cellValue = sheet[cellAddress] ? sheet[cellAddress].v : null;
                const header = headers[col] || `Column${col}`; // Use header name from the first row
                rowData[header] = cellValue;
            }
            data.push(rowData);
        }
        return { data, headers }; // Return both data and headers
    } catch (error)  {
        console.log('Error extracting data from excel file', error);
        throw error;
    }
}


/**
 * Reads the excel file
 * @param {string} filePath The path of the file
 * @returns {Object} The data read from the excel file
 */
const read = async (filePath) => {
    try {
        // Read the Excel file from local file path
        const fileData = await fileSystem.read({filePath});
        
        // Parse the Excel file
        const workbook = xlsx.read(fileData, { type: 'buffer' });
       
        // Extract data from the single sheet
        return extractDataFromSheet(workbook)?.data;

    } catch (error) {
        console.error('Error reading Excel file from local path %s:', filePath, error.message);
        throw error;
    }
}

module.exports = {
    excel: {read}
}