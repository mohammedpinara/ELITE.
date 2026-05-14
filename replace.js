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

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let orig = content;
  
  content = content.replace(/bg-\[#111\]/g, 'bg-gray-50');
  content = content.replace(/bg-brand-black/g, 'bg-white');
  content = content.replace(/bg-brand-dark/g, 'bg-gray-200');
  content = content.replace(/border-brand-dark/g, 'border-gray-200');
  content = content.replace(/text-brand-neon/g, 'text-black');
  content = content.replace(/accent-brand-neon/g, 'accent-black');
  content = content.replace(/border-brand-neon/g, 'border-black');
  content = content.replace(/bg-brand-neon/g, 'bg-black');
  content = content.replace(/text-white/g, 'text-black');
  content = content.replace(/text-gray-400/g, 'text-gray-600');
  content = content.replace(/text-gray-300/g, 'text-gray-700');
  content = content.replace(/bg-\[#0a0a0a\]/g, 'bg-gray-100');
  content = content.replace(/bg-black\/20/g, 'bg-black/5');
  
  // also fix some specific inverted stuff
  content = content.replace(/hover:text-white/g, 'hover:text-black');
  content = content.replace(/hover:border-white/g, 'hover:border-black');
  content = content.replace(/text-brand-black/g, 'text-white');
  
  // profile specific
  content = content.replace(/This site is optimized for dark mode only./g, 'Toggle dark mode across the application.');
  
  if (content !== orig) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Fixed:', file);
  }
}
