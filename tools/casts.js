// Run from project root with node tools/casts.js > casts.json
const groups=[];
require('../js/foundry.js')((name,room,origin,stone,data)=>groups.push({name,room,origin,stone,...data}));
process.stdout.write(JSON.stringify(groups));
