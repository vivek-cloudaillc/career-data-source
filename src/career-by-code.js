const fs = require('fs');
const path = require('path');
const { fileSystem } = require('./DataAccessLayer/fileSystem');

const national = require('../resources/blsDataJson/blsNationalRawData.json');
const metro = require('../resources/blsDataJson/blsMetropolitanAreaRawData.json');
const nonMetro = require('../resources/blsDataJson/blsNonMetropolitanRawData.json');
const state = require('../resources/blsDataJson/blsStateWideRawData.json');

const blsData = { national, metro, nonMetro, state };

const outputFolder = path.resolve(__dirname, '../resources/blsDataByCode');
if (!fs.existsSync(outputFolder)) {
  fs.mkdirSync(outputFolder, { recursive: true });
}

for (const blsType in blsData) {
  const currentData = blsData[blsType];

  for (const code in currentData) {
    const filename = `${blsType}-${code}.json`;
    const outputPath = path.join(outputFolder, filename);
    fileSystem.write({ filePath: outputPath, data: currentData[code] });
    console.log(`✅ Wrote: ${filename}`);
  }
}
