const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  owner: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Available', 'Borrowed'],
    default: 'Available'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Item', itemSchema);