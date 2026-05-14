const fs = require('fs');
console.log('CWD:', process.cwd());
console.log('ROOT:', fs.readdirSync('/'));
console.log('CWD contents:', fs.readdirSync(process.cwd()));
