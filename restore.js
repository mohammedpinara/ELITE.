const fs = require('fs');

const logContent = fs.readFileSync('/.gemini/antigravity/brain/65c154e6-e905-45e6-8ec4-be2d879996e6/.system_generated/logs/transcript.jsonl', 'utf-8');
const lines = logContent.split('\n').filter(l => l.trim().length > 0);

const files = {};

for (const line of lines) {
  try {
    const entry = JSON.parse(line);
    // Find tool calls
    if (entry.content && entry.content.parts) {
      for (const part of entry.content.parts) {
        if (part.functionCall) {
          const call = part.functionCall;
          const name = call.name;
          const args = call.args || {};
          
          let targetFile = args.TargetFile || args.AbsolutePath;
          if (targetFile) {
            targetFile = targetFile.replace('/app/applet', '').replace('/workspace', '');
            if (!targetFile.startsWith('/')) targetFile = '/' + targetFile;
          }

          if (name === 'default_api:create_file') {
            files[targetFile] = args.Content;
          } else if (name === 'default_api:edit_file') {
            if (files[targetFile]) {
              const target = args.TargetContent;
              const replacement = args.ReplacementContent;
              if (files[targetFile].includes(target)) {
                 files[targetFile] = files[targetFile].replace(target, replacement);
              }
            }
          } else if (name === 'default_api:multi_edit_file') {
            if (files[targetFile]) {
              for (const chunk of args.ReplacementChunks || []) {
                const target = chunk.TargetContent;
                const replacement = chunk.ReplacementContent;
                if (files[targetFile].includes(target)) {
                   files[targetFile] = files[targetFile].replace(target, replacement);
                }
              }
            }
          }
        }
      }
    }
  } catch(e) {
    console.error(e.message);
  }
}

for (const [filepath, content] of Object.entries(files)) {
  if (!filepath) continue;
  const fullPath = '/app/applet' + filepath;
  const dir = fullPath.substring(0, fullPath.lastIndexOf('/'));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content);
  console.log('Restored', filepath);
}
