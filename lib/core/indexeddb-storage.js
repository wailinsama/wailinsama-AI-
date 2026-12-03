import { MemoryStorage,                      } from './store.js';

const DB_NAME = 'dsh-study-archive';
const STORE = 'kv';

/** 浏览器端持久化；不支持 IndexedDB 时退回内存，至少不崩 */
export class IndexedDbStorage                            {
  #db                      ;

  constructor() {
    this.#db = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async get   (key        )                         {
    const db = await this.#db;
    return new Promise((resolve, reject) => {
      const request = db.transaction(STORE, 'readonly').objectStore(STORE).get(key);
      request.onsuccess = () => resolve(request.result                 );
      request.onerror = () => reject(request.error);
    });
  }

  async set   (key        , value   )                {
    const db = await this.#db;
    await new Promise      ((resolve, reject) => {
      const transaction = db.transaction(STORE, 'readwrite');
      transaction.objectStore(STORE).put(value, key);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }
}

export function createBrowserStorage()                  {
  return typeof indexedDB === 'undefined' ? new MemoryStorage() : new IndexedDbStorage();
}
