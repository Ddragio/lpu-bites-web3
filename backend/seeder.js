require('dotenv').config();
const mongoose = require('mongoose');
const Outlet = require('./models/Outlet');

// Seeded random for consistent scores per outlet
function seededScore(name, min, max) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = ((hash << 5) - hash) + name.charCodeAt(i);
  return min + Math.abs(hash) % (max - min + 1);
}

function makeOutlet(id, name, zone, zoneId, photoPath, lat, lng) {
  const score = seededScore(name, 40, 98);
  const confidence = seededScore(name + 'conf', 75, 98);
  const taste = parseFloat((3.0 + (score / 100) * 2).toFixed(1));
  const overall = parseFloat((taste * 0.9 + Math.random() * 0.3).toFixed(1));
  const totalReviews = seededScore(name + 'rev', 30, 500);

  return {
    name,
    zone,
    zoneId,
    lat,
    lng,
    photos: [{ url: photoPath }],
    aiScore: score,
    aiConfidence: confidence,
    userRating: {
      foodTaste: taste,
      staffBehavior: parseFloat((taste - 0.3 + Math.random() * 0.5).toFixed(1)),
      portionSize: parseFloat((taste - 0.2 + Math.random() * 0.4).toFixed(1)),
      valueForMoney: parseFloat((taste - 0.1 + Math.random() * 0.3).toFixed(1)),
      packagingQuality: parseFloat((taste - 0.5 + Math.random() * 0.6).toFixed(1)),
      overall,
    },
    totalReviews,
    trendingDish: name,
    isOpen: score > 30,
    status: score < 50 ? 'flagged' : score < 65 ? 'under_review' : 'verified',
  };
}

// Slight lat/lng offsets so outlets within the same zone don't stack
function offset(base, index, scale = 0.0004) {
  const angle = (index / 8) * 2 * Math.PI;
  return base + Math.cos(angle) * scale * (index % 3 + 1);
}
function offsetLng(base, index, scale = 0.0004) {
  const angle = (index / 8) * 2 * Math.PI;
  return base + Math.sin(angle) * scale * (index % 3 + 1);
}

// Zone centers
const Z = {
  fc1: { lat: 31.257784818353166, lng: 75.70812936277301 },
  fc2: { lat: 31.252387422607082, lng: 75.70168776591501 },
  fc3: { lat: 31.25062178537221,  lng: 75.70022217882948 },
  fc4: { lat: 31.250687799370446, lng: 75.70458644343749 },
  fc5: { lat: 31.246953389746192, lng: 75.70454432406734 },
};

