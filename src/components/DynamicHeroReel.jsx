import { useState, useEffect, useReducer } from 'react';
import { Link } from 'react-router-dom';
import DestinationWeather from './DestinationWeather.jsx';
import homeData from '../data/db.json';
import { Play, Pause, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';

const REEL_DESTINATIONS = homeData.reelDestinations;
const THEMES = [
  { id: 'all', label: 'All destinations' },
  { id: 'winter', label: 'Winter escapes' },
  { id: 'beach', label: 'Beach breaks' },
  { id: 'city', label: 'City weekends' },
];
const INITIAL_SLIDE = { theme: 'all', currentIndex: 0, visitedSlides: new Set([REEL_DESTINATIONS[0].id]) };

function destinationsFor(theme) {
  return theme === 'all' ? REEL_DESTINATIONS : REEL_DESTINATIONS.filter((destination) => destination.theme === theme);
}

function selectSlide(state, { index, step, theme = state.theme }) {
  const slides = destinationsFor(theme);
  const currentIndex = index ?? (state.currentIndex + step + slides.length) % slides.length;
  const { id } = slides[currentIndex];
  return {
    theme,
    currentIndex,
    visitedSlides: state.visitedSlides.has(id)
      ? state.visitedSlides
      : new Set([...state.visitedSlides, id]),
  };
}

export default function DynamicHeroReel() {
  const [{ theme, currentIndex, visitedSlides }, changeSlide] = useReducer(selectSlide, INITIAL_SLIDE);
  const [isPlaying, setIsPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => changeSlide({ step: 1 }), 4800);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const nextSlide = () => {
    changeSlide({ step: 1 });
  };

  const prevSlide = () => {
    changeSlide({ step: -1 });
  };

  const slides = destinationsFor(theme);
  const currentDest = slides[currentIndex];

  return (
    <>
    <div className="hero-reel-container" aria-hidden="true">
      {REEL_DESTINATIONS.map((dest) => visitedSlides.has(dest.id) && (
        <div
          key={dest.id}
          className={`hero-reel-slide ${dest.id === currentDest.id ? 'active' : ''}`}
          style={{
            backgroundImage: `url(${dest.image})`,
          }}
        />
      ))}

      {/* Cinematic Dark Overlay */}
      <div className="hero-reel-overlay" />
    </div>

      {/* Top Destination Badge & Control Row */}
      <div className="hero-reel-badge-row">
        <div className="hero-reel-destination-pill" key={currentDest.id}>
          <MapPin size={15} className="reel-pin-icon" />
          <Link className="reel-dest-name"
            to={`/explore?${new URLSearchParams({ q: currentDest.exploreQuery })}`}>
            {currentDest.title}
          </Link>
          <span className="reel-dest-separator">•</span>
          <DestinationWeather destination={currentDest} />
        </div>
        <label className="reel-theme-picker">
          Reel theme
          <select value={theme} onChange={(event) => {
            changeSlide({ theme: event.target.value, index: 0 });
            setIsPlaying(false);
          }}>
            {THEMES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>

        {/* Play/Pause, Slide Navigation & Interactive Dots */}
        <div className="hero-reel-controls-group">
          <button
            type="button"
            className="hero-reel-nav-btn"
            onClick={prevSlide}
            aria-label="Previous destination"
            title="Previous destination"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="hero-reel-inline-dots">
            {slides.map((dest, idx) => (
              <button
                key={dest.id}
                type="button"
                className={`hero-reel-inline-dot ${idx === currentIndex ? 'active' : ''}`}
                onClick={() => changeSlide({ index: idx })}
                aria-label={`Go to ${dest.title}`}
                aria-current={idx === currentIndex ? 'true' : undefined}
                title={dest.title}
              />
            ))}
          </div>

          <button
            type="button"
            className="hero-reel-toggle-btn"
            onClick={() => setIsPlaying(!isPlaying)}
            aria-label={isPlaying ? 'Pause destination reel' : 'Play destination reel'}
            title={isPlaying ? 'Pause auto-changing reel' : 'Resume auto-changing reel'}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            <span>{isPlaying ? 'Live Reel' : 'Paused'}</span>
          </button>

          <button
            type="button"
            className="hero-reel-nav-btn"
            onClick={nextSlide}
            aria-label="Next destination"
            title="Next destination"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </>
  );
}
