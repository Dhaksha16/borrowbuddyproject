
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const BorrowRequest = require('../models/BorrowRequest');
const Item = require('../models/Item');

// Test route
router.get('/test', (req, res) => {
  res.send('Request route is working!');
});

// Send borrow request
router.post('/', async (req, res) => {
  try {
    const { itemId, borrowerName } = req.body;

    if (!itemId || !borrowerName) {
      return res.status(400).json({
        message: 'Item ID and borrower name are required'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        message: 'Invalid item ID'
      });
    }

    const item = await Item.findById(itemId);

    if (!item) {
      return res.status(404).json({
        message: 'Item not found'
      });
    }

    if (item.status !== 'Available') {
      return res.status(400).json({
        message: 'This item is not available'
      });
    }

    const existingRequest = await BorrowRequest.findOne({
      item: itemId,
      borrowerName: borrowerName.trim(),
      status: 'Pending'
    });

    if (existingRequest) {
      return res.status(400).json({
        message: 'You already have a pending request'
      });
    }

    const newRequest = await BorrowRequest.create({
      item: itemId,
      borrowerName: borrowerName.trim()
    });

    res.status(201).json({
      message: 'Borrow request submitted successfully',
      request: newRequest
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Failed to submit borrow request'
    });
  }
});

// View all borrow requests
router.get('/', async (req, res) => {
  try {
    const requests = await BorrowRequest.find()
      .populate('item')
      .sort({ createdAt: -1 });

    res.status(200).json(requests);

  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch requests'
    });
  }
});

// Accept or reject a borrow request
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const requestId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({
        message: 'Invalid request ID'
      });
    }

    if (!['Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be Accepted or Rejected'
      });
    }

    const borrowRequest = await BorrowRequest.findById(requestId)
      .populate('item');

    if (!borrowRequest) {
      return res.status(404).json({
        message: 'Borrow request not found'
      });
    }

    if (borrowRequest.status !== 'Pending') {
      return res.status(400).json({
        message: 'This request has already been processed'
      });
    }

    if (!borrowRequest.item) {
      return res.status(404).json({
        message: 'Requested item not found'
      });
    }

    if (status === 'Accepted') {
      if (borrowRequest.item.status !== 'Available') {
        return res.status(400).json({
          message: 'This item is no longer available'
        });
      }

      borrowRequest.item.status = 'Borrowed';
      await borrowRequest.item.save();

      // Reject other pending requests for the same item
      await BorrowRequest.updateMany(
        {
          item: borrowRequest.item._id,
          _id: { $ne: borrowRequest._id },
          status: 'Pending'
        },
        { $set: { status: 'Rejected' } }
      );
    }

    borrowRequest.status = status;
    await borrowRequest.save();

    res.status(200).json({
      message: `Borrow request ${status.toLowerCase()} successfully`,
      request: borrowRequest
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Failed to update request status'
    });
  }
});

module.exports = router;


