import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronRight, Heart, ShieldCheck, Star } from 'lucide-react';
import { formatINR } from '../utils/budgetCalculator.js';
import { filterWeekendDeals } from '../utils/portalFilters.js';

const CATALOG_BASE = import.meta.env.VITE_CATALOG_API_URL ||
  (import.meta.env.DEV ? 'http://127.0.0.1:3001' : '/api');

export default function WeekendDeals({ deals, isInWishlist, toggleWishlist }) {
  const [maxPrice, setMaxPrice] = useState('');
  const [vipOnly, setVipOnly] = useState(false);
  const [sort, setSort] = useState('featured');
  const [catalog, setCatalog] = useState({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();

    async function loadDeals() {
      try {
        const response = await fetch(`${CATALOG_BASE.replace(/\/$/, '')}/weekendDeals`, {
          signal: AbortSignal.any([request.signal, AbortSignal.timeout(5000)]),
        });
        if (!response.ok) throw new Error(`Catalogue returned HTTP ${response.status}`);
        const items = await response.json();
        if (!Array.isArray(items)) throw new Error('Expected a list of weekend deals.');
        if (!request.signal.aborted) setCatalog({ status: 'ready', items });
      } catch {
        if (!request.signal.aborted) setCatalog({ status: 'offline' });
      }
    }

    loadDeals();
    return () => request.abort();
  }, [attempt]);

  const availableDeals = catalog.items ?? deals;
  const matches = filterWeekendDeals(availableDeals, { maxPrice, vipOnly, sort });

  function reset() {
    setMaxPrice('');
    setVipOnly(false);
    setSort('featured');
  }

  return (
    <section style={{ marginBottom: 56 }}>
      <div className="section-header-row">
        <div>
          <h2 className="section-main-title">Last-minute weekend deals</h2>
          <p className="section-main-sub">Sample weekend offers and member pricing from the demo catalogue.</p>
        </div>
        <Link className="section-action-btn" to="/explore">
          <span>Browse destinations</span>
          <ChevronRight size={16} />
        </Link>
      </div>

      <div className="weekend-filters">
        <label>
          Maximum nightly price (₹)
          <input type="number" min="0" placeholder="Any price" value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)} />
        </label>
        <label>
          Sort by
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="featured">Featured</option>
            <option value="low">Price low to high</option>
            <option value="high">Price high to low</option>
          </select>
        </label>
        <label className="weekend-vip-toggle">
          <input type="checkbox" checked={vipOnly} onChange={(event) => setVipOnly(event.target.checked)} />
          VIP Access only
        </label>
        <button type="button" className="btn btn-outline" onClick={reset}>Reset filters</button>
      </div>
      {catalog.status === 'loading' && <p role="status">Loading weekend deals…</p>}
      {catalog.status === 'offline' && (
        <div className="weekend-filters">
          <span role="status">Catalogue unavailable. Showing built-in deals.</span>
          <button type="button" className="btn btn-outline" onClick={() => {
            setCatalog({ status: 'loading' });
            setAttempt((previous) => previous + 1);
          }}>Retry</button>
        </div>
      )}
      <p role="status">
        {availableDeals.length === 0
          ? 'No weekend deals are available.'
          : matches.length === 0 ? 'No deals match these filters.' : `${matches.length} of ${availableDeals.length} deals`}
      </p>
      <div className="hotel-deals-grid">
        {matches.map((deal) => (
          <div className="hotel-deal-card" key={deal.id}>
            <div className="hotel-card-image-wrap">
              <img loading="lazy" decoding="async" src={deal.image} alt={deal.name} className="hotel-card-img" />
              {deal.vipAccess && (
                <div className="hotel-vip-badge">
                  <ShieldCheck size={12} style={{ display: 'inline', marginRight: 3, verticalAlign: 'middle' }} />
                  VIP Access
                </div>
              )}
              <button
                type="button"
                className={`hotel-wishlist-btn${isInWishlist(deal.id) ? ' active' : ''}`}
                onClick={() => toggleWishlist(deal)}
                aria-pressed={isInWishlist(deal.id)}
                aria-label={isInWishlist(deal.id) ? `Remove ${deal.name} from wishlist` : `Save ${deal.name} to wishlist`}
              >
                <Heart size={16} fill={isInWishlist(deal.id) ? '#e11d48' : 'none'} />
              </button>
            </div>

            <div className="hotel-card-body">
              <h3 className="hotel-card-title">{deal.name}</h3>
              <div className="hotel-card-location">{deal.city}</div>

              <div className="hotel-rating-row">
                <span className="score-badge">{deal.rating}</span>
                <span className="score-label">{deal.ratingLabel}</span>
                <span className="score-reviews">({deal.reviews} reviews)</span>
              </div>

              {deal.memberPrice && (
                <div className="member-discount-pill">
                  <Star size={11} fill="#ffffff" />
                  Member Price available
                </div>
              )}

              <div className="hotel-price-box">
                <div className="nightly-rate">{formatINR(deal.nightlyRate)} <span style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--ink-500)' }}>nightly</span></div>
                <div className="total-rate-row">
                  <span>{formatINR(deal.totalRate)} total</span>
                  <span className="original-price-strike">{formatINR(deal.originalTotal)}</span>
                </div>
                <div className="taxes-note">
                  <Check size={11} /> Total with taxes and fees
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
