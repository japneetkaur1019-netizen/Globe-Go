import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plane,
  Globe,
  Compass,
  Heart,
  Wallet,
  Clock,
  CheckCircle,
  Sliders,
  Award,
  ArrowRight,
  Calendar,
  Sparkles,
  MapPin,
  CheckSquare,
  Square,
  Plus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { formatINR } from '../utils/budgetCalculator.js';
import './Dashboard.css';

const DEFAULT_BUCKET_LIST = [
  { id: 1, text: 'See the Northern Lights in Iceland', done: false, icon: '❄️' },
  { id: 2, text: 'Ride the Shinkansen bullet train in Japan', done: true, icon: '🚄' },
  { id: 3, text: 'Hot air balloon flight over Cappadocia', done: false, icon: '🎈' },
  { id: 4, text: 'Scuba dive the coral reefs in Bali', done: false, icon: '🐠' },
];

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { stats, savedTrips } = useApp();
  const { wishlist, removeFromWishlist } = useWishlist();

  const [bucketList, setBucketList] = useState(() => {
    try {
      const saved = localStorage.getItem('travel_bucket_list');
      return saved ? JSON.parse(saved) : DEFAULT_BUCKET_LIST;
    } catch {
      return DEFAULT_BUCKET_LIST;
    }
  });
  const [newGoalInput, setNewGoalInput] = useState('');
  const [goalError, setGoalError] = useState('');
  const [goalFilter, setGoalFilter] = useState('all');
  const goalInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem('travel_bucket_list', JSON.stringify(bucketList));
    } catch (e) {
      console.error('Failed to save bucket list to localStorage', e);
    }
  }, [bucketList]);

  const toggleGoal = (id) => {
    setBucketList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const removeGoal = (id) => {
    setBucketList((prev) => prev.filter((item) => item.id !== id));
  };

  const addGoal = (e) => {
    e.preventDefault();
    const text = newGoalInput.trim();
    if (!text) {
      setGoalError('Please enter a travel goal.');
      goalInputRef.current?.focus();
      return;
    }
    if (text.length < 3) {
      setGoalError('Travel goal must be at least 3 characters.');
      goalInputRef.current?.focus();
      return;
    }
    const isDuplicate = bucketList.some(
      (item) => item.text.trim().toLowerCase() === text.toLowerCase()
    );
    if (isDuplicate) {
      setGoalError('This travel goal is already in your bucket list.');
      goalInputRef.current?.focus();
      return;
    }
    const item = {
      id: Date.now(),
      text,
      done: false,
      icon: '✈️',
    };
    setBucketList((prev) => [...prev, item]);
    setNewGoalInput('');
    setGoalError('');
  };

  const upcomingTrips = useMemo(
    () => savedTrips.filter((t) => t.status === 'upcoming'),
    [savedTrips]
  );
  const otherTrips = useMemo(
    () => savedTrips.filter((t) => t.status !== 'upcoming'),
    [savedTrips]
  );
  const doneGoalsCount = useMemo(
    () => bucketList.filter((b) => b.done).length,
    [bucketList]
  );
  const totalGoalsCount = bucketList.length;
  const completionPercent =
    totalGoalsCount === 0 ? 0 : Math.round((doneGoalsCount / totalGoalsCount) * 100);

  const filteredBucketList = useMemo(() => {
    if (goalFilter === 'completed') return bucketList.filter((item) => item.done);
    if (goalFilter === 'pending') return bucketList.filter((item) => !item.done);
    return bucketList;
  }, [bucketList, goalFilter]);

  const quickActions = [
    {
      key: 'explore',
      label: 'Explore Destinations',
      sub: 'Browse curated places',
      to: '/explore',
      icon: <Compass size={18} />,
      tone: 'blue',
    },
    {
      key: 'wishlist',
      label: 'My Wishlist',
      sub: `${wishlist.length} saved ${wishlist.length === 1 ? 'stay' : 'stays'}`,
      to: '/wishlist',
      icon: <Heart size={18} />,
      tone: 'pink',
    },
    {
      key: 'plan',
      label: 'Plan a Trip',
      sub: 'Build day-by-day itinerary',
      to: '/group/itinerary',
      icon: <Plane size={18} />,
      tone: 'green',
    },
  ];

  const quickStats = [
    { key: 'trips', icon: <Plane size={22} color="#006ce4" />, label: 'Planned Trips', value: stats.trips },
    { key: 'destinations', icon: <Globe size={22} color="#006ce4" />, label: 'Destinations', value: stats.destinations },
    {
      key: 'wishlist',
      icon: <Heart size={22} color="#e11d48" />,
      label: 'Wishlist Stays',
      value: wishlist.length,
    },
    { key: 'totalSpent', icon: <Wallet size={22} color="#107c41" />, label: 'Estimated Spend', value: stats.totalSpent, money: true },
  ];

  return (
    <div className="container dashboard-wrap">
      {/* Scenic Destination Header Banner */}
      <header className="dash-hero">
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80"
          alt="Scenic Travel Destination"
          className="dash-hero-img"
        />
        <div className="dash-hero-overlay" />
        <div className="dash-hero-content">
          <div className="dash-vip-pill">
            <Sparkles size={14} color="#38bdf8" />
            <span>GlobeGo VIP Member</span>
          </div>
          <h1 className="dash-hero-title">Member Travel Dashboard</h1>
          <p className="dash-hero-sub">
            Track your upcoming itineraries, saved destinations and loyalty stats.
          </p>
        </div>
      </header>

      {/* Quick Stats Grid */}
      <div className="dash-stats-grid">
        {quickStats.map((card) => (
          <div key={card.key} className="dash-stat-card">
            <div className="dash-stat-icon">{card.icon}</div>
            <div>
              <div className="dash-stat-value">
                {card.money ? formatINR(card.value) : card.value}
              </div>
              <div className="dash-stat-label">{card.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Dashboard Quick Actions */}
      <section className="dash-section dash-quick-actions-section" aria-label="Quick actions">
        <div className="dash-quick-actions-grid">
          {quickActions.map((action) => (
            <button
              key={action.key}
              type="button"
              className="dash-quick-action-btn"
              onClick={() => navigate(action.to)}
            >
              <span className={`dash-quick-action-icon dash-quick-icon--${action.tone}`}>
                {action.icon}
              </span>
              <span className="dash-quick-action-text">
                <strong>{action.label}</strong>
                <span>{action.sub}</span>
              </span>
              <ArrowRight size={16} className="dash-quick-action-arrow" />
            </button>
          ))}
        </div>
      </section>

      {/* Wishlist & Travel Bucket List Section */}
      <section className="dash-section">
        <div className="section-header-row dash-header-row">
          <div>
            <h2 className="section-main-title dash-header-title">
              <Heart size={22} color="#e11d48" fill="#e11d48" />
              <span>Wishlist &amp; Travel Bucket List</span>
            </h2>
            <p className="section-main-sub dash-header-sub">
              Manage your saved dream destinations and check off personal travel goals.
            </p>
          </div>
          <Link to="/wishlist" className="btn btn-secondary btn-sm dash-link-inline">
            <span>View Full Wishlist</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="dash-two-col-grid">
          {/* Card 1: Saved Wishlist Stays */}
          <div className="dash-card">
            <div className="dash-card-header">
              <h3 className="dash-card-title">
                <Heart size={18} color="#e11d48" />
                Saved Wishlist Stays
              </h3>
              <span className="badge dash-pill-badge dash-pill-badge--pink">
                {wishlist.length} {wishlist.length === 1 ? 'place' : 'places'}
              </span>
            </div>

            {wishlist.length === 0 ? (
              <div className="dash-empty-box">
                <Heart size={36} color="#e11d48" className="dash-empty-heart" />
                <strong className="dash-empty-title">No wishlist stays saved yet</strong>
                <p className="dash-empty-text">
                  Explore trending destinations and click the heart icon on any stay to save your favorites here.
                </p>
                <Link to="/explore" className="btn btn-primary btn-sm">
                  <span>Explore Stays</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="dash-wishlist-scroll">
                {wishlist.slice(0, 5).map((item) => (
                  <div key={item.id} className="dash-wishlist-row">
                    <img
                      src={item.image || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=200&q=80'}
                      alt={item.name || item.destination || 'Destination'}
                      className="dash-wishlist-thumb"
                    />
                    <div className="dash-wishlist-info">
                      <strong className="dash-wishlist-name">
                        {item.name || item.destination}
                      </strong>
                      <span className="dash-wishlist-country">
                        <MapPin size={12} /> {item.country || 'Global'}
                      </span>
                    </div>
                    {item.price && (
                      <span className="dash-wishlist-price">
                        {formatINR(item.price)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(item.id)}
                      title="Remove from wishlist"
                      aria-label={`Remove ${item.name || item.destination || 'stay'} from wishlist`}
                      className="dash-trash-btn"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Card 2: Interactive Travel Bucket List */}
          <div className="dash-card">
            <div className="dash-card-header">
              <h3 className="dash-card-title">
                <CheckSquare size={18} color="#16a34a" />
                Travel Bucket List
              </h3>
              <span className="badge dash-pill-badge dash-pill-badge--green">
                {doneGoalsCount}/{totalGoalsCount} Done
              </span>
            </div>

            <div className="dash-progress-wrap">
              <div className="dash-progress-meta">
                <span>
                  {doneGoalsCount}/{totalGoalsCount} goals completed
                </span>
                <strong>{completionPercent}%</strong>
              </div>
              <div
                className="dash-progress-track"
                role="progressbar"
                aria-label="Travel bucket list progress"
                aria-valuenow={completionPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="dash-progress-fill"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>

            <div className="dash-filter-pills" role="group" aria-label="Filter travel bucket list">
              {[
                { key: 'all', label: 'All' },
                { key: 'completed', label: 'Completed' },
                { key: 'pending', label: 'Pending' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`dash-filter-pill${goalFilter === tab.key ? ' active' : ''}`}
                  aria-pressed={goalFilter === tab.key}
                  onClick={() => setGoalFilter(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="dash-bucket-scroll">
              {filteredBucketList.length === 0 ? (
                <p className="dash-bucket-empty">
                  {totalGoalsCount === 0
                    ? 'No travel goals yet. Add your first dream destination below.'
                    : `No ${goalFilter} goals right now.`}
                </p>
              ) : (
                filteredBucketList.map((item) => (
                  <div
                    key={item.id}
                    className={`dash-bucket-row${item.done ? ' done' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleGoal(item.id)}
                      aria-pressed={item.done}
                      aria-label={`${item.done ? 'Mark as not done' : 'Mark as done'}: ${item.text}`}
                      className="dash-bucket-toggle"
                    >
                      {item.done ? (
                        <CheckSquare size={17} color="#16a34a" className="dash-bucket-icon" />
                      ) : (
                        <Square size={17} color="#94a3b8" className="dash-bucket-icon" />
                      )}
                      <span className="dash-bucket-text">
                        {item.icon} {item.text}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeGoal(item.id)}
                      title="Delete goal"
                      aria-label={`Delete goal: ${item.text}`}
                      className="dash-trash-btn dash-trash-btn--compact"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={addGoal} noValidate className="dash-bucket-form">
              <input
                ref={goalInputRef}
                type="text"
                placeholder="Add new dream destination or adventure..."
                aria-label="New travel bucket list goal"
                aria-invalid={Boolean(goalError)}
                aria-describedby={goalError ? 'bucket-goal-error' : undefined}
                value={newGoalInput}
                onChange={(e) => {
                  setNewGoalInput(e.target.value);
                  setGoalError('');
                }}
                maxLength={80}
                className="dash-bucket-input"
              />
              <button type="submit" className="btn btn-primary btn-sm dash-bucket-submit">
                <Plus size={16} />
                <span>Add</span>
              </button>
              {goalError && (
                <p id="bucket-goal-error" className="bucket-goal-error" role="alert">
                  {goalError}
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Upcoming Itineraries Section */}
      <section className="dash-section">
        <div className="section-header-row">
          <div>
            <h2 className="section-main-title">Upcoming Itineraries</h2>
            <p className="section-main-sub">Your active travel itineraries ready for departure.</p>
          </div>
        </div>

        {upcomingTrips.length === 0 ? (
          <div className="panel dash-trips-empty">
            <div className="dash-trips-empty-icon">
              <Plane size={24} />
            </div>
            <h3 className="dash-trips-empty-title">No saved trips yet</h3>
            <p className="dash-trips-empty-text">
              Explore destinations or build a day-by-day group itinerary to start planning your next getaway.
            </p>
            <Link to="/group/itinerary" className="btn btn-primary">
              <span>Plan a Trip</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="dash-two-col-grid">
            {upcomingTrips.map((t) => (
              <div key={t.id} className="dash-trip-card">
                <div className="dash-trip-media">
                  <img
                    src={t.coverImage || t.image || 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80'}
                    alt={t.destination}
                    className="dash-trip-img"
                  />
                  <div className="dash-trip-badge">
                    <Clock size={12} /> Upcoming
                  </div>
                </div>

                <div className="dash-trip-body">
                  <h3 className="dash-trip-title">
                    {t.destination} · {t.duration} Days Tour
                  </h3>
                  <div className="dash-trip-meta">
                    <span className="dash-trip-meta-item">
                      <Calendar size={13} /> Saved {formatDate(t.savedAt)}
                    </span>
                    <span className="dash-trip-meta-item">
                      <Wallet size={13} /> Budget {formatINR(t.budget)}
                    </span>
                  </div>

                  <div className="dash-trip-actions">
                    <Link to="/group/itinerary" className="btn btn-secondary btn-sm dash-trip-btn">
                      View Itinerary
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Past Travel History Section */}
      {otherTrips.length > 0 && (
        <section className="dash-section">
          <div className="section-header-row">
            <div>
              <h2 className="section-main-title">Past Travel History</h2>
            </div>
          </div>
          <div className="dash-history-grid">
            {otherTrips.map((t) => (
              <div key={t.id} className="dash-history-card">
                <div>
                  <h4 className="dash-history-title">{t.destination} · {t.duration} Days</h4>
                  <div className="dash-history-date">Completed on {formatDate(t.savedAt)}</div>
                </div>
                <span className="badge green">
                  <CheckCircle size={12} /> Completed
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Quick Navigation Panels */}
      <div className="dash-two-col-grid">
        <div className="panel dash-quick-panel">
          <div className="dash-quick-icon dash-quick-icon--blue">
            <Sliders size={20} />
          </div>
          <div className="dash-quick-body">
            <strong className="dash-quick-title">Travel Preferences</strong>
            <p className="dash-quick-desc">Update budget tier, climate &amp; preferred styles.</p>
          </div>
          <Link to="/preferences" className="btn btn-secondary btn-sm">Configure</Link>
        </div>

        <div className="panel dash-quick-panel">
          <div className="dash-quick-icon dash-quick-icon--amber">
            <Award size={20} />
          </div>
          <div className="dash-quick-body">
            <strong className="dash-quick-title">Stats &amp; Achievements</strong>
            <p className="dash-quick-desc">View member tier badges and spending insights.</p>
          </div>
          <Link to="/stats" className="btn btn-secondary btn-sm">View</Link>
        </div>
      </div>
    </div>
  );
}
