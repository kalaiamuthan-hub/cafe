/* ABC Cafe — Hard-coded demo menu catalog */

window.ABC_CAFE_MENU = [
  {
    id: "strawberry-cheese-coffee",
    name: "Special Strawberry Cheese Coffee",
    category: "Specialty Coffee",
    price: 50,
    description: "Chilled brew layered with sweet berry notes and a velvety cream-cheese foam finish.",
    tone: "berry",
    tag: "House Special",
    monogram: "SC",
    image: "assets/images/strawberry-cheese-coffee.jpg",
    featured: true
  },
  {
    id: "butterscotch-coffee",
    name: "Special Butterscotch Coffee",
    category: "Specialty Coffee",
    price: 50,
    description: "Smooth house coffee swirled with toasted butterscotch caramel for a warm, nutty sip.",
    tone: "butterscotch",
    tag: "Bestseller",
    monogram: "BC",
    image: "assets/images/butterscotch-coffee.jpg",
    featured: true
  },
  {
    id: "chicken-fried-momos",
    name: "Chicken Fried Momos",
    category: "Momos",
    price: 190,
    description: "Crisp golden dumplings stuffed with spiced minced chicken, served hot with house chutney.",
    tone: "espresso",
    tag: "Crispy Favorite",
    monogram: "CM",
    image: "assets/images/chicken-fried-momos.jpg",
    featured: true
  },
  {
    id: "veg-steamed-momos",
    name: "Veg Steamed Momos (5 Pcs)",
    category: "Momos",
    price: 150,
    description: "Soft steamed pockets packed with seasoned garden vegetables and garlic-chilli dip.",
    tone: "herb",
    tag: "Steamed • 5 Pcs",
    monogram: "VM",
    image: "assets/images/veg-steamed-momos.jpg",
    featured: false
  },
  {
    id: "chicken-bread-omelette",
    name: "Chicken Bread Omelette",
    category: "Quick Bites",
    price: 90,
    description: "Fluffy peppered omelette folded with tender spiced chicken between toasted bread slices.",
    tone: "butterscotch",
    tag: "Late-Night Bite",
    monogram: "BO",
    image: "assets/images/chicken-bread-omelette.jpg",
    featured: false
  },
  {
    id: "classic-maggi",
    name: "Classic Maggi",
    category: "Quick Bites",
    price: 70,
    description: "Hot, comforting masala noodles cooked just right — a Mattakadai midnight staple.",
    tone: "espresso",
    tag: "Comfort Bowl",
    monogram: "MG",
    image: "assets/images/classic-maggi.jpg",
    featured: false
  },
  {
    id: "peri-peri-french-fries",
    name: "Peri Peri French Fries",
    category: "Shakes & Sides",
    price: 100,
    description: "Crunchy potato fries tossed generously in tangy, fiery peri peri seasoning.",
    tone: "berry",
    tag: "Spicy Side",
    monogram: "PF",
    image: "assets/images/peri-peri-french-fries.jpg",
    featured: false
  },
  {
    id: "dark-fantasy-milkshake",
    name: "Dark Fantasy Milkshake",
    category: "Shakes & Sides",
    price: 130,
    description: "Thick chocolate milkshake blended with Dark Fantasy biscuits and rich cocoa drizzle.",
    tone: "espresso",
    tag: "Thick Shake",
    monogram: "DF",
    image: "assets/images/dark-fantasy-milkshake.jpg",
    featured: true
  }
];

window.ABC_CAFE_CATEGORIES = [
  "Specialty Coffee",
  "Momos",
  "Quick Bites",
  "Shakes & Sides"
];

window.ABC_CAFE_CONFIG = {
  brandName: "ABC Cafe",
  heroImage: "assets/images/hero-cafe.jpg",
  streetAddress: "Parthasarathy Street, Mattakadai, Thoothukudi, Tamil Nadu",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Parthasarathy+Street+Mattakadai+Thoothukudi",
  phoneDisplay: "+91 98765 43210",
  phoneHref: "tel:+919876543210",
  whatsappUrl: "https://wa.me/919876543210",
  email: "hello@abccafedemo.com",
  instagramHandle: "@abc_cafe_tuticorin",
  instagramUrl: "https://instagram.com/abc_cafe_tuticorin",
  deliveryFee: 40,
  hours: [
    { day: "Mon–Thu & Sat", time: "6:00 AM – 12:00 AM" },
    { day: "Fri", time: "6:00 AM – 12:30 AM" },
    { day: "Sun", time: "6:00 AM – 10:00 PM" }
  ],
  cartKey: "abc_cafe_demo_cart_v1",
  ordersKey: "abc_cafe_demo_orders_v1"
};
