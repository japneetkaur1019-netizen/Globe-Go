const DEMO_AIRLINES = [
  { name: "IndiGo", code: "6E", base: 5400, rating: 4.3, duration: 135, stops: 0 },
  { name: "Air India", code: "AI", base: 6200, rating: 4.5, duration: 140, stops: 0 },
  { name: "Vistara", code: "UK", base: 6800, rating: 4.6, duration: 130, stops: 0 },
  { name: "Akasa Air", code: "QP", base: 4900, rating: 4.2, duration: 145, stops: 0 },
  { name: "SpiceJet", code: "SG", base: 4200, rating: 4.0, duration: 285, stops: 1 },
  { name: "Air India Express", code: "IX", base: 5100, rating: 4.1, duration: 300, stops: 1 },
  { name: "Emirates", code: "EK", base: 19500, rating: 4.8, duration: 380, stops: 1 },
  { name: "Qatar Airways", code: "QR", base: 22500, rating: 4.9, duration: 450, stops: 2 },
];

const TIMES = [
  { departure: "06:15", arrival: "08:35" },
  { departure: "09:40", arrival: "12:00" },
  { departure: "13:10", arrival: "15:35" },
  { departure: "16:45", arrival: "19:10" },
  { departure: "20:30", arrival: "22:50" },
  { departure: "22:15", arrival: "00:40" },
  { departure: "07:30", arrival: "12:30" },
  { departure: "18:20", arrival: "23:25" },
];

export function createDemoFlights({ origin, destination, cabin = "Economy", returnDate = "" }) {
  const multiplier = cabin === "Business" ? 2.8 : cabin === "Premium Economy" ? 1.5 : cabin === "First" ? 4.5 : 1;

  return DEMO_AIRLINES.map((airline, index) => {
    const time = TIMES[index % TIMES.length];
    const flightNumber = `${airline.code}-${200 + index * 73}`;
    const durationHours = Math.floor(airline.duration / 60);
    const durationMinutes = airline.duration % 60;

    return {
      id: `demo_${origin}_${destination}_${index}`,
      isLiveOffer: false,
      airline: airline.name,
      flightNumber,
      from: origin,
      to: destination,
      departure: time.departure,
      arrival: time.arrival,
      duration: `${durationHours}h ${durationMinutes}m`,
      durationMinutes: airline.duration,
      stops: airline.stops,
      price: Math.round(airline.base * multiplier * (returnDate ? 1.75 : 1)),
      rating: airline.rating,
      refundable: index % 2 === 0,
      meals: index !== 3,
      currency: "INR",
      ...(returnDate ? {
        returnFlight: {
          from: destination,
          to: origin,
          departure: "10:30",
          arrival: "12:50",
          date: returnDate,
          flightNumber: `${airline.code}-${201 + index * 73}`,
          stops: airline.stops,
        },
      } : {}),
    };
  });
}
