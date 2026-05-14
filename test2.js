const fs = require('fs');
try { console.log('APP:', fs.readdirSync('/app')); } catch(e) {}
try { console.log('WORKSPACE:', fs.readdirSync('/workspace')); } catch(e) {}
