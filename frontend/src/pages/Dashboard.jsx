import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ListingCard from '../components/ListingCard';
import ListingModal from '../components/ListingModal';
import ConfirmModal from '../components/ConfirmModal';
import { Search, Home, MapPin, DollarSign, Filter, RefreshCw } from 'lucide-react';

export default function Dashboard({ viewMode = 'all', onCreateListingTrigger, setOnCreateListingTrigger }) {
  const { apiRequest, user, isAuthenticated } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search filter states
  const [searchWhere, setSearchWhere] = useState('');
  const [searchPrice, setSearchPrice] = useState('');
  const [searchTitle, setSearchTitle] = useState('');

  // Modals state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState(null);
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteListingId, setDeleteListingId] = useState(null);

  const fetchListings = async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams();
      if (searchWhere) queryParams.append('location', searchWhere);
      if (searchPrice) queryParams.append('maxPrice', searchPrice);
      if (searchTitle) queryParams.append('search', searchTitle);

      const queryString = queryParams.toString();
      const endpoint = `/listings${queryString ? `?${queryString}` : ''}`;
      
      const data = await apiRequest(endpoint);
      if (data.success) {
        setListings(data.listings);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve properties. Check connection.');
    } finally {
      setLoading(false);
    }
  };

  // Run search on mount & when viewMode updates
  useEffect(() => {
    fetchListings();
  }, [viewMode]);

  // Handle external trigger for new listing creation
  useEffect(() => {
    if (onCreateListingTrigger) {
      setSelectedListing(null);
      setIsEditModalOpen(true);
      setOnCreateListingTrigger(false);
    }
  }, [onCreateListingTrigger]);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    fetchListings();
  };

  const handleResetFilters = () => {
    setSearchWhere('');
    setSearchPrice('');
    setSearchTitle('');
    setListings([]);
    setTimeout(() => {
      // Small timeout to allow state updates
      fetchListings();
    }, 50);
  };

  const handleCreateOrUpdateListing = async (formData) => {
    if (selectedListing) {
      // Update
      const data = await apiRequest(`/listings/${selectedListing.id}`, {
        method: 'PUT',
        body: JSON.stringify(formData),
      });
      if (data.success) {
        setListings((prev) =>
          prev.map((l) => (l.id === selectedListing.id ? data.listing : l))
        );
      }
    } else {
      // Create
      const data = await apiRequest('/listings', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      if (data.success) {
        setListings((prev) => [data.listing, ...prev]);
      }
    }
  };

  const handleDeleteListing = async () => {
    if (!deleteListingId) return;
    try {
      const data = await apiRequest(`/listings/${deleteListingId}`, {
        method: 'DELETE',
      });
      if (data.success) {
        setListings((prev) => prev.filter((l) => l.id !== deleteListingId));
      }
    } catch (err) {
      alert(err.message || 'Failed to delete listing.');
    } finally {
      setIsDeleteModalOpen(false);
      setDeleteListingId(null);
    }
  };

  // Filter local state based on viewMode ('mylistinigs')
  const displayedListings = viewMode === 'mylistinigs' && isAuthenticated
    ? listings.filter((l) => l.userId === user.id)
    : listings;

  return (
    <div style={styles.container}>
      {/* Signature Global Search Bar */}
      <form onSubmit={handleSearchSubmit} style={styles.searchBarWrapper}>
        <div style={styles.searchBarPill}>
          {/* Segment 1: Where */}
          <div style={styles.searchFieldSegment}>
            <label style={styles.searchSegmentLabel}>Where</label>
            <input
              type="text"
              placeholder="Search destinations"
              value={searchWhere}
              onChange={(e) => setSearchWhere(e.target.value)}
              style={styles.searchInput}
            />
          </div>
          
          <div style={styles.dividerHairline} />

          {/* Segment 2: Max Price */}
          <div style={styles.searchFieldSegment}>
            <label style={styles.searchSegmentLabel}>Price</label>
            <input
              type="number"
              placeholder="Max budget ($)"
              value={searchPrice}
              onChange={(e) => setSearchPrice(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          <div style={styles.dividerHairline} />

          {/* Segment 3: Keyword/Title */}
          <div style={styles.searchFieldSegment}>
            <label style={styles.searchSegmentLabel}>Keyword</label>
            <input
              type="text"
              placeholder="e.g. pool, cabin"
              value={searchTitle}
              onChange={(e) => setSearchTitle(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          {/* Search Orb */}
          <button type="submit" style={styles.searchOrb} title="Search listings">
            <Search size={16} color="#ffffff" style={{ strokeWidth: 3 }} />
          </button>
        </div>
      </form>

      {/* Grid Header Utilities */}
      <div style={styles.dashboardHeader}>
        <div>
          <h2 style={styles.title}>
            {viewMode === 'mylistinigs' ? 'My properties' : 'Inspiration for future getaways'}
          </h2>
          <p style={styles.subtitle}>
            {viewMode === 'mylistinigs'
              ? 'Manage listings you have shared on the network'
              : 'Explore unique homes, cabins, and penthouses'}
          </p>
        </div>

        <div style={styles.filtersActions}>
          <button style={styles.resetBtn} onClick={handleResetFilters} title="Reset filters">
            <RefreshCw size={14} style={{ marginRight: '6px' }} />
            Reset Filters
          </button>
        </div>
      </div>

      {/* Error and Loading indicators */}
      {loading ? (
        <div style={styles.infoState}>
          <div style={styles.spinner} />
          <p style={styles.infoText}>Searching for matching stays...</p>
        </div>
      ) : error ? (
        <div style={styles.infoState}>
          <p style={{ ...styles.infoText, color: 'var(--color-error)' }}>{error}</p>
          <button className="btn-secondary" style={{ marginTop: '12px' }} onClick={fetchListings}>
            Try again
          </button>
        </div>
      ) : displayedListings.length === 0 ? (
        <div style={styles.infoState}>
          <Home size={48} color="var(--color-muted-soft)" style={{ marginBottom: '16px' }} />
          <p style={styles.infoText}>No listings found matching your search options.</p>
          <button className="btn-secondary" style={{ marginTop: '12px' }} onClick={handleResetFilters}>
            Clear all filters
          </button>
        </div>
      ) : (
        /* Listings Responsive Grid */
        <div style={styles.grid}>
          {displayedListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              onEdit={(l) => {
                setSelectedListing(l);
                setIsEditModalOpen(true);
              }}
              onDelete={(id) => {
                setDeleteListingId(id);
                setIsDeleteModalOpen(true);
              }}
            />
          ))}
        </div>
      )}

      {/* Listing Create/Edit Modal */}
      <ListingModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedListing(null);
        }}
        onSubmit={handleCreateOrUpdateListing}
        listing={selectedListing}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeleteListingId(null);
        }}
        onConfirm={handleDeleteListing}
        title="Delete listing"
        message="Are you sure you want to delete this listing? This action cannot be undone and this home will be removed from search results immediately."
      />
    </div>
  );
}

