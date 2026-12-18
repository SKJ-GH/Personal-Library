(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.PersonalLibraryCore = api;
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function parseCSV(text) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      const next = text[i + 1];

      if (inQuotes) {
        if (c === '"' && next === '"') {
          field += '"';
          i++;
        } else if (c === '"') {
          inQuotes = false;
        } else {
          field += c;
        }
      } else if (c === '"') {
        inQuotes = true;
      } else if (c === ',') {
        row.push(field.trim());
        field = '';
      } else if (c === '\n' || (c === '\r' && next === '\n')) {
        if (c === '\r') i++;
        row.push(field.trim());
        if (row.some(cell => cell !== '')) rows.push(row);
        row = [];
        field = '';
      } else if (c === '\r') {
        row.push(field.trim());
        if (row.some(cell => cell !== '')) rows.push(row);
        row = [];
        field = '';
      } else {
        field += c;
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field.trim());
      if (row.some(cell => cell !== '')) rows.push(row);
    }
    return rows;
  }

  function parseBoolRead(val) {
    const s = (val || '').trim().toLowerCase();
    return s === 'yes' || s === 'true' || s === '1' || s === 'read';
  }

  function csvToBooks(csvText) {
    const rows = parseCSV(csvText);
    if (rows.length < 2) return [];

    const headers = rows[0].map(h => h.toLowerCase());
    const shelfIdx = headers.findIndex(h => h.includes('shelf') || h.includes('category'));
    const titleIdx = headers.findIndex(h => h.includes('book') || h.includes('title'));
    const authorIdx = headers.findIndex(h => h.includes('author'));
    const top100Idx = headers.findIndex(h => h === 'top 100' || h.includes('top 100 list'));
    const rankIdx = headers.findIndex(h => h.includes('rank'));
    const revIdx = headers.findIndex(h => h.includes('revision') || h === 'rev');
    const readIdx = headers.findIndex(h => h === 'read' || h.includes('read'));

    if (shelfIdx === -1 || titleIdx === -1) return [];

    return rows.slice(1).flatMap(r => {
      const title = r[titleIdx] || '';
      if (!title) return [];

      const rankRaw = rankIdx !== -1 ? (r[rankIdx] || '').replace(/[^0-9]/g, '') : '';
      const rank = rankRaw ? parseInt(rankRaw, 10) : null;
      const top100Raw = top100Idx !== -1 ? (r[top100Idx] || '').toLowerCase() : '';
      const revRaw = revIdx !== -1 ? (r[revIdx] || '').replace(/[^0-9]/g, '') : '';

      return [{
        shelf: r[shelfIdx] || 'Uncategorized',
        title,
        author: authorIdx !== -1 ? (r[authorIdx] || '') : '',
        top100: Boolean(rank) || top100Raw === 'yes' || top100Raw === 'true',
        rank,
        revision: revRaw ? parseInt(revRaw, 10) : 1,
        read: readIdx !== -1 ? parseBoolRead(r[readIdx]) : false
      }];
    });
  }

  function csvToNovels(csvText) {
    const rows = parseCSV(csvText);
    if (rows.length < 2) return [];

    const headers = rows[0].map(h => h.toLowerCase());
    const seriesIdx = headers.findIndex(h => h.includes('series'));
    const numIdx = headers.findIndex(h => h.includes('#') || h.includes('num') || h.includes('order'));
    const titleIdx = headers.findIndex(h => h.includes('book name') || h.includes('title') || (h.includes('book') && !h.includes('#')));
    const authorIdx = headers.findIndex(h => h.includes('author'));
    const revIdx = headers.findIndex(h => h.includes('revision') || h === 'rev');
    const readIdx = headers.findIndex(h => h === 'read' || h.includes('read'));

    if (seriesIdx === -1 || titleIdx === -1) return [];

    return rows.slice(1).flatMap(r => {
      const title = r[titleIdx] || '';
      if (!title) return [];

      const numRaw = numIdx !== -1 ? (r[numIdx] || '').trim() : '';
      const numParsed = parseFloat(numRaw.replace(/[^0-9.]/g, ''));
      const revRaw = revIdx !== -1 ? (r[revIdx] || '').replace(/[^0-9]/g, '') : '';

      return [{
        series: r[seriesIdx] || 'Standalone',
        bookNum: !isNaN(numParsed) ? numParsed : null,
        title,
        author: authorIdx !== -1 ? (r[authorIdx] || '') : '',
        revision: revRaw ? parseInt(revRaw, 10) : 1,
        read: readIdx !== -1 ? parseBoolRead(r[readIdx]) : false
      }];
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getLatestRevision(list) {
    if (!list || list.length === 0) return 1;
    return Math.max(...list.map(item => item.revision || 1));
  }

  function buildSeriesAuthorSubtitle(items) {
    const seen = new Set();
    const authors = [];
    for (const n of items) {
      const a = (n.author || '').trim();
      if (a && !seen.has(a)) {
        seen.add(a);
        authors.push(a);
      }
    }
    return authors.join(', ');
  }

  return {
    parseCSV,
    parseBoolRead,
    csvToBooks,
    csvToNovels,
    escapeHtml,
    getLatestRevision,
    buildSeriesAuthorSubtitle
  };
}));
