import { useState, useMemo, useRef } from 'react';
import { CATEGORIES, COLORS, IMAGE_CONFIG } from '../config/config.js';
import {
  getTodayISO,
  isValidContact,
  validateImageFile,
  compressImage,
} from '../lib/utils.js';
import { useApp } from '../context/AppContext.jsx';

export default function ItemForm({ initialValues = null, onSubmit }) {
  const { currentUser, knownCities, venuesByCity, addToast } = useApp();
  const fileInputRef = useRef(null);
  const today = getTodayISO();

  const [form, setForm] = useState({
    type: initialValues?.type || 'lost',
    title: initialValues?.title || '',
    description: initialValues?.description || '',
    category: initialValues?.category || CATEGORIES[0],
    color: initialValues?.color || '',
    brand: initialValues?.brand || '',
    image: initialValues?.image || '',
    date: initialValues?.date || today,
    city: initialValues?.city || '',
    venue: initialValues?.venue || '',
    spot: initialValues?.spot || '',
    ownerName: initialValues?.ownerName || currentUser || '',
    contact: initialValues?.contact || '',
  });

  const [errors, setErrors] = useState({});
  const [compressing, setCompressing] = useState(false);

  const venueSuggestions = useMemo(() => {
    const key = form.city.trim().toLowerCase();
    return key ? venuesByCity[key] || [] : [];
  }, [form.city, venuesByCity]);

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const check = validateImageFile(file);
    if (!check.valid) {
      setErrors((prev) => ({ ...prev, image: check.error }));
      e.target.value = '';
      return;
    }

    setCompressing(true);
    setErrors((prev) => ({ ...prev, image: '' }));
    try {
      const dataUrl = await compressImage(file);
      setField('image', dataUrl);
      addToast('Photo compressed and ready.', 'info', 2200);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        image: err.message || 'Could not process the uploaded image.',
      }));
    } finally {
      setCompressing(false);
    }
  };

  const removeImage = () => {
    setField('image', '');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim() || form.title.trim().length < 3) {
      next.title = 'Enter a short title (at least 3 characters).';
    }
    if (!form.description.trim() || form.description.trim().length < 6) {
      next.description = 'Add a brief description so others can identify the item.';
    }
    if (!form.category) {
      next.category = 'Select a category.';
    }
    if (!form.date) {
      next.date = 'Choose the date.';
    } else if (form.date > today) {
      next.date = 'Date cannot be in the future.';
    }
    if (!form.city.trim()) {
      next.city = 'City is required for accurate matching.';
    }
    if (!form.venue.trim()) {
      next.venue = 'Area is required.';
    }
    if (!form.ownerName.trim() || form.ownerName.trim().length < 2) {
      next.ownerName = 'Reporter name is required.';
    }
    if (!form.contact.trim()) {
      next.contact = 'Enter a phone number.';
    } else if (!isValidContact(form.contact)) {
      next.contact = 'Enter a valid phone number.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (compressing) return;
    if (!validate()) {
      addToast('Please fix the highlighted fields.', 'warning', 3200);
      return;
    }

    onSubmit({
      type: form.type,
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      color: form.color.trim(),
      brand: form.brand.trim(),
      image: form.image,
      date: form.date,
      city: form.city.trim(),
      venue: form.venue.trim(),
      spot: form.spot.trim(),
      ownerName: form.ownerName.trim(),
      contact: form.contact.trim(),
    });
  };

  return (
    <form className="item-form" onSubmit={handleSubmit} noValidate>
      {/* Type Toggle */}
      <div className="form-type-toggle" role="group" aria-label="Report type">
        <button
          type="button"
          className={`form-type-btn ${form.type === 'lost' ? 'active-lost' : ''}`}
          aria-pressed={form.type === 'lost'}
          onClick={() => setField('type', 'lost')}
        >
          I Lost an Item
        </button>
        <button
          type="button"
          className={`form-type-btn ${form.type === 'found' ? 'active-found' : ''}`}
          aria-pressed={form.type === 'found'}
          onClick={() => setField('type', 'found')}
        >
          I Found an Item
        </button>
      </div>

      <div className="form-grid">
        <div className="form-span-2">
          <label htmlFor="item-title" className="field-label">
            Title <span className="field-required">*</span>
          </label>
          <input
            id="item-title"
            type="text"
            className={`input ${errors.title ? 'has-error' : ''}`}
            placeholder={
              form.type === 'lost'
                ? 'e.g. Lost black Apple earbuds'
                : 'e.g. Found black AirPods near cafeteria'
            }
            maxLength={90}
            value={form.title}
            onChange={(e) => setField('title', e.target.value)}
            aria-invalid={Boolean(errors.title)}
          />
          {errors.title ? <span className="field-error">{errors.title}</span> : null}
        </div>

        <div className="form-span-2">
          <label htmlFor="item-desc" className="field-label">
            Description <span className="field-required">*</span>
          </label>
          <textarea
            id="item-desc"
            className={`textarea ${errors.description ? 'has-error' : ''}`}
            placeholder="Describe distinguishing marks, case color, stickers, contents..."
            maxLength={500}
            value={form.description}
            onChange={(e) => setField('description', e.target.value)}
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description ? <span className="field-error">{errors.description}</span> : null}
        </div>

        <div>
          <label htmlFor="item-category" className="field-label">
            Category <span className="field-required">*</span>
          </label>
          <select
            id="item-category"
            className={`select ${errors.category ? 'has-error' : ''}`}
            value={form.category}
            onChange={(e) => setField('category', e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category ? <span className="field-error">{errors.category}</span> : null}
        </div>

        <div>
          <label htmlFor="item-color" className="field-label">
            Primary color
          </label>
          <select
            id="item-color"
            className="select"
            value={form.color}
            onChange={(e) => setField('color', e.target.value)}
          >
            <option value="">Not sure / unspecified</option>
            {COLORS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="item-brand" className="field-label">
            Brand <span className="muted" style={{ fontWeight: 400 }}>(optional)</span>
          </label>
          <input
            id="item-brand"
            type="text"
            className="input"
            placeholder="e.g. Apple, Samsung, Milton, Fossil"
            maxLength={50}
            value={form.brand}
            onChange={(e) => setField('brand', e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="item-date" className="field-label">
            Date {form.type === 'lost' ? 'lost' : 'found'} <span className="field-required">*</span>
          </label>
          <input
            id="item-date"
            type="date"
            max={today}
            className={`input ${errors.date ? 'has-error' : ''}`}
            value={form.date}
            onChange={(e) => setField('date', e.target.value)}
            aria-invalid={Boolean(errors.date)}
          />
          {errors.date ? <span className="field-error">{errors.date}</span> : null}
        </div>

        {/* Image Upload */}
        <div className="form-span-2">
          <label htmlFor="item-image" className="field-label">
            Photo <span className="muted" style={{ fontWeight: 400 }}>(optional, max 5 MB)</span>
          </label>
          <div className="upload-zone">
            {form.image ? (
              <img src={form.image} alt="Uploaded preview" className="upload-preview" />
            ) : (
              <div
                className="upload-preview"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: 'var(--muted)',
                }}
                aria-hidden="true"
              >
                No photo
              </div>
            )}
            <div className="upload-controls">
              <input
                ref={fileInputRef}
                id="item-image"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageChange}
              />
              {compressing ? (
                <span className="field-hint" style={{ margin: 0 }}>
                  Compressing image...
                </span>
              ) : null}
              {form.image ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ alignSelf: 'flex-start' }}
                  onClick={removeImage}
                >
                  Remove photo
                </button>
              ) : null}
            </div>
          </div>
          {errors.image ? <span className="field-error">{errors.image}</span> : null}
        </div>
      </div>

      <div className="form-grid">
        <div>
          <label htmlFor="item-city" className="field-label">
            City <span className="field-required">*</span>
          </label>
          <input
            id="item-city"
            type="text"
            list="city-suggestions"
            className={`input ${errors.city ? 'has-error' : ''}`}
            placeholder="e.g. Bengaluru"
            maxLength={60}
            value={form.city}
            onChange={(e) => setField('city', e.target.value)}
            aria-invalid={Boolean(errors.city)}
          />
          <datalist id="city-suggestions">
            {knownCities.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          {errors.city ? <span className="field-error">{errors.city}</span> : null}
        </div>

        <div>
          <label htmlFor="item-venue" className="field-label">
            Area <span className="field-required">*</span>
          </label>
          <input
            id="item-venue"
            type="text"
            list="venue-suggestions"
            className={`input ${errors.venue ? 'has-error' : ''}`}
            placeholder="e.g. Banashankari, Koramangala, PES University"
            maxLength={80}
            value={form.venue}
            onChange={(e) => setField('venue', e.target.value)}
            aria-invalid={Boolean(errors.venue)}
          />
          <datalist id="venue-suggestions">
            {venueSuggestions.map((v) => (
              <option key={v} value={v} />
            ))}
          </datalist>
          {errors.venue ? <span className="field-error">{errors.venue}</span> : null}
        </div>

        <div className="form-span-2">
          <label htmlFor="item-spot" className="field-label">
            Exact spot <span className="muted" style={{ fontWeight: 400 }}>(optional)</span>
          </label>
          <input
            id="item-spot"
            type="text"
            className="input"
            placeholder="e.g. cafeteria, 2nd floor, near main gate"
            maxLength={100}
            value={form.spot}
            onChange={(e) => setField('spot', e.target.value)}
          />
        </div>
      </div>

      <div className="form-grid">
        <div>
          <label htmlFor="item-owner" className="field-label">
            Your name <span className="field-required">*</span>
          </label>
          <input
            id="item-owner"
            type="text"
            className={`input ${errors.ownerName ? 'has-error' : ''}`}
            maxLength={40}
            value={form.ownerName}
            onChange={(e) => setField('ownerName', e.target.value)}
            aria-invalid={Boolean(errors.ownerName)}
          />
          {errors.ownerName ? <span className="field-error">{errors.ownerName}</span> : null}
        </div>

        <div>
          <label htmlFor="item-contact" className="field-label">
            Phone number <span className="field-required">*</span>
          </label>
          <input
            id="item-contact"
            type="tel"
            inputMode="tel"
            className={`input ${errors.contact ? 'has-error' : ''}`}
            placeholder="e.g. +91 98765 43210"
            maxLength={20}
            value={form.contact}
            onChange={(e) => setField('contact', e.target.value)}
            aria-invalid={Boolean(errors.contact)}
          />
          {errors.contact ? <span className="field-error">{errors.contact}</span> : null}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 6 }}>
        <button type="submit" className="btn btn-primary" disabled={compressing}>
          {form.type === 'lost' ? 'Post Lost Report & Find Matches' : 'Post Found Report & Find Owners'}
        </button>
      </div>
    </form>
  );
}
