const mongoose = require('mongoose');
const ApiError = require('../../utils/ApiError');

function isValidObjectId(id) {
  return typeof id === 'string'
    ? mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id
    : id instanceof mongoose.Types.ObjectId;
}

function ensureValidObjectId(id, label = 'ID') {
  if (!isValidObjectId(id)) {
    throw new ApiError(400, `Invalid ${label} format`);
  }
  return new mongoose.Types.ObjectId(String(id));
}

function toIdString(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (value._id) return String(value._id);
  return String(value);
}

module.exports = { isValidObjectId, ensureValidObjectId, toIdString };
