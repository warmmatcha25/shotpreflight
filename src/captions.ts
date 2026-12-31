export type Captions = { locale: string; slides: string[] };

export function parseCaptions(csv: string, count: number): Captions[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let mode: 'plain' | 'quoted' | 'closed' = 'plain';
  csv = csv.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    if (mode === 'quoted') {
      if (char === '"' && csv[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') mode = 'closed';
      else field += char;
      continue;
    }
    if (char === ',' || char === '\n') {
      row.push(field);
      field = '';
      mode = 'plain';
      if (char === '\n') { rows.push(row); row = []; }
    } else if (mode === 'closed') {
      if (char !== ' ' && char !== '\t') throw new Error('Expected a comma after a closing quote.');
    } else if (char === '"') {
      if (field.trim()) throw new Error('Put quotes around the whole caption.');
      field = '';
      mode = 'quoted';
    } else field += char;
  }
  if (mode === 'quoted') throw new Error('A quoted caption is missing its closing quote.');
  rows.push([...row, field]);
  const content = rows.filter(fields => fields.some(value => value.trim()));
  if (content[0]?.[0].trim().toLowerCase() !== 'locale') throw new Error('Start with a locale,slide1,slide2,... header.');
  const header = content.shift()!;
  if (header.length !== count + 1 || header.slice(1).some((name, i) => name.trim().toLowerCase() !== 'slide' + (i + 1))) {
    throw new Error('Provide one slide column for each of the ' + count + ' screenshots.');
  }
  if (!content.length) throw new Error('Add at least one locale row.');
  const seen = new Set<string>();
  return content.map(([raw, ...slides]) => {
    const locale = raw.trim();
    if (!/^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/.test(locale)) throw new Error('Use locale tags such as en-US or ja.');
    if (seen.has(locale.toLowerCase())) throw new Error('Duplicate locale ' + locale);
    seen.add(locale.toLowerCase());
    if (slides.length !== count) throw new Error(locale + ' needs exactly ' + count + ' caption cells.');
    return { locale, slides: slides.map(value => value.trim()) };
  });
}

export function exportPath(device: string, filename: string, index: number, locale?: string): string {
  if (locale) return locale + '/' + device + '/' + String(index + 1).padStart(2, '0') + '.png';
  // NFC plus \p{M}: macOS file names can be decomposed, which would otherwise lose dakuten and accents.
  const stem = filename.normalize('NFC').replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{M}\p{N} _-]+/gu, '-').replace(/^[ -]+|[ -]+$/g, '').slice(0, 90) || 'screenshot';
  return device + '/' + stem + '.png';
}

export function uniquePath(path: string, used: Set<string>): string {
  let candidate = path;
  for (let n = 2; used.has(candidate.toLowerCase()); n++) candidate = path.replace(/\.png$/, '-' + n + '.png');
  used.add(candidate.toLowerCase());
  return candidate;
}
