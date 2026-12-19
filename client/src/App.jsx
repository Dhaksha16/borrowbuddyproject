
import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api/items';
const REQUEST_URL = 'http://localhost:5000/api/requests';

function App() {
  const [items, setItems] = useState([]);
  const [requests, setRequests] = useState([]);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [requestLoading, setRequestLoading] = useState(true);

  // Add item states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [newCategory, setNewCategory] = useState('Books');
  const [owner, setOwner] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Borrow request states
  const [selectedItem, setSelectedItem] = useState(null);
  const [borrowerName, setBorrowerName] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [requestSubmitting, setRequestSubmitting] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [updatingRequest, setUpdatingRequest] = useState('');

  // Fetch items
  const fetchItems = async () => {
    try {
      const response = await axios.get(API_URL);
      setItems(response.data);
    } catch (error) {
      console.error('Fetch items error:', error);
      setMessage('Unable to load items. Check your backend.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch borrow requests
  const fetchRequests = async () => {
    try {
      const response = await axios.get(REQUEST_URL);
      setRequests(response.data);
    } catch (error) {
      console.error('Fetch requests error:', error);
      setActionMessage('Unable to load borrow requests.');
    } finally {
      setRequestLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
    fetchRequests();
  }, []);

  // Add new item
  const handleAddItem = async (e) => {
    e.preventDefault();
    setMessage('');
    setSubmitting(true);

    try {
      const response = await axios.post(API_URL, {
        title: title.trim(),
        description: description.trim(),
        category: newCategory,
        owner: owner.trim()
      });

      setItems(prevItems => [response.data, ...prevItems]);

      setTitle('');
      setDescription('');
      setNewCategory('Books');
      setOwner('');

      setMessage('Item added successfully!');
    } catch (error) {
      console.error('Add item error:', error);
      setMessage(
        error.response?.data?.message || 'Failed to add item.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Open borrow request form
  const openRequestForm = (item) => {
    setSelectedItem(item);
    setBorrowerName('');
    setRequestMessage('');
  };

  // Submit borrow request
  const handleBorrowRequest = async (e) => {
    e.preventDefault();

    if (!borrowerName.trim()) {
      setRequestMessage('Please enter your name.');
      return;
    }

    setRequestSubmitting(true);
    setRequestMessage('');

    try {
      const response = await axios.post(REQUEST_URL, {
        itemId: selectedItem._id,
        borrowerName: borrowerName.trim()
      });

      setRequestMessage(
        response.data.message || 'Request submitted successfully!'
      );

      await fetchRequests();

      setTimeout(() => {
        setSelectedItem(null);
        setBorrowerName('');
        setRequestMessage('');
      }, 1200);

    } catch (error) {
      console.error('Borrow request error:', error);
      setRequestMessage(
        error.response?.data?.message ||
        'Failed to submit request. Please try again.'
      );
    } finally {
      setRequestSubmitting(false);
    }
  };

  // Accept or reject request
  const handleRequestStatus = async (requestId, status) => {
    setUpdatingRequest(requestId);
    setActionMessage('');

    try {
      const response = await axios.patch(
        `${REQUEST_URL}/${requestId}/status`,
        { status }
      );

      setActionMessage(response.data.message);

      await fetchRequests();
      await fetchItems();

    } catch (error) {
      console.error('Request status error:', error);
      setActionMessage(
        error.response?.data?.message ||
        'Unable to update request status.'
      );
    } finally {
      setUpdatingRequest('');
    }
  };

  // Search and category filter
  const filteredItems = items.filter(item => {
    const matchesSearch = item.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === 'All' || item.category === category;

    return matchesSearch && matchesCategory;
  });

  // Category icons
  const getIcon = (cat) => {
    if (cat === 'Books') return '📚';
    if (cat === 'Electronics') return '🧮';
    if (cat === 'Accessories') return '🎒';
    return '📦';
  };

  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">
        <h2>🎒 BorrowBuddy</h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#items">Browse Items</a>
          <a href="#add-item">Add Item</a>
          <a href="#requests">Requests</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero" id="home">
        <p className="tagline">SHARE MORE • SPEND LESS</p>

        <h1>
          Borrow what you need.<br />
          Share what you have.
        </h1>

        <p>
          Connect with your campus community and share useful
          items with fellow students.
        </p>

        <a href="#items" className="hero-btn">
          Explore Items →
        </a>
      </section>

      {/* Add Item Section */}
      <section className="add-item-section" id="add-item">
        <h2>Share Your Item</h2>
        <p>Have something useful? Add it to the campus community.</p>

        <form className="add-item-form" onSubmit={handleAddItem}>

          <label>Item Title</label>
          <input
            type="text"
            placeholder="Example: Java Programming Book"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            maxLength={80}
          />

          <label>Description</label>
          <textarea
            placeholder="Describe your item..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            required
            maxLength={500}
          />

          <label>Category</label>
          <select
            value={newCategory}
            onChange={e => setNewCategory(e.target.value)}
          >
            <option value="Books">Books</option>
            <option value="Electronics">Electronics</option>
            <option value="Accessories">Accessories</option>
          </select>

          <label>Owner Name</label>
          <input
            type="text"
            placeholder="Enter your name"
            value={owner}
            onChange={e => setOwner(e.target.value)}
            required
            maxLength={60}
          />

          <button
            type="submit"
            className="request-btn"
            disabled={submitting}
          >
            {submitting ? 'Adding Item...' : 'Add Item'}
          </button>

          {message && (
            <p className="form-message" role="status">
              {message}
            </p>
          )}
        </form>
      </section>

      {/* Browse Items Section */}
      <main className="content" id="items">

        <div className="section-heading">
          <div>
            <h2>Explore Available Items</h2>
            <p>Find something useful from your campus community.</p>
          </div>

          <span>{filteredItems.length} Items Found</span>
        </div>

        {/* Search */}
        <input
          className="search"
          placeholder="Search books, calculators..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        {/* Category Filter */}
        <div className="categories">
          {['All', 'Books', 'Electronics', 'Accessories'].map(cat => (
            <button
              key={cat}
              className={category === cat ? 'active' : ''}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Item Cards */}
        {loading ? (
          <p>Loading items...</p>
        ) : (
          <div className="item-grid">

            {filteredItems.length > 0 ? (
              filteredItems.map(item => (
                <div className="item-card" key={item._id}>

                  <div className="item-icon">
                    {getIcon(item.category)}
                  </div>

                  <span className="available">
                    {item.status}
                  </span>

                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <p>Category: {item.category}</p>
                  <p>Owner: {item.owner}</p>

                  <button
                    className="request-btn"
                    disabled={item.status !== 'Available'}
                    onClick={() => openRequestForm(item)}
                  >
                    Request to Borrow
                  </button>

                </div>
              ))
            ) : (
              <p>No items found. Add your first item!</p>
            )}

          </div>
        )}
      </main>

      {/* Borrow Requests Dashboard */}
      <section
        className="content"
        id="requests"
        style={{ paddingTop: '40px', paddingBottom: '50px' }}
      >
        <div className="section-heading">
          <div>
            <h2>Borrow Requests Dashboard</h2>
            <p>Review requests and accept or reject them.</p>
          </div>

          <button
            className="request-btn"
            onClick={fetchRequests}
            disabled={requestLoading}
          >
            Refresh
          </button>
        </div>

        {actionMessage && (
          <p role="status">{actionMessage}</p>
        )}

        {requestLoading ? (
          <p>Loading requests...</p>
        ) : requests.length === 0 ? (
          <p>No borrow requests received yet.</p>
        ) : (
          <div className="item-grid">
            {requests.map(request => (
              <div className="item-card" key={request._id}>

                <div className="item-icon">📩</div>

                <h3>
                  {request.item?.title || 'Item unavailable'}
                </h3>

                <p>
                  <strong>Borrower:</strong> {request.borrowerName}
                </p>

                <p>
                  <strong>Owner:</strong> {request.item?.owner || 'Unknown'}
                </p>

                <p>
                  <strong>Request Date:</strong>{' '}
                  {new Date(request.createdAt).toLocaleDateString()}
                </p>

                <p>
                  <strong>Status:</strong> {request.status}
                </p>

                {request.status === 'Pending' && (
                  <div style={{ display: 'flex', gap: '10px' }}>

                    <button
                      className="request-btn"
                      disabled={updatingRequest === request._id}
                      onClick={() =>
                        handleRequestStatus(request._id, 'Accepted')
                      }
                    >
                      {updatingRequest === request._id
                        ? 'Updating...'
                        : 'Accept'}
                    </button>

                    <button
                      className="request-btn"
                      disabled={updatingRequest === request._id}
                      onClick={() =>
                        handleRequestStatus(request._id, 'Rejected')
                      }
                    >
                      Reject
                    </button>

                  </div>
                )}

                {request.status === 'Accepted' && (
                  <p>✅ This request has been accepted.</p>
                )}

                {request.status === 'Rejected' && (
                  <p>❌ This request has been rejected.</p>
                )}

              </div>
            ))}
          </div>
        )}
      </section>

      {/* Borrow Request Modal */}
      {selectedItem && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
        >
          <form
            onSubmit={handleBorrowRequest}
            style={{
              background: 'white',
              padding: '30px',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '400px',
              color: '#222'
            }}
          >
            <h2>Borrow Item</h2>

            <p>
              You are requesting:
              <strong> {selectedItem.title}</strong>
            </p>

            <label>Your Name</label>

            <input
              type="text"
              placeholder="Enter your name"
              value={borrowerName}
              onChange={e => setBorrowerName(e.target.value)}
              required
              maxLength={60}
              style={{
                width: '100%',
                padding: '12px',
                margin: '10px 0',
                boxSizing: 'border-box'
              }}
            />

            {requestMessage && (
              <p role="status">{requestMessage}</p>
            )}

            <button
              type="submit"
              className="request-btn"
              disabled={requestSubmitting}
            >
              {requestSubmitting ? 'Submitting...' : 'Submit Request'}
            </button>

            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              disabled={requestSubmitting}
              style={{
                marginLeft: '10px',
                padding: '10px',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      {/* Footer */}
      <footer>
        <h3>BorrowBuddy 🎒</h3>
        <p>Building a sharing community, one item at a time.</p>
        <p>© 2026 BorrowBuddy. All rights reserved.</p>
      </footer>

    </div>
  );
}

export default App;

