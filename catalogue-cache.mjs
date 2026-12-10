// Only public course metadata is stored. Eligibility always uses a live snapshot.
let connection;
function openCache() {
  if (!connection) connection = new Promise((resolve, reject) => {
    const request = indexedDB.open('radha-chandra-public-courses', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('catalogue');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return connection;
}

export async function readCatalogue() {
  const db = await openCache();
  return new Promise((resolve, reject) => {
    const request = db.transaction('catalogue').objectStore('catalogue').get('courses');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function cacheCatalogue(courses) {
  const db = await openCache();
  const transaction = db.transaction('catalogue', 'readwrite');
  return new Promise((resolve, reject) => {
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(transaction.error);
    transaction.objectStore('catalogue').put(courses, 'courses');
  });
}
