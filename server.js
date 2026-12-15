// Flight search proxy. Ignav credentials stay on the server.

import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { fileURLToPath, pathToFileURL } from 'url';
import { dirname, join } from 'path';
import { createDemoFlights } from './src/features/flights/data/demoFlights.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load local development secrets without adding a dotenv dependency.
try {
  const envText = await readFile(join(__dirname, '.env'), 'utf8');
  for (const line of envText.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match && !Object.hasOwn(process.env, match[1])) {
      process.env[match[1]] = match[2].replace(/^(?:"([^"]*)"|'([^']*)')$/, (_, doubleQuoted, singleQuoted) => doubleQuoted ?? singleQuoted);
    }
  }
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const PORT = process.env.PORT || 4000;
const CABIN_CLASSES = {
  Economy: 'economy',
  'Premium Economy': 'premium_economy',
  Business: 'business',
  First: 'first',
};

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 32_000) {
        reject(Object.assign(new Error('Request body is too large.'), { status: 413 }));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch {
        reject(Object.assign(new Error('Request body must be valid JSON.'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function toFlight(itinerary, origin, destination, passengerCount) {
  const segments = itinerary.outbound?.segments || [];
  const first = segments[0];
  const last = segments.at(-1);
  if (!first || !last) return null;

  const departure = first.departure_time_local || '';
  const arrival = last.arrival_time_local || '';
  const amount = Number(itinerary.price?.amount);
  const currency = itinerary.price?.currency || 'INR';
  const airline = itinerary.outbound?.carrier || first.operating_carrier_name || 'Airline';
  const flightNumber = segments.map((segment) => `${segment.marketing_carrier_code || ''}${segment.flight_number || ''}`).filter(Boolean).join(' / ');
  const returnSegments = itinerary.inbound?.segments || [];
  const returnFirst = returnSegments[0];
  const returnLast = returnSegments.at(-1);
  const returnFlight = returnFirst && returnLast ? {
    from: returnFirst.departure_airport || destination,
    to: returnLast.arrival_airport || origin,
    departure: (returnFirst.departure_time_local || '').slice(11, 16),
    arrival: (returnLast.arrival_time_local || '').slice(11, 16),
    date: (returnFirst.departure_time_local || '').slice(0, 10),
    flightNumber: returnSegments.map((segment) => `${segment.marketing_carrier_code || ''}${segment.flight_number || ''}`).filter(Boolean).join(' / '),
  } : null;

  return {
    id: itinerary.ignav_id,
    ignavId: itinerary.ignav_id,
    isLiveOffer: true,
    airline,
    flightNumber: flightNumber || itinerary.ignav_id,
    from: first.departure_airport || origin,
    to: last.arrival_airport || destination,
    departure: departure.slice(11, 16),
    arrival: arrival.slice(11, 16),
    duration: `${Math.floor((Number(itinerary.outbound?.duration_minutes) || 0) / 60)}h ${(Number(itinerary.outbound?.duration_minutes) || 0) % 60}m`,
    durationMinutes: Number(itinerary.outbound?.duration_minutes) || 0,
    stops: Math.max(0, segments.length - 1),
    price: amount / passengerCount,
    totalPrice: amount,
    currency,
    returnFlight,
    rating: null,
    refundable: false,
  };
}

export async function searchIgnavFlights(search) {
  const token = process.env.IGNAV_API_KEY;
  const origin = String(search.origin || '').toUpperCase();
  const destination = String(search.destination || '').toUpperCase();
  const adults = Number(search.adults || 1);
  const children = Number(search.children || 0);
  if (!/^[A-Z]{3}$/.test(origin) || !/^[A-Z]{3}$/.test(destination) || origin === destination) {
    throw Object.assign(new Error('Choose two different valid airport codes.'), { status: 400 });
  }
  if (!validDate(search.departDate) || (search.returnDate && !validDate(search.returnDate))) {
    throw Object.assign(new Error('Choose valid departure and return dates.'), { status: 400 });
  }
  if (search.departDate < new Date().toISOString().slice(0, 10)) {
    throw Object.assign(new Error('Departure date cannot be in the past.'), { status: 400 });
  }
  if (search.returnDate && search.returnDate < search.departDate) {
    throw Object.assign(new Error('Return date must be on or after departure date.'), { status: 400 });
  }
  if (!Number.isInteger(adults) || adults < 1 || adults > 9 || !Number.isInteger(children) || children < 0 || adults + children > 9) {
    throw Object.assign(new Error('Flight searches support 1–9 passengers per request.'), { status: 400 });
  }

  if (!token) {
    return {
      source: 'demo',
      message: 'Showing sample offers. Add IGNAV_API_KEY to the server .env file to enable live search.',
      data: createDemoFlights({ origin, destination, cabin: search.cabin, returnDate: search.returnDate || '' }),
    };
  }

  const roundTrip = Boolean(search.returnDate);
  const response = await fetch(`https://ignav.com/api/fares/${roundTrip ? 'round-trip' : 'one-way'}`, {
    method: 'POST',
    headers: {
      'X-Api-Key': token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      origin,
      destination,
      departure_date: search.departDate,
      ...(roundTrip ? { return_date: search.returnDate } : {}),
      adults,
      children,
      cabin_class: CABIN_CLASSES[search.cabin] || 'economy',
      market: 'IN',
    }),
    signal: AbortSignal.timeout(50_000),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload.error?.message || payload.message || `Ignav flight search failed (${response.status}).`;
    throw Object.assign(new Error(message), { status: response.status >= 500 ? 502 : response.status });
  }
  const itineraries = payload.itineraries || [];
  return {
    source: 'ignav',
    message: itineraries.length ? '' : 'Ignav returned no fares for these dates and airports.',
    data: itineraries.map((itinerary) => toFlight(itinerary, origin, destination, adults + children)).filter(Boolean),
  };
}

function startServer() {
  return createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
      res.writeHead(204).end();
      return;
    }
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (req.method === 'POST' && url.pathname === '/api/flights/search') {
      try {
        const result = await searchIgnavFlights(await readRequestBody(req));
        sendJson(res, 200, result);
      } catch (error) {
        sendJson(res, error.status || 502, { error: error.message || 'Flight search failed.' });
      }
      return;
    }
    sendJson(res, 404, { error: 'Not found' });
  }).listen(PORT, () => {
    console.log(`Flight API listening on http://localhost:${PORT}`);
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  startServer();
}
