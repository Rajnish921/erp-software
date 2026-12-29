const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    module: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
  },
  { timestamps: true, collection: 'Permissions' }
);

module.exports = mongoose.model('Permission', permissionSchema);
