import { searchDuffelFlights } from '../../server.js';

export async function POST(request) {
  let search;
  try {
    search = await request.json();
  } catch {
    return Response.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  if (!search || typeof search !== 'object' || Array.isArray(search)) {
    return Response.json({ error: 'Expected a flight search object.' }, { status: 400 });
  }

  try {
    return Response.json(await searchDuffelFlights(search));
  } catch (error) {
    return Response.json({ error: error.message || 'Flight search failed.' }, { status: error.status || 502 });
  }
}
