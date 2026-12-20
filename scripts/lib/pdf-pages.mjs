// Counts the pages of a PDF made by Chrome: one "/Type /Page" dictionary per
// page, and the page tree root ("/Type /Pages") carries the total in /Count.
export function countPdfPages(buffer) {
  const text = buffer.toString('latin1');
  const pages = (text.match(/\/Type\s*\/Page(?![a-zA-Z])/g) || []).length;
  const counts = [...text.matchAll(/\/Type\s*\/Pages\b[^>]*?\/Count\s+(\d+)/g)].map((m) => Number(m[1]));
  return { pages, count: counts.length ? Math.max(...counts) : null };
}

export const PDF_PATH = 'public/Joffrey-Getalada-Agency-Partner.pdf';
