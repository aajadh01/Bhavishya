import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../../data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class Store {
  constructor(collectionName) {
    this.collectionName = collectionName;
    this.filePath = path.join(DATA_DIR, `${collectionName}.json`);
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([]), 'utf8');
    }
  }

  _read() {
    try {
      const content = fs.readFileSync(this.filePath, 'utf8');
      return JSON.parse(content || '[]');
    } catch (e) {
      return [];
    }
  }

  _write(data) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf8');
  }

  find(query = {}) {
    const data = this._read();
    return data.filter(item => {
      for (const [key, val] of Object.entries(query)) {
        if (item[key] !== val) return false;
      }
      return true;
    });
  }

  findOne(query = {}) {
    const data = this._read();
    return data.find(item => {
      for (const [key, val] of Object.entries(query)) {
        if (item[key] !== val) return false;
      }
      return true;
    }) || null;
  }

  findById(id) {
    return this.findOne({ _id: id }) || this.findOne({ id });
  }

  create(doc) {
    const data = this._read();
    const newDoc = {
      _id: doc._id || `id_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...doc
    };
    data.push(newDoc);
    this._write(data);
    return newDoc;
  }

  findOneAndUpdate(query, update, options = { new: true, upsert: false }) {
    const data = this._read();
    const index = data.findIndex(item => {
      for (const [key, val] of Object.entries(query)) {
        if (item[key] !== val) return false;
      }
      return true;
    });

    if (index === -1) {
      if (options.upsert) {
        const updateData = update.$set ? { ...query, ...update.$set } : { ...query, ...update };
        const newDoc = this.create(updateData);
        return newDoc;
      }
      return null;
    }

    let item = data[index];
    if (update.$set) {
      item = { ...item, ...update.$set, updatedAt: new Date().toISOString() };
    } else {
      item = { ...item, ...update, updatedAt: new Date().toISOString() };
    }

    if (update.$push) {
      for (const [key, pushVal] of Object.entries(update.$push)) {
        if (!Array.isArray(item[key])) item[key] = [];
        item[key].push(pushVal);
      }
    }

    data[index] = item;
    this._write(data);
    return item;
  }

  deleteOne(query) {
    const data = this._read();
    const filtered = data.filter(item => {
      for (const [key, val] of Object.entries(query)) {
        if (item[key] === val) return false;
      }
      return true;
    });
    this._write(filtered);
    return { deletedCount: data.length - filtered.length };
  }
}

export const getStore = (name) => new Store(name);
