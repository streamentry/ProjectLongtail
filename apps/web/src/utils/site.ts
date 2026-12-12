export const siteName = 'Project Longtail';
export const siteDescription = 'An independent, open lab building verifiable research, offline tools, and software security methods for overlooked problems.';
export const repository = 'https://github.com/streamentry/ProjectLongtail';
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export function path(value = '/') { return `${base}/${value.replace(/^\//, '')}`; }
export function absolute(value = '/') { return new URL(path(value), import.meta.env.SITE).href; }
export function resolveLink(value: string) { return /^https?:\/\//.test(value) ? value : path(value); }
export function dateISO(value: Date) { return value.toISOString().slice(0, 10); }
export function dateLabel(value: Date) { return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(value); }
export const tracks = {
  dossiers: { name: 'Offlabel', number: '01', label: 'Rare-disease research', color: 'sage', description: 'Make the evidence easier to inspect. Trace sources, test methods, and identify what a researcher should verify next.' },
  tools: { name: 'PocketField', number: '02', label: 'Tools beyond the cloud', color: 'sand', description: 'Practical software for the places and moments a connection cannot be taken for granted.' },
  advisories: { name: 'Upstream', number: '03', label: 'Open-source resilience', color: 'blue', description: 'Reproducible security checks, clear limitations, and small fixes that maintainers can actually evaluate.' },
} as const;
export const statusLabels = {
  'working-prototype': 'Working prototype',
  'methodology': 'Methodology',
  'research-draft': 'Research draft',
  'reproduced': 'Reproduced locally',
  'externally-reviewed': 'Externally reviewed',
};
