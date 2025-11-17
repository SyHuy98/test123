const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../data/database.json');

async function seedAdmin() {
  try {
    // Hash password "admin123"
    const passwordHash = await bcrypt.hash('admin123', 10);

    // Đọc database
    const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));

    // Cập nhật user admin
    if (db.users && db.users.length > 0) {
      db.users[0].passwordHash = passwordHash;
    } else {
      db.users = [{
        id: 'u1',
        name: 'Admin',
        email: 'admin@spa.local',
        passwordHash: passwordHash,
        role: 'admin'
      }];
    }

    // Ghi lại database
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');

    console.log('✅ Admin user seeded successfully!');
    console.log('Email: admin@spa.local');
    console.log('Password: admin123');
    console.log('Password Hash:', passwordHash);
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
  }
}

seedAdmin();
