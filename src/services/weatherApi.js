// Public destination coordinates only; this never requests the user's location.
export async function getCurrentWeather(destination = {}, { signal, fetchImpl = fetch } = {}) {
  const { latitude, longitude } = destination || {};
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (
    latitude === null || latitude === undefined || String(latitude).trim() === '' ||
    longitude === null || longitude === undefined || String(longitude).trim() === '' ||
    !Number.isFinite(lat) || lat < -90 || lat > 90 ||
    !Number.isFinite(lon) || lon < -180 || lon > 180
  ) {
    throw new TypeError('Valid latitude and longitude are required for weather.');
  }

  const query = new URLSearchParams({
    latitude: String(lat), longitude: String(lon),
    current: 'temperature_2m', temperature_unit: 'celsius', timezone: 'auto',
  });
  const timeout = AbortSignal.timeout(10000);
  const response = await fetchImpl(`https://api.open-meteo.com/v1/forecast?${query}`, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok) throw new Error(`Weather service returned HTTP ${response.status}.`);
  const data = await response.json();
  if (data.current && data.current.temperature_2m === null) return null;
  if (!Number.isFinite(data.current?.temperature_2m) || typeof data.current?.time !== 'string') {
    throw new Error('Weather service returned invalid data.');
  }
  return { temperature: data.current.temperature_2m, time: data.current.time };
}
