const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parsePagination(query = {}) {
  const page = Math.max(parseInt(query.page || String(DEFAULT_PAGE), 10) || DEFAULT_PAGE, 1);
  const limit = Math.min(
    Math.max(parseInt(query.limit || String(DEFAULT_LIMIT), 10) || DEFAULT_LIMIT, 1),
    MAX_LIMIT
  );
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

function parseSort(query = {}, allowedFields = ['createdAt'], defaultSort = { createdAt: -1 }) {
  const sortBy = typeof query.sortBy === 'string' ? query.sortBy.trim() : '';
  const sortOrder = query.sortOrder === 'asc' || query.sortOrder === '1' ? 1 : -1;

  if (!sortBy || !allowedFields.includes(sortBy)) {
    return defaultSort;
  }

  return { [sortBy]: sortOrder };
}

function buildSearchFilter(searchText, fields = []) {
  const clean = typeof searchText === 'string' ? searchText.trim() : '';
  if (!clean || fields.length === 0) return null;
  const regex = new RegExp(escapeRegex(clean), 'i');
  return { $or: fields.map((field) => ({ [field]: regex })) };
}

function formatPaginatedResponse(items, total, page, limit) {
  const pages = Math.max(Math.ceil(total / limit), 1);
  return {
    items,
    pagination: {
      page,
      limit,
      total,
      pages,
      hasNext: page < pages,
      hasPrev: page > 1,
    },
  };
}

module.exports = {
  escapeRegex,
  parsePagination,
  parseSort,
  buildSearchFilter,
  formatPaginatedResponse,
};
