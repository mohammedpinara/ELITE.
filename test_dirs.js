const fs = require('fs');
console.log('/tmp', fs.readdirSync('/tmp'));
console.log('/var', fs.readdirSync('/var'));
console.log('/root', fs.readdirSync('/root'));
