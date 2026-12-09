const destinations = [
  {
    id: 1,
    name: "Paris",
    country: "France",
    rating: 4.8,
    price: 55000,
    category: "Romantic",
    image:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34"
  },
  {
    id: 2,
    name: "Dubai",
    country: "UAE",
    rating: 4.7,
    price: 35000,
    category: "Luxury",
    image:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c"
  },
  {
    id: 3,
    name: "Tokyo",
    country: "Japan",
    rating: 4.9,
    price: 65000,
    category: "Adventure",
    image:
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf"
  },
  {
    id: 4,
    name: "Bali",
    country: "Indonesia",
    rating: 4.8,
    price: 42000,
    category: "Beach",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4"
  },
  {
    id: 5,
    name: "London",
    country: "United Kingdom",
    rating: 4.7,
    price: 60000,
    category: "Culture",
    image:
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad"
  },
  {
    id: 6,
    name: "Maldives",
    country: "Maldives",
    rating: 4.9,
    price: 50000,
    category: "Beach",
    image:
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8"
  },
  {
    id: 7,
    name: "New York",
    country: "USA",
    rating: 4.6,
    price: 70000,
    category: "City",
    image:
      "https://images.unsplash.com/photo-1485871981521-5b1fd3805eee"
  },
  {
    id: 8,
    name: "Switzerland",
    country: "Switzerland",
    rating: 4.9,
    price: 75000,
    category: "Adventure",
    image:
      "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99"
  },
  {
    id: 9,
    name: "Santorini",
    country: "Greece",
    rating: 4.9,
    price: 68000,
    category: "Romantic",
    image:
      "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff"
  },
  {
    id: 10,
    name: "Rome",
    country: "Italy",
    rating: 4.8,
    price: 58000,
    category: "Culture",
    image:
      "https://images.unsplash.com/photo-1552832230-c0197dd311b5"
  },
  {
    id: 11,
    name: "Kyoto",
    country: "Japan",
    rating: 4.9,
    price: 62000,
    category: "Culture",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e"
  },
  {
    id: 12,
    name: "Cape Town",
    country: "South Africa",
    rating: 4.7,
    price: 48000,
    category: "Adventure",
    image:
      "https://images.unsplash.com/photo-1580619305218-814861b181e1"
  },
  {
    id: 13,
    name: "Sydney",
    country: "Australia",
    rating: 4.8,
    price: 72000,
    category: "City",
    image:
      "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9"
  },
  {
    id: 14,
    name: "Cairo",
    country: "Egypt",
    rating: 4.6,
    price: 38000,
    category: "History",
    image:
      "https://images.unsplash.com/photo-1503177119275-0aa32b3a9368"
  },
  {
    id: 15,
    name: "Prague",
    country: "Czech Republic",
    rating: 4.7,
    price: 52000,
    category: "Romantic",
    image:
      "https://images.unsplash.com/photo-1541849546-216549ae216d"
  },
  {
    id: 16,
    name: "Singapore",
    country: "Singapore",
    rating: 4.8,
    price: 45000,
    category: "Luxury",
    image:
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd"
  },
  {
    id: 17,
    name: "Rio de Janeiro",
    country: "Brazil",
    rating: 4.6,
    price: 64000,
    category: "Adventure",
    image:
      "https://images.unsplash.com/photo-1483729558449-99ef09a8c325"
  },
  {
    id: 18,
    name: "Phuket",
    country: "Thailand",
    rating: 4.7,
    price: 30000,
    category: "Beach",
    image:
      "https://images.unsplash.com/photo-1589394815804-964ed0be2eb5"
  },
  {
    id: 19,
    name: "Reykjavik",
    country: "Iceland",
    rating: 4.9,
    price: 80000,
    category: "Adventure",
    image:
      "https://images.unsplash.com/photo-1504893524553-b855bce32c67"
  },
  {
    id: 20,
    name: "Barcelona",
    country: "Spain",
    rating: 4.8,
    price: 56000,
    category: "Culture",
    image:
      "https://images.unsplash.com/photo-1539037116277-4db20889f2d4"
  },
  {
    id: 21,
    name: "Istanbul",
    country: "Turkey",
    rating: 4.7,
    price: 42000,
    category: "Culture",
    image: "https://images.unsplash.com/photo-1527838832700-5059252407fa",
  },
  {
    id: 22,
    name: "Chiang Mai",
    country: "Thailand",
    rating: 4.7,
    price: 32000,
    category: "Culture",
    image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23",
  },
  {
    id: 23,
    name: "Lofoten Islands",
    country: "Norway",
    rating: 4.8,
    price: 76000,
    category: "Nature",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7",
  },
  {
    id: 24,
    name: "Zermatt",
    country: "Switzerland",
    rating: 4.8,
    price: 78000,
    category: "Adventure",
    image: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99",
  },
  {
    id: 25,
    name: "Uluwatu",
    country: "Indonesia",
    rating: 4.7,
    price: 39000,
    category: "Beach",
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914",
  },
];

export { destinations };
export default destinations;
