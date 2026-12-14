import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  MapPin,
  Calendar,
  Award,
  Sparkles,
  Plane,
  ShieldCheck,
  CreditCard,
  Lock,
  Heart,
  Briefcase,
  Camera,
  Edit3,
  CheckCircle,
  Clock,
  BookmarkCheck,
  Utensils,
  Armchair,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useApp } from '../../context/AppContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import ProfileReduxVault from './ProfileReduxVault.jsx';
import './Profile.css';

const PROFILE_COMPLETION_FIELDS = [
  'name',
  'email',
  'phone',
  'passportNumber',
  'nationality',
  'homeAirport',
  'preferredAirline',
  'dietaryPreference',
  'seatPreference',
  'bio',
];

const HOME_AIRPORTS = [
  'DEL - Indira Gandhi Intl, Delhi',
  'BOM - Chhatrapati Shivaji Intl, Mumbai',
  'BLR - Kempegowda Intl, Bengaluru',
  'DXB - Dubai International, UAE',
  'SIN - Singapore Changi',
  'LHR - London Heathrow, UK',
  'JFK - New York JFK, USA',
];

const SEAT_PREFERENCES = [
  'Window (Front)',
  'Aisle',
  'Extra Legroom (Exit Row)',
  'Extra Legroom',
  'Window (Rear)',
];

const DIETARY_PREFERENCES = [
  'Vegetarian',
  'Jain / Pure Veg',
  'Vegan (Strict)',
  'Standard / Non-Veg',
  'Standard / No Restriction',
  'Standard',
  'Halal Meal',
  'Kosher Meal',
  'Gluten Free Meal',
];

function getProfileFormData(profile) {
  return Object.fromEntries(
    PROFILE_COMPLETION_FIELDS.map((field) => [field, profile?.[field] || '']),
  );
}

function validateProfile(formData) {
  const errors = {};
  const email = formData.email.trim();
  const phone = formData.phone.trim();
  const phoneDigits = phone.replace(/\D/g, '').length;

  if (!formData.name.trim()) errors.name = 'Full name is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (phone && (!/^[+\d()\s.-]+$/.test(phone) || phoneDigits < 7 || phoneDigits > 15)) {
    errors.phone = 'Enter a valid phone number.';
  }

  return errors;
}

