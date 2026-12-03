export interface MemoryPolaroid {
  id: string;
  slot?: string;
  src: string;
  caption: string;
  date: string;
  location?: string;
  note?: string;
  rotation: string;
  tapeColor: string;
}

export const MEMORIES: MemoryPolaroid[] = [
  {
    id: "beach-walk",
    src: "/memories/sunset_beach.jpg",
    caption: "Sunset Beach Stroll",
    date: "October 2023",
    location: "Coastline Walk",
    note: "Golden hour was breathtaking, but watching you laugh at the incoming waves was my absolute favorite part.",
    rotation: "-rotate-2",
    tapeColor: "rgba(254, 215, 170, 0.75)", // peach washi
  },
  {
    id: "cafe-date",
    src: "/memories/cafe_date.jpg",
    caption: "Sunny Morning Cafe Date",
    date: "November 2023",
    location: "Little Corner Cafe",
    note: "Two heart lattes, warm strawberry shortcake, and endless quiet conversations about our dreams.",
    rotation: "rotate-2",
    tapeColor: "rgba(251, 207, 232, 0.75)", // pink washi
  },
  {
    id: "stargazing",
    src: "/memories/stargazing.jpg",
    caption: "Stargazing & Fairy Lights",
    date: "February 2024",
    location: "Pine Ridge Overlook",
    note: "Wrapped under one big wool blanket, lantern glowing, pointing out constellations until 3 AM.",
    rotation: "-rotate-1",
    tapeColor: "rgba(221, 214, 254, 0.75)", // lilac washi
  },
  {
    id: "cherry-blossom",
    src: "/memories/cherry_blossom.jpg",
    caption: "Cherry Blossoms in Spring",
    date: "April 2024",
    location: "Sakura Garden Walk",
    note: "Pink petals raining softly everywhere. You put a little blossom in my hair and took my hand.",
    rotation: "rotate-3",
    tapeColor: "rgba(254, 205, 211, 0.75)", // rose washi
  },
  {
    id: "autumn-walk",
    src: "/memories/autumn_walk.jpg",
    caption: "Golden Autumn Afternoon",
    date: "September 2024",
    location: "Maple Park",
    note: "Crunching leaves, warm sweaters, and that cozy golden light that makes everything feel eternal.",
    rotation: "-rotate-2",
    tapeColor: "rgba(254, 240, 138, 0.75)", // yellow washi
  },
  {
    id: "road-trip",
    src: "/memories/road_trip.jpg",
    caption: "Spontaneous Mountain Road Trip",
    date: "June 2024",
    location: "Sunrise Mountain Pass",
    note: "Windows rolled down, favorite songs blasting, nowhere to be except together on the open road.",
    rotation: "rotate-1",
    tapeColor: "rgba(187, 247, 208, 0.75)", // sage washi
  },
];

