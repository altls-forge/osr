// Shared by the public journal and the Desk. Keep this file dependency-free.
// Only emit markup we construct here. Source HTML and unsafe links remain text.
(function (root) {
  'use strict';
  const escape = s => String(s).replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);

  function safeHref(value) {
    if (/^#[\w%-]+$/.test(value)) return value;
    if (!/^https?:\/\//i.test(value)) return '';
    try {
      const u = new URL(value);
      return !u.username && !u.password ? u.href : '';
    } catch { return ''; }
  }

  // A bounded subset of Markdown. Existing newlines are intentional in field notes.
  function inline(text, depth = 0) {
    if (depth > 2) return escape(text);
    const token = /\\([\\*_~`[\]])|`([^`\n]+)`|\[([^\]\n]{1,300})\]\(([^()\s]{1,2048})\)|\*\*([^*\n]+)\*\*|__([^_\n]+)__|~~([^~\n]+)~~|\*([^*\n]+)\*|\b_([^_\n]+)_\b/g;
    let out = '', last = 0;
    for (const m of text.matchAll(token)) {
      out += escape(text.slice(last, m.index));
      if (m[1]) out += escape(m[1]);
      else if (m[2]) out += '<code>' + escape(m[2]) + '</code>';
      else if (m[3]) {
        const href = safeHref(m[4]);
        out += href ? '<a href="' + escape(href) + '"' + (href.startsWith('#') ? '' : ' target="_blank"') + ' rel="noopener noreferrer">' + escape(m[3]) + '</a>' : escape(m[0]);
      } else {
        const tag = m[5] || m[6] ? 'strong' : m[7] ? 'del' : 'em';
        out += '<' + tag + '>' + inline(m[5] || m[6] || m[7] || m[8] || m[9], depth + 1) + '</' + tag + '>';
      }
      last = m.index + m[0].length;
    }
    return out + escape(text.slice(last));
  }

  const heading = /^(#{1,6})\s+(.+)$/;
  const watch = /^day\s+\d+\s*[·,—–-]?\s*watch\s+\d+\b/i;
  function markdown(body) {
    let result = '', block = '', lines = [], code = false;
    function flush() {
      if (block === 'pre') result += '<pre><code>' + escape(lines.join('\n')) + '</code></pre>';
      else if (block) {
        const list = block === 'ul' || block === 'ol';
        const content = lines.map(s => list ? '<li>' + inline(s) + '</li>' : inline(s));
        result += '<' + block + '>' + content.join(list ? '' : '<br>') + '</' + block + '>';
      }
      block = '';
      lines = [];
    }
    for (const raw of String(body).replace(/\r\n?/g, '\n').split('\n')) {
      const line = raw.trim();
      if (/^```[\w-]*$/.test(line)) {
        flush();
        code = !code;
        if (code) block = 'pre';
        continue;
      }
      if (code) { lines.push(raw); continue; }
      if (!line) { flush(); continue; }
      const h = line.match(heading);
      if (h || watch.test(line)) {
        flush();
        const title = h ? h[2] : line;
        const tag = h && h[1].length > 2 ? 'h5' : 'h4';
        result += '<' + tag + (watch.test(title) ? ' class="watch"' : '') + '>' + inline(title) + '</' + tag + '>';
        continue;
      }
      if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(line)) { flush(); result += '<hr>'; continue; }
      const m = line.match(/^([-*+]|\d+[.)]|>)\s+(.*)$/);
      const kind = !m ? 'p' : m[1] === '>' ? 'blockquote' : /^\d/.test(m[1]) ? 'ol' : 'ul';
      if (block !== kind) { flush(); block = kind; }
      lines.push(m ? m[2] : line);
    }
    flush();
    return result;
  }

  // Recognize the Desk's grouped entries without migrating or rewriting any saves.
  const plain = s => s.trim().replace(/^(?:#{1,6}\s+)/, '').replace(/^(\*{1,2}|_{1,2})(.+)\1$/, '$2').trim();
  const statusLine = /^(?:Known|Rumou?r|Lead|Commission|Job|Quest|Open|Resolved|Unknown|Reported|Location|Person)\s*·\s*\S.{0,75}$/i;
  function records(entries) {
    const used = new Set(entries.map(e => e.id));
    const output = [];
    for (const e of entries) {
      const lines = e.body.replace(/\r\n?/g, '\n').trim().split('\n');
      const add = (id, title, status, body) => output.push({
        id, kind:e.kind, title, status, body, sourceId:e.id, sourceTitle:e.title
      });
      // A recap may already contain the session title as its first line.
      if (lines.length > 1 && plain(lines[0]) === e.title.trim() && !statusLine.test(plain(lines[1]))) {
        lines.shift();
        while (lines.length && !lines[0].trim()) lines.shift();
      }
      if (e.kind === 'recap' || !lines.length) {
        add(e.id, e.title, e.status, lines.join('\n') || e.body);
        continue;
      }
      // Only split a reference entry if the first subject starts the body.
      // This preserves introductions and ordinary Markdown subheadings.
      const boundaries = [];
      let inCode = false;
      for (let i = 0; i < lines.length; i++) {
        const label = lines[i].trim();
        if (/^```[\w-]*$/.test(label)) inCode = !inCode;
        if (inCode || !label || label.length > 210) continue;
        const next = plain(lines[i+1] || '');
        const status = statusLine.test(next) ? next : '';
        if (status || /^#{1,2}\s+\S/.test(label)) {
          boundaries.push({i, title:plain(label), status, start:i + (status ? 2 : 1)});
          if (status) i++;
        }
      }
      if (!boundaries.length || boundaries[0].i !== 0 ||
          (boundaries.length === 1 && !boundaries[0].status && !/^session\s+\d+/i.test(e.title))) {
        add(e.id, e.title, e.status, lines.join('\n'));
        continue;
      }
      for (let i = 0; i < boundaries.length; i++) {
        const part = boundaries[i];
        let id = e.id;
        if (i) {
          const slug = part.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'') || 'item';
          const base = e.id + '--' + slug;
          id = base;
          for (let j = 2; used.has(id); j++) id = base + '-' + j;
          used.add(id);
        }
        add(id, part.title, part.status || e.status, lines.slice(part.start, boundaries[i+1]?.i).join('\n').trim());
      }
    }
    return output;
  }

  const format = Object.freeze({records, markdown});
  if (typeof module !== 'undefined' && module.exports) module.exports = format;
  else root.JournalFormat = format;
})(globalThis);
