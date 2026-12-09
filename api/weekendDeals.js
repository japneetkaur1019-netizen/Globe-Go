import catalogue from '../mock-db.json' with { type: 'json' };

export function GET() {
  return Response.json(catalogue.weekendDeals);
}
