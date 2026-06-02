import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function ListingModal({ isOpen, onClose, onSubmit, listing = null }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    imageUrl: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Prefill if editing
  useEffect(() => {
    if (listing) {
      setFormData({
        title: listing.title || '',
        description: listing.description || '',
        price: listing.price || '',
        location: listing.location || '',
        imageUrl: listing.imageUrl || '',
      });
    } else {
      setFormData({
        title: '',
        description: '',
        price: '',
        location: '',
        imageUrl: '',
      });
    }
    setErrors({});
  }, [listing, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear validation error when editing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const tempErrors = {};
    if (!formData.title || formData.title.length < 5) {
      tempErrors.title = 'Title is required and must be at least 5 characters';
    }
    if (!formData.description) {
      tempErrors.description = 'Description is required';
    }
    const priceNum = parseInt(formData.price, 10);
    if (isNaN(priceNum) || priceNum <= 0) {
      tempErrors.price = 'Price must be a positive integer';
    }
    if (!formData.location) {
      tempErrors.location = 'Location is required';
    }
    
    // Quick url validation regex
    const urlPattern = new RegExp(
      '^(https?:\\/\\/)?' + // protocol
        '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|' + // domain name
        '((\\d{1,3}\\.){3}\\d{1,3}))' + // OR ip (v4) address
        '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*' + // port and path
        '(\\?[;&a-z\\d%_.~+=-]*)?' + // query string
        '(\\#[-a-z\\d_]*)?$', // fragment locator
      'i'
    );
    if (!formData.imageUrl || !urlPattern.test(formData.imageUrl)) {
      tempErrors.imageUrl = 'Please provide a valid image URL';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        ...formData,
        price: parseInt(formData.price, 10),
      });
      onClose();
    } catch (err) {
      console.error(err);
      setErrors((prev) => ({ ...prev, server: err.message || 'Action failed.' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={styles.header}>
          <button style={styles.closeBtn} onClick={onClose}>
            <X size={16} />
          </button>
          <h3 style={styles.headerTitle}>{listing ? 'Edit listing' : 'Share your home'}</h3>
          <div style={{ width: '16px' }} /> {/* Spacer to balance header layout */}
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} style={styles.form}>
          {errors.server && <p style={styles.errorTextGlobal}>{errors.server}</p>}

          {/* Title input */}
          <div className="form-group-hotelbnb" style={errors.title ? styles.errorBorder : {}}>
            <label htmlFor="title">Title</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Cozy Cabin in the Woods"
            />
          </div>
          {errors.title && <p style={styles.errorText}>{errors.title}</p>}

          {/* Location input */}
          <div className="form-group-hotelbnb" style={errors.location ? styles.errorBorder : {}}>
            <label htmlFor="location">Location</label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g. Manali, Himachal Pradesh"
            />
          </div>
          {errors.location && <p style={styles.errorText}>{errors.location}</p>}

          {/* Price input */}
          <div className="form-group-hotelbnb" style={errors.price ? styles.errorBorder : {}}>
            <label htmlFor="price">Price per night ($)</label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="e.g. 150"
            />
          </div>
          {errors.price && <p style={styles.errorText}>{errors.price}</p>}

          {/* Image URL input */}
          <div className="form-group-hotelbnb" style={errors.imageUrl ? styles.errorBorder : {}}>
            <label htmlFor="imageUrl">Image URL</label>
            <input
              type="text"
              id="imageUrl"
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleChange}
              placeholder="e.g. https://images.unsplash.com/photo-..."
            />
          </div>
          {errors.imageUrl && <p style={styles.errorText}>{errors.imageUrl}</p>}

          {/* Description input */}
          <div
            className="form-group-hotelbnb"
            style={{
              ...styles.textareaGroup,
              ...(errors.description ? styles.errorBorder : {}),
            }}
          >
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Tell guests about your home's unique amenities, rooms, and surroundings..."
            />
          </div>
          {errors.description && <p style={styles.errorText}>{errors.description}</p>}

          {/* Image Preview */}
          {formData.imageUrl && !errors.imageUrl && (
            <div style={styles.previewContainer}>
              <p style={styles.previewLabel}>Listing Image Preview</p>
              <img
                src={formData.imageUrl}
                alt="Preview"
                style={styles.previewImage}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
          )}

          {/* Footer CTAs */}
          <div style={styles.footer}>
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : listing ? 'Save changes' : 'Publish listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 24px',
    borderBottom: '1px solid var(--color-hairline)',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4px',
    borderRadius: 'var(--rounded-full)',
    transition: 'background-color 0.1s ease',
    ':hover': {
      backgroundColor: 'var(--color-surface-soft)',
    },
  },
  headerTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: 'var(--color-ink)',
    textAlign: 'center',
    flex: 1,
  },
  form: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
  },
  textareaGroup: {
    height: '120px',
  },
  errorBorder: {
    borderColor: 'var(--color-error)',
  },
  errorText: {
    color: 'var(--color-error)',
    fontSize: '12px',
    fontWeight: '500',
    marginTop: '-12px',
    marginBottom: '16px',
  },
  errorTextGlobal: {
    color: 'var(--color-error)',
    backgroundColor: '#fff1f0',
    border: '1px solid #ffa39e',
    padding: '10px 12px',
    borderRadius: 'var(--rounded-sm)',
    fontSize: '14px',
    fontWeight: '500',
    marginBottom: '16px',
  },
  previewContainer: {
    marginBottom: '20px',
  },
  previewLabel: {
    fontSize: '11px',
    fontWeight: '700',
    color: 'var(--color-muted)',
    textTransform: 'uppercase',
    marginBottom: '6px',
  },
  previewImage: {
    width: '100%',
    height: '180px',
    objectFit: 'cover',
    borderRadius: 'var(--rounded-sm)',
    border: '1px solid var(--color-hairline)',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    borderTop: '1px solid var(--color-hairline-soft)',
    paddingTop: '20px',
    marginTop: '12px',
  },
};
