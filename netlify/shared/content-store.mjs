import seedCatalog from '../../dev_content.json' with { type: 'json' };

export { seedCatalog };

export async function loadCatalog() {
  return seedCatalog;
}