export default function Profile() {
  const navigate = useNavigate();
  const {
    user,
    isAuthenticated,
    updateProfile,
    avatarPresets,
    demoAccounts,
    switchDemoAccount,
    openLoginModal
  } = useAuth();

  const { savedTrips } = useApp();
  const { wishlist } = useWishlist();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'edit' | 'bookings' | 'security'
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');
  const [formState, setFormState] = useState(() => ({
    profile: user,
    values: getProfileFormData(user),
  }));
  const [formErrorState, setFormErrorState] = useState(() => ({ profile: user, errors: {} }));
  const [feedback, setFeedback] = useState(null);

  // Security notification toggles
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [priceAlerts, setPriceAlerts] = useState(true);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);

  const formData = formState.profile === user ? formState.values : getProfileFormData(user);
  const formErrors = formErrorState.profile === user ? formErrorState.errors : {};

  useEffect(() => {
    if (!feedback) return undefined;
    const timeout = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const profileMetrics = useMemo(() => {
    const trips = Array.isArray(savedTrips) ? savedTrips : [];
    const destinations = new Set(
      trips
        .map((trip) => String(trip.destination || '').trim().toLocaleLowerCase())
        .filter(Boolean),
    );

    return {
      tripCount: trips.length,
      destinationCount: destinations.size,
      plannedBudget: trips.reduce((total, trip) => total + (Number(trip.budget) || 0), 0),
      wishlistCount: Array.isArray(wishlist) ? wishlist.length : 0,
    };
  }, [savedTrips, wishlist]);

  const profileCompletion = useMemo(() => {
    if (!user) return 0;
    const completeFields = PROFILE_COMPLETION_FIELDS.filter(
      (field) => String(user[field] || '').trim().length > 0,
    ).length;
    return Math.round((completeFields / PROFILE_COMPLETION_FIELDS.length) * 100);
  }, [user]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormState({ profile: user, values: { ...formData, [name]: value } });
    setFormErrorState((previous) => {
      const currentErrors = previous.profile === user ? previous.errors : {};
      if (!currentErrors[name]) return previous;
      const next = { ...currentErrors };
      delete next[name];
      return { profile: user, errors: next };
    });
    if (feedback?.type === 'error') setFeedback(null);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const errors = validateProfile(formData);
    setFormErrorState({ profile: user, errors });
    if (Object.keys(errors).length > 0) {
      setFeedback({ type: 'error', message: 'Please correct the highlighted fields.' });
      return;
    }

    try {
      updateProfile({
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      });
      setFeedback({ type: 'success', message: 'Traveler profile saved.' });
      setActiveTab('overview');
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Unable to save your profile.',
      });
    }
  };

  const handleCancelEdit = () => {
    setFormState({ profile: user, values: getProfileFormData(user) });
    setFormErrorState({ profile: user, errors: {} });
    setActiveTab('overview');
  };

  const handleSelectAvatar = (url) => {
    try {
      updateProfile({ avatar: url });
      setFeedback({ type: 'success', message: 'Profile photo updated.' });
      setAvatarModalOpen(false);
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Unable to update your profile photo.',
      });
    }
  };

  const handleApplyCustomAvatar = (e) => {
    e.preventDefault();
    let parsedUrl;
    try {
      parsedUrl = new URL(customAvatarUrl.trim());
    } catch {
      setFeedback({ type: 'error', message: 'Enter a valid profile photo URL.' });
      return;
    }

    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      setFeedback({ type: 'error', message: 'Profile photo URLs must use HTTP or HTTPS.' });
      return;
    }

    handleSelectAvatar(parsedUrl.href);
    setCustomAvatarUrl('');
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="profile-page">
        <div className="profile-container">
          <section className="profile-hero-card profile-empty-state">
            <h1>Sign in to view your profile</h1>
            <p>Your profile and travel details are available after you sign in.</p>
            <button type="button" className="btn btn-primary" onClick={openLoginModal}>
              Log in
            </button>
          </section>
        </div>
      </div>
    );
  }

  const tripsCount = profileMetrics.tripCount;
  const tierProgress = Math.min(100, Math.max(0, Number(user.tierProgress) || 0));

  return (
    <div className="profile-page">
      <div className="profile-container">

        {/* HERO PROFILE CARD */}
        <div className="profile-hero-card">
          <div className="profile-hero-cover"></div>
          <div className="profile-hero-main">
            <div className="profile-avatar-stack">
              <div className="avatar-wrapper">
                <img
                  src={user.avatar || avatarPresets[0]}
                  alt={`${user.name || 'Traveler'} profile`}
                  className="avatar-img"
                  loading="eager"
                  onError={(e) => {
                    e.currentTarget.src =
                      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=85';
                  }}
                />
                <button
                  type="button"
                  className="avatar-edit-badge"
                  onClick={() => setAvatarModalOpen(true)}
                  title="Change avatar photo"
                  aria-label="Change avatar photo"
                  aria-haspopup="dialog"
                  aria-expanded={avatarModalOpen}
                >
                  <Camera size={15} />
                </button>
              </div>

              <div className="profile-identity">
                <div className="profile-name-row">
                  <h1>{user.name || 'Traveler'}</h1>
                  <span className="tier-pill-badge">
                    <Award size={13} /> {user.membershipTier || 'Member'}
                  </span>
                </div>

                <div className="profile-meta-line">
                  <span><Mail size={14} /> {user.email || 'Email not provided'}</span>
                  <span><MapPin size={14} /> {user.homeAirport?.split(' - ')[0] || 'Home airport not set'}</span>
                  <span><Calendar size={14} /> Member since {user.memberSince || 'Recently'}</span>
                </div>
              </div>
            </div>

            <div className="profile-hero-actions">
              <button
                type="button"
                className={`btn ${activeTab === 'edit' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setActiveTab(activeTab === 'edit' ? 'overview' : 'edit')}
              >
                <Edit3 size={15} />
                <span>{activeTab === 'edit' ? 'Close Editor' : 'Edit Profile'}</span>
              </button>
            </div>
          </div>

          {/* LOYALTY TIER PROGRESS BAR */}
          <div className="profile-tier-banner">
            <div className="tier-banner-top">
              <div>
                <strong>Voyager Loyalty Status: {user.membershipTier || 'Member'}</strong>
                <span style={{ marginLeft: '8px', color: 'var(--ink-500)' }}>
                  ({tierProgress}% toward your next tier)
                </span>
              </div>
              <span className="tier-points-tag">
                <Sparkles size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                {Number(user.points || 0).toLocaleString('en-IN')} Reward Miles
              </span>
            </div>

            <div className="tier-progress-track">
              <div
                className="tier-progress-fill"
                style={{ width: `${tierProgress}%` }}
              ></div>
            </div>

            <p className="tier-banner-sub">
              Keep exploring to earn more miles and unlock your next Voyager benefits.
            </p>
          </div>
        </div>

        {feedback && (
          <div
            className={`profile-feedback profile-feedback--${feedback.type}`}
            role={feedback.type === 'error' ? 'alert' : 'status'}
            aria-live={feedback.type === 'error' ? 'assertive' : 'polite'}
          >
            <span>{feedback.message}</span>
            <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss message">
              <X size={16} />
            </button>
          </div>
        )}

        {/* NAVIGATION TABS */}
        <div className="profile-tabs-bar">
          <button
            type="button"
            className={`profile-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <Briefcase size={16} />
            <span>Profile Overview</span>
          </button>

          <button
            type="button"
            className={`profile-tab-btn ${activeTab === 'edit' ? 'active' : ''}`}
            onClick={() => setActiveTab('edit')}
          >
            <Edit3 size={16} />
            <span>Personal &amp; Travel Details</span>
          </button>

          <button
            type="button"
            className={`profile-tab-btn ${activeTab === 'vault' ? 'active' : ''}`}
            onClick={() => setActiveTab('vault')}
            style={{ position: 'relative' }}
          >
            <Zap size={16} color="#764abc" />
            <span>Travel Vault &amp; Rewards</span>
            <span style={{ fontSize: '10px', background: 'rgba(118,74,188,0.15)', color: '#764abc', padding: '1px 6px', borderRadius: '999px', fontWeight: 800 }}>
              Redux
            </span>
          </button>

          <button
            type="button"
            className={`profile-tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            <Plane size={16} />
            <span>My Bookings &amp; Tickets ({tripsCount})</span>
          </button>

          <button
            type="button"
            className={`profile-tab-btn ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <ShieldCheck size={16} />
            <span>Security &amp; Switch Account</span>
          </button>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <>
            <section className="profile-completion-card" aria-label="Profile completion">
              <div className="profile-completion-heading">
                <div>
                  <h2>Profile completion</h2>
                  <p>
                    Complete your traveler details to make planning and booking easier.
                    {' '}You have {profileMetrics.tripCount} saved {profileMetrics.tripCount === 1 ? 'trip' : 'trips'}
                    {' '}across {profileMetrics.destinationCount} {profileMetrics.destinationCount === 1 ? 'destination' : 'destinations'}.
                  </p>
                </div>
                <strong>{profileCompletion}%</strong>
              </div>
              <div
                className="profile-completion-track"
                role="progressbar"
                aria-label="Profile completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={profileCompletion}
              >
                <span style={{ width: `${profileCompletion}%` }} />
              </div>
              <button type="button" className="btn-link" onClick={() => setActiveTab('edit')}>
                {profileCompletion === 100 ? 'Review your details' : 'Complete your profile'} →
              </button>
            </section>

            {/* Quick Metrics */}
            <div className="profile-stats-grid">
              <div className="profile-stat-box card">
                <div className="stat-icon-wrap" style={{ background: 'var(--pine-100)', color: 'var(--pine-700)' }}>
                  <Briefcase size={22} />
                </div>
                <div className="stat-info-stack">
                  <span className="stat-val">{profileMetrics.tripCount}</span>
                  <span className="stat-lbl">Trips Saved &amp; Planned</span>
                </div>
              </div>

              <div className="profile-stat-box card">
                <div className="stat-icon-wrap" style={{ background: 'var(--amber-100)', color: 'var(--amber-700)' }}>
                  <Sparkles size={22} />
                </div>
                <div className="stat-info-stack">
                  <span className="stat-val">{Number(user.points || 0).toLocaleString('en-IN')}</span>
                  <span className="stat-lbl">Voyager Reward Points</span>
                </div>
              </div>

              <div className="profile-stat-box card">
                <div className="stat-icon-wrap" style={{ background: '#ffe4e6', color: '#e11d48' }}>
                  <Heart size={22} />
                </div>
                <div className="stat-info-stack">
                  <span className="stat-val">{profileMetrics.wishlistCount}</span>
                  <span className="stat-lbl">Wishlisted Destinations</span>
                </div>
              </div>

              <div className="profile-stat-box card">
                <div className="stat-icon-wrap" style={{ background: 'var(--rating-green-bg)', color: 'var(--rating-green)' }}>
                  <CreditCard size={22} />
                </div>
                <div className="stat-info-stack">
                  <span className="stat-val">₹{profileMetrics.plannedBudget.toLocaleString('en-IN')}</span>
                  <span className="stat-lbl">Saved Trip Budget</span>
                </div>
              </div>
            </div>

            {/* REDUX TOOLKIT VAULT QUICK CARD */}
            <div
              className="card"
              style={{
                background: 'linear-gradient(135deg, rgba(118,74,188,0.06) 0%, rgba(37,99,235,0.06) 100%)',
                border: '1.5px solid rgba(118,74,188,0.25)',
                borderRadius: '20px',
                padding: '20px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '16px',
                marginBottom: '4px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    background: '#764abc',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(118,74,188,0.3)',
                  }}
                >
                  <Zap size={24} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <strong style={{ fontSize: '1.05rem', color: 'var(--ink-900)' }}>
                      Redux Travel Vault &amp; Loyalty Rewards
                    </strong>
                    <span style={{ fontSize: '11px', fontWeight: 800, background: '#764abc', color: '#fff', padding: '2px 8px', borderRadius: '999px' }}>
                      Redux Toolkit
                    </span>
                  </div>
                  <p style={{ margin: '3px 0 0', fontSize: '0.84rem', color: 'var(--ink-600)' }}>
                    Manage verified travel passports/visas, emergency companions, claim daily miles, and dream bucket lists.
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setActiveTab('vault')}
                style={{ background: '#764abc', borderColor: '#764abc' }}
              >
                <Zap size={14} /> Open Travel Vault →
              </button>
            </div>

            {/* Two Column Layout */}
            <div className="profile-overview-layout">
              {/* Left Column: Persona & Preferences */}
              <div className="overview-card card">
                <div className="overview-card-header">
                  <h3><User size={18} /> Travel Persona &amp; Preferences</h3>
                  <button
                    type="button"
                    className="btn-link"
                    style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--expedia-blue)' }}
                    onClick={() => setActiveTab('edit')}
                  >
                    Edit Details →
                  </button>
                </div>

                {user.bio && (
                  <div className="profile-bio-box">
                    "{user.bio}"
                  </div>
                )}

                <div className="persona-badges-grid">
                  <div className="persona-badge-item">
                    <span className="p-label"><Plane size={12} /> Preferred Airline</span>
                    <strong className="p-value">{user.preferredAirline || 'Not set'}</strong>
                  </div>

                  <div className="persona-badge-item">
                    <span className="p-label"><Armchair size={12} /> Seat Preference</span>
                    <strong className="p-value">{user.seatPreference || 'Not set'}</strong>
                  </div>

                  <div className="persona-badge-item">
                    <span className="p-label"><Utensils size={12} /> Dietary Choice</span>
                    <strong className="p-value">{user.dietaryPreference || 'Not set'}</strong>
                  </div>

                  <div className="persona-badge-item">
                    <span className="p-label"><MapPin size={12} /> Home Departure Hub</span>
                    <strong className="p-value">{user.homeAirport || 'Not set'}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ flex: 1 }}
                    onClick={() => navigate('/preferences')}
                  >
                    Travel Persona
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => navigate('/flights')}
                  >
                    <Plane size={14} /> Search Flights
                  </button>
                </div>
              </div>

              {/* Right Column: Recent Bookings / Saved Activity */}
              <div className="overview-card card">
                <div className="overview-card-header">
                  <h3><BookmarkCheck size={18} /> Recent Saved Activity</h3>
                  <button
                    type="button"
                    className="btn-link"
                    style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--expedia-blue)' }}
                    onClick={() => setActiveTab('bookings')}
                  >
                    View All ({tripsCount}) →
                  </button>
                </div>

                {savedTrips && savedTrips.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {savedTrips.slice(0, 3).map((trip) => (
                      <div className="booking-preview-item" key={trip.id}>
                        <div className="booking-preview-left">
                          <div className="booking-airline-badge">
                            {trip.airline ? trip.airline.slice(0, 2).toUpperCase() : 'GG'}
                          </div>
                          <div>
                            <div className="booking-dest-title">{trip.destination}</div>
                            <div className="booking-dest-sub">
                              {trip.airline
                                ? `${trip.airline}${trip.flightNumber ? ` · Flight ${trip.flightNumber}` : ''}`
                                : (trip.duration || trip.days)
                                  ? `${trip.duration || trip.days} Days Itinerary`
                                  : 'Saved itinerary'}
                            </div>
                          </div>
                        </div>

                        <span style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--expedia-blue)' }}>
                          {Number(trip.budget) > 0
                            ? `₹${Number(trip.budget).toLocaleString('en-IN')}`
                            : 'Budget not set'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--ink-500)' }}>
                    <Plane size={32} style={{ margin: '0 auto 8px', color: 'var(--ink-300)' }} />
                    <p style={{ margin: 0, fontSize: '0.88rem' }}>No trips saved yet.</p>
                  </div>
                )}

                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => navigate('/flights')}
                >
                  <Plane size={15} /> Book a New Flight
                </button>
              </div>
            </div>

            {/* PREMIUM TRAVEL VISUAL GALLERY */}
            <section className="profile-travel-gallery" aria-label="Travel inspiration">
              <div className="profile-travel-gallery-head">
                <div>
                  <h3>Your next chapter starts here</h3>
                  <p>Curated destinations inspired by the GlobeGo traveler experience.</p>
                </div>
                <span className="tier-pill-badge">✦ INSPIRED BY YOU</span>
              </div>

              <div className="profile-gallery-grid">
                <div className="profile-gallery-item">
                  <img
                    src="https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1100&q=85"
                    alt="Mountain landscape travel destination"
                    loading="lazy"
                  />
                  <div className="profile-gallery-caption">
                    <span className="profile-gallery-pill">Adventure</span>
                    Find your next horizon
                  </div>
                </div>

                <div className="profile-gallery-item">
                  <img
                    src="https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=700&q=85"
                    alt="Colorful coastal village in Italy"
                    loading="lazy"
                  />
                  <div className="profile-gallery-caption">Mediterranean escapes</div>
                </div>

                <div className="profile-gallery-item">
                  <img
                    src="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=700&q=85"
                    alt="Traditional Japanese travel scene"
                    loading="lazy"
                  />
                  <div className="profile-gallery-caption">Culture &amp; discovery</div>
                </div>

                <div className="profile-gallery-item">
                  <img
                    src="https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=700&q=85"
                    alt="Tropical island travel destination"
                    loading="lazy"
                  />
                  <div className="profile-gallery-caption">Slow island days</div>
                </div>

                <div className="profile-gallery-item">
                  <img
                    src="https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=700&q=85"
                    alt="Modern city skyline at night"
                    loading="lazy"
                  />
                  <div className="profile-gallery-caption">City lights</div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* TAB 2: EDIT PROFILE FORM */}
        {activeTab === 'edit' && (
          <div className="profile-edit-card card">
            <div className="overview-card-header">
              <h3><Edit3 size={20} /> Edit Traveler Details &amp; Flying Preferences</h3>
              <span style={{ fontSize: '0.82rem', color: 'var(--ink-500)' }}>
                Changes are saved to your GlobeGo profile and used for future planning.
              </span>
            </div>

            <form onSubmit={handleSaveProfile} className="profile-form-grid" noValidate>
              <div className="profile-field-wrap">
                <label htmlFor="profile-name">Full Legal Name</label>
                <input
                  type="text"
                  id="profile-name"
                  name="name"
                  autoComplete="name"
                  required
                  value={formData.name}
                  onChange={handleFormChange}
                  aria-invalid={Boolean(formErrors.name)}
                  aria-describedby={formErrors.name ? 'profile-name-error' : undefined}
                />
                {formErrors.name && <span className="profile-field-error" id="profile-name-error">{formErrors.name}</span>}
              </div>

              <div className="profile-field-wrap">
                <label htmlFor="profile-email">Registered Email</label>
                <input
                  type="email"
                  id="profile-email"
                  name="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleFormChange}
                  aria-invalid={Boolean(formErrors.email)}
                  aria-describedby={formErrors.email ? 'profile-email-error' : undefined}
                />
                {formErrors.email && <span className="profile-field-error" id="profile-email-error">{formErrors.email}</span>}
              </div>

              <div className="profile-field-wrap">
                <label htmlFor="profile-phone">Phone Number</label>
                <input
                  type="tel"
                  id="profile-phone"
                  name="phone"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={handleFormChange}
                  aria-invalid={Boolean(formErrors.phone)}
                  aria-describedby={formErrors.phone ? 'profile-phone-error' : undefined}
                />
                {formErrors.phone && <span className="profile-field-error" id="profile-phone-error">{formErrors.phone}</span>}
              </div>

              <div className="profile-field-wrap">
                <label htmlFor="profile-passport">Passport / ID Number</label>
                <input
                  type="text"
                  id="profile-passport"
                  name="passportNumber"
                  value={formData.passportNumber}
                  onChange={handleFormChange}
                  placeholder="e.g. P98765432A"
                />
              </div>

              <div className="profile-field-wrap">
                <label htmlFor="profile-nationality">Nationality</label>
                <input
                  type="text"
                  id="profile-nationality"
                  name="nationality"
                  value={formData.nationality}
                  onChange={handleFormChange}
                />
              </div>

              <div className="profile-field-wrap">
                <label htmlFor="profile-airport">Home Airport Hub</label>
                <select
                  id="profile-airport"
                  name="homeAirport"
                  value={formData.homeAirport}
                  onChange={handleFormChange}
                >
                  <option value="">Select a home airport</option>
                  {formData.homeAirport && !HOME_AIRPORTS.includes(formData.homeAirport) && (
                    <option value={formData.homeAirport}>{formData.homeAirport}</option>
                  )}
                  {HOME_AIRPORTS.map((airport) => <option key={airport} value={airport}>{airport}</option>)}
                </select>
              </div>

              <div className="profile-field-wrap">
                <label htmlFor="profile-airline">Preferred Airline</label>
                <input
                  type="text"
                  id="profile-airline"
                  name="preferredAirline"
                  value={formData.preferredAirline}
                  onChange={handleFormChange}
                />
              </div>

              <div className="profile-field-wrap">
                <label htmlFor="profile-seat">Preferred Seat Location</label>
                <select
                  id="profile-seat"
                  name="seatPreference"
                  value={formData.seatPreference}
                  onChange={handleFormChange}
                >
                  <option value="">Select a seat preference</option>
                  {formData.seatPreference && !SEAT_PREFERENCES.includes(formData.seatPreference) && (
                    <option value={formData.seatPreference}>{formData.seatPreference}</option>
                  )}
                  {SEAT_PREFERENCES.map((preference) => (
                    <option key={preference} value={preference}>{preference}</option>
                  ))}
                </select>
              </div>

              <div className="profile-field-wrap">
                <label htmlFor="profile-dietary">In-Flight Meal &amp; Dietary</label>
                <select
                  id="profile-dietary"
                  name="dietaryPreference"
                  value={formData.dietaryPreference}
                  onChange={handleFormChange}
                >
                  <option value="">Select a dietary preference</option>
                  {formData.dietaryPreference && !DIETARY_PREFERENCES.includes(formData.dietaryPreference) && (
                    <option value={formData.dietaryPreference}>{formData.dietaryPreference}</option>
                  )}
                  {DIETARY_PREFERENCES.map((preference) => (
                    <option key={preference} value={preference}>{preference}</option>
                  ))}
                </select>
              </div>

              <div className="profile-field-wrap full-span">
                <label htmlFor="profile-bio">Traveler Bio &amp; Passions</label>
                <textarea
                  id="profile-bio"
                  name="bio"
                  rows={3}
                  value={formData.bio}
                  onChange={handleFormChange}
                  placeholder="Share what excites you most about exploring new places..."
                ></textarea>
              </div>

              <div className="profile-form-actions full-span">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  <CheckCircle size={16} /> Save Changes
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: BOOKINGS LIST */}
        {activeTab === 'bookings' && (
          <div className="profile-bookings-stack">
            <div className="overview-card-header" style={{ background: 'var(--white)', padding: '20px 24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--card-border)' }}>
              <div>
                <h3 style={{ margin: 0 }}><Plane size={18} /> My Saved Itineraries &amp; Confirmed Flights</h3>
                <span style={{ fontSize: '0.82rem', color: 'var(--ink-500)' }}>
                  View e-ticket vouchers, boarding passes, and flight schedules.
                </span>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate('/flights')}
              >
                + Book New Flight
              </button>
            </div>

            {savedTrips && savedTrips.length > 0 ? (
              savedTrips.map((trip) => (
                <div className="profile-ticket-card card" key={trip.id}>
                  <div className="ticket-main-info">
                    <div className="ticket-pnr-badge">
                      {trip.bookingRef || 'GG-ETKT-2026'}
                    </div>
                    <div>
                      <h4 className="ticket-route-h4">
                        {trip.origin || user.homeAirport?.split(' - ')[0] || 'Origin not set'} → {trip.destination}
                      </h4>
                      <div className="ticket-sub-details">
                        <span><Calendar size={13} /> {trip.departDate || 'Upcoming Trip'}</span>
                        {trip.airline && <span><Plane size={13} /> {trip.airline} ({trip.flightNumber || 'GG-102'})</span>}
                        <span>
                          <Clock size={13} />
                          {trip.savedAt ? `Saved on ${new Date(trip.savedAt).toLocaleDateString()}` : 'Recently saved'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--ink-500)', display: 'block' }}>Planned Budget</span>
                      <strong style={{ fontSize: '1.25rem', color: 'var(--expedia-blue)' }}>
                        {Number(trip.budget) > 0
                          ? `₹${Number(trip.budget).toLocaleString('en-IN')}`
                          : 'Not set'}
                      </strong>
                    </div>

                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => navigate('/flights/confirmation')}
                    >
                      View Boarding Pass
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="profile-hero-card card" style={{ padding: '60px 24px', textAlign: 'center' }}>
                <Plane size={48} style={{ margin: '0 auto 12px', color: 'var(--ink-300)' }} />
                <h3>No Bookings Saved Yet</h3>
                <p style={{ color: 'var(--ink-500)', maxWidth: '400px', margin: '6px auto 20px' }}>
                  Search flights or use our AI Itinerary generator to save your first adventure.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate('/flights')}
                >
                  Find Flights
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SECURITY & DEMO ACCOUNT SWITCHER */}
        {activeTab === 'security' && (
          <div className="security-settings-grid">
            {/* Security Toggles */}
            <div className="overview-card card">
              <div className="overview-card-header">
                <h3><Lock size={18} /> Account Security &amp; Alerts</h3>
              </div>

              <div className="toggle-switch-row">
                <div className="toggle-info">
                  <h4 id="profile-two-factor-label">Two-Factor Authentication (2FA)</h4>
                  <p>Require an SMS/Authenticator code upon login.</p>
                </div>
                <input
                  id="profile-two-factor"
                  type="checkbox"
                  className="switch-input"
                  checked={twoFactorAuth}
                  aria-labelledby="profile-two-factor-label"
                  onChange={(e) => setTwoFactorAuth(e.target.checked)}
                />
              </div>

              <div className="toggle-switch-row">
                <div className="toggle-info">
                  <h4 id="profile-flight-alerts-label">Flight Status &amp; Gate Alerts</h4>
                  <p>Real-time SMS and push alerts for boarding and gate changes.</p>
                </div>
                <input
                  id="profile-flight-alerts"
                  type="checkbox"
                  className="switch-input"
                  checked={notificationsEnabled}
                  aria-labelledby="profile-flight-alerts-label"
                  onChange={(e) => setNotificationsEnabled(e.target.checked)}
                />
              </div>

              <div className="toggle-switch-row">
                <div className="toggle-info">
                  <h4 id="profile-price-alerts-label">Price Drop &amp; Member Deal Alerts</h4>
                  <p>Notify when prices drop on saved wishlist destinations.</p>
                </div>
                <input
                  id="profile-price-alerts"
                  type="checkbox"
                  className="switch-input"
                  checked={priceAlerts}
                  aria-labelledby="profile-price-alerts-label"
                  onChange={(e) => setPriceAlerts(e.target.checked)}
                />
              </div>
            </div>

            {/* Demo Accounts Switcher */}
            <div className="overview-card card">
              <div className="overview-card-header">
                <h3><User size={18} /> Switch Demo Profiles</h3>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-500)', margin: '0 0 14px' }}>
                Test different Voyager membership tiers and traveler personas instantly:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {demoAccounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="booking-preview-item"
                    style={{
                      border: user.id === acc.id ? '2px solid var(--expedia-blue)' : '1px solid var(--card-border)',
                      background: user.id === acc.id ? 'var(--pine-50)' : 'var(--cream)'
                    }}
                  >
                    <div className="booking-preview-left">
                      <img
                        src={acc.avatar}
                        alt={acc.name}
                        style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div>
                        <strong style={{ fontSize: '0.92rem', color: 'var(--ink-900)' }}>{acc.name}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--pine-700)' }}>
                          {acc.membershipTier} · {acc.points.toLocaleString()} pts
                        </div>
                      </div>
                    </div>

                    {user.id === acc.id ? (
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--expedia-blue)' }}>
                        ✓ Active Profile
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                        onClick={() => switchDemoAccount(acc.id)}
                      >
                        Switch
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: REDUX TOOLKIT TRAVEL VAULT */}
        {activeTab === 'vault' && <ProfileReduxVault />}

      </div>

      {/* AVATAR SELECTOR MODAL */}
      {avatarModalOpen && (
        <div className="auth-modal-backdrop" onClick={() => setAvatarModalOpen(false)}>
          <div
            className="auth-modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-avatar-dialog-title"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '440px' }}
          >
            <button
              type="button"
              className="auth-modal-close-btn"
              onClick={() => setAvatarModalOpen(false)}
              aria-label="Close profile photo selector"
            >
              <X size={18} />
            </button>

            <div className="auth-modal-body">
              <h3 id="profile-avatar-dialog-title" style={{ margin: '0 0 6px', fontSize: '1.25rem', fontWeight: 800 }}>Choose Profile Photo</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--ink-500)', margin: '0 0 16px' }}>
                Select one of our curated traveler avatars or provide a custom image URL:
              </p>

              <div className="avatar-presets-grid">
                {avatarPresets.map((presetUrl, idx) => (
                  <button
                    type="button"
                    key={idx}
                    className={`avatar-preset-item ${user.avatar === presetUrl ? 'selected' : ''}`}
                    onClick={() => handleSelectAvatar(presetUrl)}
                    aria-label={`Choose avatar ${idx + 1}`}
                    aria-pressed={user.avatar === presetUrl}
                  >
                    <img src={presetUrl} alt={`Avatar option ${idx + 1}`} />
                  </button>
                ))}
              </div>

              <form onSubmit={handleApplyCustomAvatar} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <label htmlFor="custom-avatar-url" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink-700)' }}>
                  Or enter image URL:
                </label>
                <input
                  type="url"
                  id="custom-avatar-url"
                  placeholder="https://images.unsplash.com/..."
                  value={customAvatarUrl}
                  onChange={(e) => setCustomAvatarUrl(e.target.value)}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--card-border)',
                    fontSize: '0.88rem'
                  }}
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!customAvatarUrl.trim()}
                >
                  Set Custom Photo
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}