const outlets = [
  // FC1
  makeOutlet('fc1-01', 'Wow Momo', 'Food Court 1', 'fc1', '/photos/fc1/Wow Momo.jpeg', offset(Z.fc1.lat, 0), offsetLng(Z.fc1.lng, 0)),
  makeOutlet('fc1-02', 'Protien House', 'Food Court 1', 'fc1', '/photos/fc1/Protien House.jpeg', offset(Z.fc1.lat, 1), offsetLng(Z.fc1.lng, 1)),
  makeOutlet('fc1-03', 'Radhe Radhe Food', 'Food Court 1', 'fc1', '/photos/fc1/Radhe Radhe Food.jpeg', offset(Z.fc1.lat, 2), offsetLng(Z.fc1.lng, 2)),
  makeOutlet('fc1-04', 'The Tandoori Hub', 'Food Court 1', 'fc1', '/photos/fc1/The Tandoori Hub.jpeg', offset(Z.fc1.lat, 3), offsetLng(Z.fc1.lng, 3)),
  makeOutlet('fc1-05', 'Amul', 'Food Court 1', 'fc1', '/photos/fc1/Amul.jpeg', offset(Z.fc1.lat, 4), offsetLng(Z.fc1.lng, 4)),
  makeOutlet('fc1-06', 'SFC', 'Food Court 1', 'fc1', '/photos/fc1/SFC.jpeg', offset(Z.fc1.lat, 5), offsetLng(Z.fc1.lng, 5)),
  makeOutlet('fc1-07', 'Arab', 'Food Court 1', 'fc1', '/photos/fc1/Arab.jpeg', offset(Z.fc1.lat, 6), offsetLng(Z.fc1.lng, 6)),
  makeOutlet('fc1-08', 'BokkiTokki', 'Food Court 1', 'fc1', '/photos/fc1/BokkiTokki.jpeg', offset(Z.fc1.lat, 7), offsetLng(Z.fc1.lng, 7)),

  // FC2
  makeOutlet('fc2-01', 'Pakka Adda', 'Food Court 2', 'fc2', '/photos/fc2/Pakka adda.jpg', offset(Z.fc2.lat, 0), offsetLng(Z.fc2.lng, 0)),
  makeOutlet('fc2-02', 'HangOuts', 'Food Court 2', 'fc2', '/photos/fc2/HangOuts.jpg', offset(Z.fc2.lat, 1), offsetLng(Z.fc2.lng, 1)),
  makeOutlet('fc2-03', 'Nand Juice', 'Food Court 2', 'fc2', '/photos/fc2/Nand Juice.jpg', offset(Z.fc2.lat, 2), offsetLng(Z.fc2.lng, 2)),
  makeOutlet('fc2-04', 'Chai Nagri', 'Food Court 2', 'fc2', '/photos/fc2/Chai Nagri.jpg', offset(Z.fc2.lat, 3), offsetLng(Z.fc2.lng, 3)),
  makeOutlet('fc2-05', 'Roll Express', 'Food Court 2', 'fc2', '/photos/fc2/Roll Express.jpg', offset(Z.fc2.lat, 4), offsetLng(Z.fc2.lng, 4)),
  makeOutlet('fc2-06', 'Crispy Eden', 'Food Court 2', 'fc2', '/photos/fc2/Crispy Eden.jpg', offset(Z.fc2.lat, 5), offsetLng(Z.fc2.lng, 5)),

  // FC3
  makeOutlet('fc3-01', 'Amritsari Kulcha', 'Food Court 3', 'fc3', '/photos/fc3/Amritsari Kulcha.jpg', offset(Z.fc3.lat, 0), offsetLng(Z.fc3.lng, 0)),
  makeOutlet('fc3-02', 'Daksh Juice Bar', 'Food Court 3', 'fc3', '/photos/fc3/Daksh Juice Bar.jpg', offset(Z.fc3.lat, 1), offsetLng(Z.fc3.lng, 1)),
  makeOutlet('fc3-03', 'Mck', 'Food Court 3', 'fc3', '/photos/fc3/Mck.jpg', offset(Z.fc3.lat, 2), offsetLng(Z.fc3.lng, 2)),
  makeOutlet('fc3-04', 'Chines Juice', 'Food Court 3', 'fc3', '/photos/fc3/Chines Juice.jpg', offset(Z.fc3.lat, 3), offsetLng(Z.fc3.lng, 3)),
  makeOutlet('fc3-05', "Kathi Roll's", 'Food Court 3', 'fc3', "/photos/fc3/Kathi Roll's.jpg", offset(Z.fc3.lat, 4), offsetLng(Z.fc3.lng, 4)),
  makeOutlet('fc3-06', 'Khao Piyo', 'Food Court 3', 'fc3', '/photos/fc3/Khao Piyo.jpg', offset(Z.fc3.lat, 5), offsetLng(Z.fc3.lng, 5)),
  makeOutlet('fc3-07', 'Govind Bakers', 'Food Court 3', 'fc3', '/photos/fc3/Govind Bakers.jpg', offset(Z.fc3.lat, 6), offsetLng(Z.fc3.lng, 6)),
  makeOutlet('fc3-08', 'Tripti', 'Food Court 3', 'fc3', '/photos/fc3/tripti.jpg', offset(Z.fc3.lat, 7), offsetLng(Z.fc3.lng, 7)),
  makeOutlet('fc3-09', 'Vrindawan Bakers', 'Food Court 3', 'fc3', '/photos/fc3/Vrindawan bakers.jpg', offset(Z.fc3.lat, 8), offsetLng(Z.fc3.lng, 8)),
  makeOutlet('fc3-10', 'Veggie Grill', 'Food Court 3', 'fc3', '/photos/fc3/Veggie Grill.jpg', offset(Z.fc3.lat, 9), offsetLng(Z.fc3.lng, 9)),
  makeOutlet('fc3-11', 'Froot Shoot', 'Food Court 3', 'fc3', '/photos/fc3/Froot Shoot.jpg', offset(Z.fc3.lat, 10), offsetLng(Z.fc3.lng, 10)),
  makeOutlet('fc3-12', 'Amul', 'Food Court 3', 'fc3', '/photos/fc3/Amul.jpg', offset(Z.fc3.lat, 11), offsetLng(Z.fc3.lng, 11)),
  makeOutlet('fc3-13', 'Madurai Special', 'Food Court 3', 'fc3', '/photos/fc3/Madurai Special.jpg', offset(Z.fc3.lat, 12), offsetLng(Z.fc3.lng, 12)),
  makeOutlet('fc3-14', "Nanki's", 'Food Court 3', 'fc3', "/photos/fc3/Nanki's.jpg", offset(Z.fc3.lat, 13), offsetLng(Z.fc3.lng, 13)),
  makeOutlet('fc3-15', 'Protien House', 'Food Court 3', 'fc3', '/photos/fc3/Protien House.jpg', offset(Z.fc3.lat, 14), offsetLng(Z.fc3.lng, 14)),
  makeOutlet('fc3-16', 'Foodie Lover', 'Food Court 3', 'fc3', '/photos/fc3/Foodie Lover.jpg', offset(Z.fc3.lat, 15), offsetLng(Z.fc3.lng, 15)),
  makeOutlet('fc3-17', 'Kanish Bakery', 'Food Court 3', 'fc3', '/photos/fc3/Kanish Bakery.jpg', offset(Z.fc3.lat, 16), offsetLng(Z.fc3.lng, 16)),

  // FC4
  makeOutlet('fc4-01', 'Campus Fusion', 'Food Court 4', 'fc4', '/photos/fc4/Campus fusion.jpg', offset(Z.fc4.lat, 0), offsetLng(Z.fc4.lng, 0)),
  makeOutlet('fc4-02', 'Mh', 'Food Court 4', 'fc4', '/photos/fc4/Mh.jpg', offset(Z.fc4.lat, 1), offsetLng(Z.fc4.lng, 1)),
  makeOutlet('fc4-03', 'Sandy Sandwich', 'Food Court 4', 'fc4', '/photos/fc4/Sandy Sandwich.jpg', offset(Z.fc4.lat, 2), offsetLng(Z.fc4.lng, 2)),
  makeOutlet('fc4-04', 'Duo Delights', 'Food Court 4', 'fc4', '/photos/fc4/Duo Delithts.jpg', offset(Z.fc4.lat, 3), offsetLng(Z.fc4.lng, 3)),
  makeOutlet('fc4-05', 'Hungary Panda', 'Food Court 4', 'fc4', '/photos/fc4/Hungary panda.jpg', offset(Z.fc4.lat, 4), offsetLng(Z.fc4.lng, 4)),
  makeOutlet('fc4-06', 'Apna Coffee Wala', 'Food Court 4', 'fc4', '/photos/fc4/Apna Coffe Wala.jpg', offset(Z.fc4.lat, 5), offsetLng(Z.fc4.lng, 5)),

  // FC5
  makeOutlet('fc5-01', 'K.Lazeez Kathi Roll', 'Food Court 5', 'fc5', '/photos/fc5/K.Lazeez Kathi Roll.jpeg', offset(Z.fc5.lat, 0), offsetLng(Z.fc5.lng, 0)),
  makeOutlet('fc5-02', 'KitKat Break Zone', 'Food Court 5', 'fc5', '/photos/fc5/KitKat Break Zone.jpeg', offset(Z.fc5.lat, 1), offsetLng(Z.fc5.lng, 1)),
  makeOutlet('fc5-03', 'Nk Food Court', 'Food Court 5', 'fc5', '/photos/fc5/Nk Food Court.jpeg', offset(Z.fc5.lat, 2), offsetLng(Z.fc5.lng, 2)),
  makeOutlet('fc5-04', 'Bir Enterprises', 'Food Court 5', 'fc5', '/photos/fc5/Bir Enterprises.jpeg', offset(Z.fc5.lat, 3), offsetLng(Z.fc5.lng, 3)),
  makeOutlet('fc5-05', 'Nand Juice', 'Food Court 5', 'fc5', '/photos/fc5/Nand Juice.jpeg', offset(Z.fc5.lat, 4), offsetLng(Z.fc5.lng, 4)),
];

const seedDB = async () => {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error("MONGO_URI is missing in .env");

    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB Atlas');

    // Clear existing outlets to prevent duplicates
    await Outlet.deleteMany({});
    console.log('🗑️  Cleared existing outlets');

    // Insert all 42 outlets
    await Outlet.insertMany(outlets);
    console.log(`🌱 Successfully seeded ${outlets.length} outlets into the database!`);

    process.exit();
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
