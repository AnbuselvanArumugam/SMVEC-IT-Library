const fs = require('fs');
const path = require('path');

const seedFilePath = path.join(__dirname, 'all_books_seed.json');
const frontendFilePath = path.join(__dirname, '../../frontend/src/assets/all_books.json');

const books = JSON.parse(fs.readFileSync(seedFilePath, 'utf-8'));

// 1. Group by normalized title to count real physical copies present in the 1,023 catalog
const titleCounts = {};
books.forEach(b => {
  const normTitle = b.title ? b.title.trim().toLowerCase() : '';
  titleCounts[normTitle] = (titleCounts[normTitle] || 0) + 1;
});

// 2. Update all records so totalCopies & availableCopies match the exact calculated count
const updatedBooks = books.map(b => {
  const normTitle = b.title ? b.title.trim().toLowerCase() : '';
  const realCount = titleCounts[normTitle] || 1;
  return {
    ...b,
    totalCopies: realCount,
    availableCopies: realCount
  };
});

// Write updated JSON files
fs.writeFileSync(seedFilePath, JSON.stringify(updatedBooks, null, 2));
fs.writeFileSync(frontendFilePath, JSON.stringify(updatedBooks, null, 2));

console.log(`Successfully updated ${updatedBooks.length} records. Unique titles: ${Object.keys(titleCounts).length}`);

// Print sample results
const sampleTitles = Object.keys(titleCounts).slice(0, 10);
sampleTitles.forEach(t => {
  console.log(`Title: "${t.substring(0, 50)}..." -> Real Copies: ${titleCounts[t]}`);
});
