/* Private, device-local photo storage. No image is sent to a server. */
(() => {
  const database = new Promise((resolve, reject) => {
    try {
      const request = indexedDB.open('zazhgi-local-photos', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('photos');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Photo storage unavailable'));
      request.onblocked = () => reject(new Error('Photo storage blocked'));
    } catch (error) { reject(error); }
  });
  function transact(mode, action) {
    return database.then(db => new Promise((resolve, reject) => {
      const tx = db.transaction('photos', mode);
      let result;
      try { result = action(tx.objectStore('photos')); } catch (error) { reject(error); return; }
      tx.oncomplete = () => resolve(result && result.result);
      tx.onerror = () => reject(tx.error || new Error('Photo storage failed'));
      tx.onabort = () => reject(tx.error || new Error('Photo storage aborted'));
    }));
  }
  window.LocalPhotos = {
    load: () => transact('readonly', store => store.getAll()),
    save: (id, file) => transact('readwrite', store => store.put({id, file}, id)),
    addMany: entries => transact('readwrite', store => {for(const entry of entries)store.add({id:entry.id,file:entry.file},entry.id)}),
    clear: () => transact('readwrite', store => store.clear()),
  };
})();
