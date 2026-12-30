export default { join: (...parts) => parts.join('/').replace(/\/+/g, '/'), dirname: (p) => p.slice(0, p.lastIndexOf('/')) };
