const fs = require('fs');
const path = require('path');

const yamlPath = path.resolve(__dirname, 'openapi.yaml');
console.log('YAML PATH:', yamlPath);
console.log('File exists:', fs.existsSync(yamlPath));
if (fs.existsSync(yamlPath)) {
  console.log('File size:', fs.statSync(yamlPath).size);
}

const content = fs.readFileSync(yamlPath, 'utf8');

// Try to find a YAML parser from dependencies
const dependencies = ['js-yaml', 'yaml', 'orval/node_modules/js-yaml', 'swagger-parser'];
for (const dep of dependencies) {
  try {
    const yaml = require(dep);
    console.log('Successfully loaded:', dep);
    let doc;
    if (dep === 'js-yaml') {
      doc = yaml.load(content);
    } else if (dep === 'yaml') {
      doc = yaml.parse(content);
    } else if (dep === 'swagger-parser') {
      // Async, so just checking loading for now
      console.log('swagger-parser loaded');
    }
    if (doc) {
      console.log('YAML parsed successfully. Title:', doc.info ? doc.info.title : 'No title');
    }
  } catch (err) {
    console.log('Error with ' + dep + ':', err.message);
  }
}
