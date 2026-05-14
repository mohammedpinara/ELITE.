const fs = require('fs');

function walk(dir, filelist = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const dirFile = dir + '/' + file;
    if (fs.statSync(dirFile).isDirectory()) {
      if (file !== 'node_modules' && file !== '.next') {
        filelist = walk(dirFile, filelist);
      }
    } else {
      if (dirFile.endsWith('.tsx') || dirFile.endsWith('.ts')) {
        filelist.push(dirFile);
      }
    }
  }
  return filelist;
}

const files = walk('app');
if (fs.existsSync('components/cart-drawer.tsx')) {
    files.push('components/cart-drawer.tsx');
}
if (fs.existsSync('components/navbar.tsx')) {
    files.push('components/navbar.tsx');
}
if (fs.existsSync('components/footer.tsx')) {
    files.push('components/footer.tsx');
}

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let orig = content;
  
  content = content.replace(/bg-black text-black/g, 'bg-black text-white');
  content = content.replace(/bg-gray-900 text-black/g, 'bg-gray-900 text-white');
  
  if (content !== orig) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Fixed buttons in:', file);
  }
}
