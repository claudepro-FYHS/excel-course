/* Decrypts files produced by tools/encrypt_teacher_files.py
   Format: "EXL1" (4 bytes) + salt (16) + iv (12) + AES-256-GCM ciphertext. Key = PBKDF2-SHA256(password, salt, 200000). */
window.TCrypto = {
  async decrypt(buf, password) {
    const u = new Uint8Array(buf);
    const magic = new TextDecoder().decode(u.slice(0, 4));
    if (magic !== 'EXL1') throw new Error('bad file');
    const salt = u.slice(4, 20), iv = u.slice(20, 32), data = u.slice(32);
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256'}, base, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
    return await crypto.subtle.decrypt({name: 'AES-GCM', iv}, key, data);
  },
  async fetchDecrypt(url, password) {
    const r = await fetch(url, {cache: 'no-store'});
    if (!r.ok) throw new Error('无法下载 ' + url);
    return this.decrypt(await r.arrayBuffer(), password);
  }
};
