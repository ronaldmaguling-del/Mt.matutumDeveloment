export const RESOURCE_STORAGE_KEY = "lunsod-community-resources";

export const RESOURCE_CATEGORIES = [
  "Language",
  "Culture & archives",
  "Land & environment",
  "Community services",
  "Learning & research",
];

export function isPublicHttpUrl(value) {
  if (!value) return false;
  try {
    const protocol = new URL(value).protocol;
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

export function validateResource(input) {
  const title = input.title?.trim();
  const category = input.category?.trim();
  const steward = input.steward?.trim();
  const description = input.description?.trim();
  const url = input.url?.trim() || "";

  if (!title || !category || !steward || !description) {
    throw new Error("Complete all required fields.");
  }
  if (!RESOURCE_CATEGORIES.includes(category)) {
    throw new Error("Choose a valid resource category.");
  }
  if (input.consent !== true) {
    throw new Error("Confirm you have permission to share this resource publicly.");
  }
  if (url) {
    if (!isPublicHttpUrl(url)) {
      try {
        new URL(url);
      } catch {
        throw new Error("Enter a valid public web link.");
      }
      throw new Error("Resource links must use http or https.");
    }
  }

  return {
    id: globalThis.crypto.randomUUID(),
    title,
    category,
    steward,
    description,
    url,
    createdAt: new Date().toISOString(),
  };
}

export function filterResources(resources, { query = "", category = "all" } = {}) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return resources.filter((resource) => {
    const categoryMatches = category === "all" || resource.category === category;
    const searchable = [resource.title, resource.category, resource.steward, resource.description]
      .join(" ")
      .toLocaleLowerCase();
    return categoryMatches && (!normalizedQuery || searchable.includes(normalizedQuery));
  });
}
