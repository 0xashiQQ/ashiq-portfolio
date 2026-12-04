const STRING_LIMITS = {
  id: 100,
  label: 120,
  title: 160,
  tag: 80,
  tagClass: 40,
  desc: 1200,
  stars: 80,
  forks: 80,
  license: 80,
  clone: 600,
};

function hasLimitedString(object, key, limit, required = false) {
  const value = object[key];
  if (value === undefined && !required) return true;
  return typeof value === 'string' && value.length <= limit;
}

export function validDevContent(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)
      || !Array.isArray(data.categories) || data.categories.length > 40) return false;

  let totalItems = 0;
  for (const category of data.categories) {
    if (!category || typeof category !== 'object' || Array.isArray(category)
        || !Array.isArray(category.items) || category.items.length > 200
        || !hasLimitedString(category, 'id', STRING_LIMITS.id)
        || !hasLimitedString(category, 'label', STRING_LIMITS.label, true)) return false;
    totalItems += category.items.length;
    if (totalItems > 2000) return false;

    for (const item of category.items) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
      for (const [key, limit] of Object.entries(STRING_LIMITS)) {
        if (key === 'id' || key === 'label') continue;
        if (!hasLimitedString(item, key, limit, ['title', 'tag', 'desc', 'clone'].includes(key))) return false;
      }
    }
  }
  return true;
}

export function wordCount(text) {
  return (String(text || '').match(/\b[\w]+\b/g) || []).length;
}
