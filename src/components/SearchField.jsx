export default function SearchField({ name, label, icon, value, error, onChange, onBlur, placeholder, type = 'text', min, max, suggestions, hint }) {
  return (
    <div className="search-input-box">
      {icon}
      <div className="search-input-content">
        <label htmlFor={`search-${name}`} className="search-input-label">{label}</label>
        <input id={`search-${name}`} name={name} type={type} value={value} min={min} max={max}
          onChange={onChange} onBlur={onBlur} placeholder={placeholder} required
          list={suggestions?.length ? `options-${name}` : undefined}
          aria-invalid={Boolean(error)} aria-describedby={error ? `error-${name}` : hint ? `hint-${name}` : undefined} />
        {Boolean(suggestions?.length) && (
          <datalist id={`options-${name}`}>
            {suggestions.map(({ name, country }) => <option key={name} value={name}>{country}</option>)}
          </datalist>
        )}
        {hint && !error && <small id={`hint-${name}`} role="status">{hint}</small>}
        {error && <small id={`error-${name}`} role="alert">{error}</small>}
      </div>
    </div>
  );
}
