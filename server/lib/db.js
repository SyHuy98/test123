const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../data/database.json');

// Queue để đảm bảo atomic writes
let writeQueue = Promise.resolve();

/**
 * Đọc database từ file JSON
 */
function read() {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database:', error);
    // Khởi tạo DB mới nếu không tồn tại
    const initialDb = {
      users: [],
      services: [],
      customers: [],
      appointments: [],
      settings: {
        statuses: ["Đặt lịch", "Đã check-in", "Đang làm", "Hoàn thành", "Hủy", "Không đến"]
      }
    };
    writeSync(initialDb);
    return initialDb;
  }
}

/**
 * Ghi database với atomic write (dùng file tạm + rename)
 * Được queue hoá để tránh race condition
 */
function write(data) {
  return new Promise((resolve, reject) => {
    writeQueue = writeQueue.then(() => {
      return new Promise((res, rej) => {
        const tmpPath = DB_PATH + '.tmp';
        const content = JSON.stringify(data, null, 2);

        fs.writeFile(tmpPath, content, 'utf8', (err) => {
          if (err) {
            rej(err);
            return reject(err);
          }

          fs.rename(tmpPath, DB_PATH, (renameErr) => {
            if (renameErr) {
              rej(renameErr);
              return reject(renameErr);
            }
            res();
            resolve();
          });
        });
      });
    }).catch(reject);
  });
}

/**
 * Ghi đồng bộ (chỉ dùng khi khởi tạo)
 */
function writeSync(data) {
  const content = JSON.stringify(data, null, 2);
  fs.writeFileSync(DB_PATH, content, 'utf8');
}

/**
 * Thêm item vào collection
 */
async function push(collection, item) {
  const db = read();
  if (!db[collection]) {
    db[collection] = [];
  }
  db[collection].push(item);
  await write(db);
  return item;
}

/**
 * Cập nhật item trong collection
 */
async function patch(collection, id, partial) {
  const db = read();
  const index = db[collection].findIndex(item => item.id === id);

  if (index === -1) {
    throw new Error(`Item with id ${id} not found in ${collection}`);
  }

  db[collection][index] = { ...db[collection][index], ...partial };
  await write(db);
  return db[collection][index];
}

/**
 * Xoá item khỏi collection
 */
async function remove(collection, id) {
  const db = read();
  const index = db[collection].findIndex(item => item.id === id);

  if (index === -1) {
    throw new Error(`Item with id ${id} not found in ${collection}`);
  }

  const removed = db[collection].splice(index, 1)[0];
  await write(db);
  return removed;
}

/**
 * Tìm item trong collection
 */
function find(collection, predicate) {
  const db = read();
  return db[collection]?.filter(predicate) || [];
}

/**
 * Tìm một item trong collection
 */
function findOne(collection, predicate) {
  const db = read();
  return db[collection]?.find(predicate);
}

module.exports = {
  read,
  write,
  writeSync,
  push,
  patch,
  remove,
  find,
  findOne
};
