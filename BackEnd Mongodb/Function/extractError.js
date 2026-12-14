module.exports = function extractDescriptions(obj) {
  if (!obj) return [];

  const messages = [];

  const traverse = (node) => {
    if (Array.isArray(node)) {
      node.forEach(traverse);
    } else if (node && typeof node === 'object') {
      if (node.description) messages.push(node.description);
      if (node.missingProperties)
        messages.push(...node.missingProperties.map(f => `Missing required field: '${f}'`));

      ['details', 'propertiesNotSatisfied'].forEach(key => {
        if (node[key]) traverse(node[key]);
      });
    }
  };

  traverse(obj);
  return messages;
};
