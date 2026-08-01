const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const fs = require('fs');
const path = require('path');

async function writeToCSV(data, filePath = 'output.csv') {
  try {
    // Validate input data
    if (!data || !Array.isArray(data)) {
      throw new Error('Invalid data: expected an array');
    }
    
    if (data.length === 0) {
      console.warn('⚠ No data to write to CSV');
      return;
    }
    
    // Ensure directory exists
    const dir = path.dirname(path.resolve(filePath));
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    // Delete existing file to ensure overwrite
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
        console.log(`✓ Deleted existing file: ${filePath}`);
      } catch (error) {
        console.warn(`Warning: Could not delete existing file: ${error.message}`);
      }
    }

    const writer = createCsvWriter({
      path: filePath,
      header: [
        { id: 'low', title: 'Low' },
        { id: 'high', title: 'High' },
        { id: 'last', title: 'Last' },
        { id: 'weightAvg', title: 'Weight Avg' }
      ]
    });

    await writer.writeRecords(data);
    console.log(`✓ Successfully wrote ${data.length} rows to ${filePath}`);
    
    // Verify file was created
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      console.log(`✓ File size: ${stats.size} bytes`);
    }
    
  } catch (error) {
    console.error(`✗ Failed to write CSV: ${error.message}`);
    throw error;
  }
}

module.exports = writeToCSV;