const styles = {
  container: {
    paddingBottom: 'var(--spacing-section)',
  },
  searchBarWrapper: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: 'var(--spacing-xl)',
  },
  searchBarPill: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'var(--color-canvas)',
    border: '1px solid var(--color-hairline)',
    borderRadius: 'var(--rounded-full)',
    height: '66px',
    width: '100%',
    maxWidth: '840px',
    boxShadow: 'var(--shadow-tier)',
    padding: '0 8px 0 24px',
    transition: 'box-shadow 0.15s ease',
  },
  searchFieldSegment: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '4px 8px',
    overflow: 'hidden',
  },
  searchSegmentLabel: {
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    color: 'var(--color-ink)',
    marginBottom: '2px',
    letterSpacing: '0.5px',
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    fontSize: '14px',
    color: 'var(--color-muted)',
    width: '100%',
    padding: '2px 0',
  },
  dividerHairline: {
    width: '1px',
    height: '32px',
    backgroundColor: 'var(--color-hairline)',
    margin: '0 12px',
  },
  searchOrb: {
    width: '48px',
    height: '48px',
    borderRadius: 'var(--rounded-full)',
    backgroundColor: 'var(--color-primary)',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.15s ease',
    marginLeft: 'auto',
    flexShrink: 0,
    outline: 'none',
    ':active': {
      backgroundColor: 'var(--color-primary-active)',
    },
  },
  dashboardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 'var(--spacing-lg)',
    flexWrap: 'wrap',
    gap: '16px',
  },
  title: {
    fontSize: '22px',
    fontWeight: '600',
    color: 'var(--color-ink)',
    letterSpacing: '-0.3px',
  },
  subtitle: {
    fontSize: '14px',
    color: 'var(--color-muted)',
    marginTop: '2px',
  },
  filtersActions: {
    display: 'flex',
    gap: '12px',
  },
  resetBtn: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'var(--color-canvas)',
    border: '1px solid var(--color-hairline)',
    borderRadius: 'var(--rounded-full)',
    padding: '8px 16px',
    fontSize: '13px',
    fontWeight: '600',
    color: 'var(--color-ink)',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
    outline: 'none',
    ':hover': {
      backgroundColor: 'var(--color-surface-soft)',
    },
  },
  grid: {
    display: 'grid',
    // Responsive grid layout (columns change based on viewport width, mapped via media queries inside index.html / CSS or inline media query class equivalents)
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '24px',
  },
  infoState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 24px',
    textAlign: 'center',
    backgroundColor: 'var(--color-surface-soft)',
    borderRadius: 'var(--rounded-md)',
    border: '1px dashed var(--color-hairline)',
  },
  infoText: {
    fontSize: '15px',
    fontWeight: '500',
    color: 'var(--color-muted)',
  },
  spinner: {
    width: '32px',
    height: '32px',
    border: '3px solid var(--color-hairline)',
    borderTopColor: 'var(--color-primary)',
    borderRadius: 'var(--rounded-full)',
    animation: 'spin 0.8s linear infinite',
    marginBottom: '16px',
  },
};
