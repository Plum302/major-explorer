/* ============================================
   📦 DataLoader — JSON data fetching & caching
   ============================================ */
const DataLoader = (() => {
  const cache = new Map();
  const BASE = 'assets/data';

  /**
   * Load JSON data from a file
   * @param {string} path - Relative path from data directory
   */
  async function load(path) {
    if (cache.has(path)) {
      return cache.get(path);
    }

    try {
      const response = await fetch(`${BASE}/${path}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}: ${path}`);
      const data = await response.json();
      cache.set(path, data);
      return data;
    } catch (err) {
      console.error(`Failed to load data: ${path}`, err);
      return null;
    }
  }

  /**
   * Load all categories
   */
  async function getCategories() {
    return await load('categories.json') || [];
  }

  /**
   * Get a single category by ID
   */
  async function getCategory(id) {
    const categories = await getCategories();
    return categories.find(c => c.id === id) || null;
  }

  /**
   * Load detailed major data for a category
   */
  async function getCategoryMajors(categoryId) {
    return await load(`majors/${categoryId}.json`) || { subcategories: [], majors: [] };
  }

  /**
   * Load all reviews
   */
  async function getReviews() {
    return await load('reviews.json') || [];
  }

  /**
   * Build a flat searchable index of all majors
   */
  async function getSearchIndex() {
    if (cache.has('__search_index__')) {
      return cache.get('__search_index__');
    }

    const categories = await getCategories();
    const index = [];

    for (const cat of categories) {
      for (const sub of cat.subcategories) {
        for (const majorName of sub.majors) {
          index.push({
            name: majorName,
            category: cat.name,
            categoryId: cat.id,
            subcategory: sub.name,
            icon: cat.icon,
            tags: cat.tags,
            color: cat.color
          });
        }
      }
    }

    cache.set('__search_index__', index);
    return index;
  }

  /**
   * Get all unique interest tags across categories
   */
  async function getAllTags() {
    const categories = await getCategories();
    const tagSet = new Set();
    const tagCategories = new Map(); // tag -> [categoryIds]

    for (const cat of categories) {
      for (const tag of cat.tags) {
        tagSet.add(tag);
        if (!tagCategories.has(tag)) {
          tagCategories.set(tag, []);
        }
        tagCategories.get(tag).push(cat.id);
      }
    }

    return {
      tags: Array.from(tagSet),
      tagCategories: Object.fromEntries(tagCategories)
    };
  }

  return { load, getCategories, getCategory, getCategoryMajors, getReviews, getSearchIndex, getAllTags };
})();
