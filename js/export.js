/**
 * BotForge Project Exporter Module
 * Enables downloading project JSON config, single files, README, and pure-client ZIP archives.
 */
const ExportManager = {
  /**
   * Download a single string as a file
   */
  downloadSingleFile(filename, content, mimeType = 'text/plain') {
    if (!content) {
      if (window.App && window.App.showToast) {
        window.App.showToast('File content is empty.', 'error');
      }
      return;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    if (window.App && window.App.showToast) {
      window.App.showToast(`Downloaded ${filename}`, 'success');
    }
  },

  /**
   * Export Project Configuration as JSON file
   */
  exportProjectConfig(project) {
    if (!project) return;
    const jsonStr = JSON.stringify(project, null, 2);
    const filename = `${project.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-config.json`;
    this.downloadSingleFile(filename, jsonStr, 'application/json');
  },

  /**
   * Export full project as a valid standard ZIP archive using pure JS (PKZip format)
   */
  exportProjectZip(projectName, files) {
    if (!files || Object.keys(files).length === 0) {
      if (window.App && window.App.showToast) {
        window.App.showToast('No files to export.', 'error');
      }
      return;
    }

    try {
      const zipBlob = this.createZipBlob(files);
      const safeName = (projectName || 'botforge-project').toLowerCase().replace(/[^a-z0-9]/g, '-');
      const filename = `${safeName}.zip`;

      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      if (window.App && window.App.showToast) {
        window.App.showToast(`Project exported as ${filename}!`, 'success');
      }
    } catch (e) {
      console.error('ZIP generation error:', e);
      if (window.App && window.App.showToast) {
        window.App.showToast('ZIP bundling failed. Downloading main files individually.', 'error');
      }
      // Fallback: download entry file
      const entryKey = Object.keys(files)[0];
      this.downloadSingleFile(entryKey.split('/').pop(), files[entryKey]);
    }
  },

  /**
   * Pure JS PKZip uncompressed (Store) packager.
   * Works client-side in all modern browsers without third-party CDN dependencies.
   */
  createZipBlob(files) {
    const fileEntries = [];
    const encoder = new TextEncoder();

    // Calculate CRC32 table
    const crcTable = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
      }
      crcTable[i] = c;
    }

    const calcCrc32 = (uint8Array) => {
      let crc = 0 ^ (-1);
      for (let i = 0; i < uint8Array.length; i++) {
        crc = (crc >>> 8) ^ crcTable[(crc ^ uint8Array[i]) & 0xFF];
      }
      return (crc ^ (-1)) >>> 0;
    };

    let offset = 0;
    const localHeaders = [];
    const centralDirs = [];

    for (const [path, content] of Object.entries(files)) {
      const cleanPath = path.replace(/^\//, '');
      const pathBytes = encoder.encode(cleanPath);
      const contentBytes = typeof content === 'string' ? encoder.encode(content) : new Uint8Array(content);
      const crc = calcCrc32(contentBytes);
      const size = contentBytes.length;

      // Local file header (30 bytes + path length)
      const localHeader = new Uint8Array(30 + pathBytes.length);
      const localView = new DataView(localHeader.buffer);
      localView.setUint32(0, 0x04034b50, true); // Local file header signature
      localView.setUint16(4, 20, true);         // Version needed
      localView.setUint16(6, 0, true);          // General purpose flag
      localView.setUint16(8, 0, true);          // Compression method (0 = store)
      localView.setUint16(10, 0, true);         // Mod time
      localView.setUint16(12, 0, true);         // Mod date
      localView.setUint32(14, crc, true);       // CRC-32
      localView.setUint32(18, size, true);      // Compressed size
      localView.setUint32(22, size, true);      // Uncompressed size
      localView.setUint16(26, pathBytes.length, true); // Filename length
      localView.setUint16(28, 0, true);         // Extra field length
      localHeader.set(pathBytes, 30);

      // Central directory header (46 bytes + path length)
      const centralDir = new Uint8Array(46 + pathBytes.length);
      const cdView = new DataView(centralDir.buffer);
      cdView.setUint32(0, 0x02014b50, true);    // Central directory file header signature
      cdView.setUint16(4, 20, true);            // Version made by
      cdView.setUint16(6, 20, true);            // Version needed
      cdView.setUint16(8, 0, true);             // Flag
      cdView.setUint16(10, 0, true);            // Compression (0 = store)
      cdView.setUint16(12, 0, true);            // Mod time
      cdView.setUint16(14, 0, true);            // Mod date
      cdView.setUint32(16, crc, true);          // CRC-32
      cdView.setUint32(20, size, true);         // Compressed size
      cdView.setUint32(24, size, true);         // Uncompressed size
      cdView.setUint16(28, pathBytes.length, true); // Filename length
      cdView.setUint16(30, 0, true);            // Extra field length
      cdView.setUint16(32, 0, true);            // Comment length
      cdView.setUint16(34, 0, true);            // Disk number start
      cdView.setUint16(36, 0, true);            // Internal file attributes
      cdView.setUint32(38, 0, true);            // External file attributes
      cdView.setUint32(42, offset, true);       // Relative offset of local header
      centralDir.set(pathBytes, 46);

      localHeaders.push(localHeader, contentBytes);
      centralDirs.push(centralDir);

      offset += localHeader.length + contentBytes.length;
    }

    const centralDirOffset = offset;
    let centralDirSize = 0;
    centralDirs.forEach(cd => centralDirSize += cd.length);

    // End of central directory record (22 bytes)
    const eocd = new Uint8Array(22);
    const eocdView = new DataView(eocd.buffer);
    eocdView.setUint32(0, 0x06054b50, true);    // Signature
    eocdView.setUint16(4, 0, true);             // Disk number
    eocdView.setUint16(6, 0, true);             // Disk with central dir
    eocdView.setUint16(8, centralDirs.length, true);  // Number of entries this disk
    eocdView.setUint16(10, centralDirs.length, true); // Total entries
    eocdView.setUint32(12, centralDirSize, true);     // Size of central dir
    eocdView.setUint32(16, centralDirOffset, true);   // Offset of central dir
    eocdView.setUint16(20, 0, true);            // Comment length

    const fullBlobParts = [...localHeaders, ...centralDirs, eocd];
    return new Blob(fullBlobParts, { type: 'application/zip' });
  }
};

window.ExportManager = ExportManager;
