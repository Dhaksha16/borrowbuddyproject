
const express = require('express');
const router = express.Router();
const Item = require('../models/Item');

// GET: Fetch all items
router.get('/', async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch items' });
  }
});

// POST: Add a new item
router.post('/', async (req, res) => {
  try {
    const { title, description, category, owner } = req.body;

    if (!title || !description || !category || !owner) {
      return res.status(400).json({
        message: 'Please fill in all required fields'
      });
    }

    const newItem = new Item({
      title,
      description,
      category,
      owner
    });

    const savedItem = await newItem.save();
    res.status(201).json(savedItem);
  } catch (error) {
    res.status(500).json({ message: 'Failed to add item' });
  }
});

module.exports = router;
