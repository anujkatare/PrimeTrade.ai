import React, { useState } from 'react';
import { Heart, Edit, Trash2, MapPin, DollarSign } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ListingCard({ listing, onEdit, onDelete }) {
  const { user } = useAuth();
  const [isSaved, setIsSaved] = useState(false);

  // Authorizations: user is owner or user is admin
  const canModify = user && (user.role === 'admin' || user.id === listing.userId);
  const ownerName = listing.owner ? listing.owner.username : 'User';

  return (
    <div style={styles.card} className="card-hover-float">
      {/* Photo Plate */}
      <div style={styles.imageWrapper}>
        <img
          src={listing.imageUrl}
          alt={listing.title}
          style={styles.image}
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80';
          }}
        />

        {/* Floating Badge (Guest Favorite) */}
        {listing.price % 3 === 0 && (
          <div style={styles.badgeContainer}>
            <span style={styles.badgeText}>Guest favorite</span>
          </div>
        )}

        {/* Heart Save Icon */}
        <button style={styles.heartBtn} onClick={() => setIsSaved(!isSaved)}>
          <Heart
            size={18}
            fill={isSaved ? 'var(--color-primary)' : 'rgba(0,0,0,0.5)'}
            color={isSaved ? 'var(--color-primary)' : '#ffffff'}
            style={{ strokeWidth: isSaved ? 0 : 2 }}
          />
        </button>

        {/* Action Overlay */}
        {canModify && (
          <div style={styles.actionOverlay}>
            <button
              style={{ ...styles.actionBtn, backgroundColor: '#ffffff' }}
              onClick={(e) => {
                e.stopPropagation();
                onEdit(listing);
              }}
              title="Edit listing"
            >
              <Edit size={14} color="var(--color-ink)" />
            </button>
            <button
              style={{ ...styles.actionBtn, backgroundColor: '#ffffff' }}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(listing.id);
              }}
              title="Delete listing"
            >
              <Trash2 size={14} color="var(--color-error)" />
            </button>
          </div>
        )}
      </div>

      {/* Meta block */}
      <div style={styles.metaBlock}>
        <div style={styles.metaHeader}>
          <h4 style={styles.title} title={listing.title}>{listing.title}</h4>
          <span style={styles.rating}>★ 4.81</span>
        </div>

        <div style={styles.locationRow}>
          <MapPin size={12} color="var(--color-muted)" style={{ marginRight: '3px' }} />
          <span style={styles.locationText}>{listing.location}</span>
        </div>

        <p style={styles.ownerText}>Hosted by {ownerName}</p>
        
        <p style={styles.descriptionText} title={listing.description}>
          {listing.description}
        </p>

        <div style={styles.priceRow}>
          <span style={styles.priceText}>${listing.price}</span>
          <span style={styles.priceUnitText}> night</span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    cursor: 'pointer',
    borderRadius: 'var(--rounded-md)',
    overflow: 'hidden',
    border: '1px solid var(--color-hairline-soft)',
    backgroundColor: 'var(--color-canvas)',
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    aspectRatio: '1/1', // Force perfect square matching Airbnb property cards
    backgroundColor: 'var(--color-surface-soft)',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.4s ease',
  },
  badgeContainer: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    backgroundColor: 'var(--color-canvas)',
    padding: '4px 10px',
    borderRadius: 'var(--rounded-full)',
    boxShadow: 'var(--shadow-tier)',
    display: 'flex',
    alignItems: 'center',
    zIndex: 10,
  },
  badgeText: {
    fontSize: '11px',
    fontWeight: '600',
    color: 'var(--color-ink)',
    fontFamily: 'Inter, sans-serif',
  },
  heartBtn: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    outline: 'none',
  },
  actionOverlay: {
    position: 'absolute',
    bottom: '12px',
    right: '12px',
    display: 'flex',
    gap: '6px',
    zIndex: 10,
  },
  actionBtn: {
    width: '28px',
    height: '28px',
    borderRadius: 'var(--rounded-full)',
    border: 'none',
    boxShadow: 'var(--shadow-tier)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.15s ease',
    outline: 'none',
    ':hover': {
      transform: 'scale(1.1)',
    },
  },
  metaBlock: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  metaHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '8px',
  },
  title: {
    fontSize: '15px',
    fontWeight: '600',
    color: 'var(--color-ink)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    flex: 1,
  },
  rating: {
    fontSize: '14px',
    color: 'var(--color-ink)',
    fontWeight: '500',
    whiteSpace: 'nowrap',
  },
  locationRow: {
    display: 'flex',
    alignItems: 'center',
  },
  locationText: {
    fontSize: '13px',
    color: 'var(--color-muted)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  ownerText: {
    fontSize: '12px',
    color: 'var(--color-muted)',
    fontWeight: '500',
  },
  descriptionText: {
    fontSize: '13px',
    color: 'var(--color-muted-soft)',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    margin: '4px 0',
  },
  priceRow: {
    marginTop: '4px',
    display: 'flex',
    alignItems: 'baseline',
  },
  priceText: {
    fontSize: '15px',
    fontWeight: '700',
    color: 'var(--color-ink)',
  },
  priceUnitText: {
    fontSize: '13px',
    color: 'var(--color-muted)',
  },
};
