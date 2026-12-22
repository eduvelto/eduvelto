// Eduvelto — Mock Data Generator logic (Data batch, 6 Dec 2026,
// PrintxPDF replication). Pure logic: realistic fake rows for
// testing and demos — names, emails, phones, cities with matching
// countries, companies, job titles, dates, prices, true/false
// values and UUIDs — as CSV or JSON. Up to 10,000 rows. A seed fixes
// the random sequence, so the same seed, row count and columns give
// exactly the same rows. Emails use the reserved example.com
// domains and phones use the 555-01xx range set aside for fiction,
// so nothing reaches a real person.

import { serializeCsv } from './csvData';

export const MOCK_DATA_COLUMNS = [
  'id',
  'name',
  'email',
  'phone',
  'city',
  'country',
  'company',
  'jobTitle',
  'date',
  'price',
  'active',
  'uuid',
] as const;

export type MockDataColumn = (typeof MOCK_DATA_COLUMNS)[number];

// Raised 10,000 -> 100,000 (22 Dec 2026); generation is local, the
// cap only bounds the in-memory CSV/JSON string the tab must hold.
export const MOCK_DATA_MAX_ROWS = 100000;

export interface MockDataOptions {
  rows?: number;
  columns?: MockDataColumn[];
  seed?: number;
  repeatable?: boolean;
}

const FIRST_NAMES = [
  'Ana', 'Ben', 'Clara', 'David', 'Elena', 'Farhan', 'Grace', 'Hassan', 'Ivy', 'Jonas',
  'Kara', 'Liam', 'Maya', 'Noah', 'Olivia', 'Priya', 'Quinn', 'Ravi', 'Sara', 'Tomas',
  'Uma', 'Victor', 'Wendy', 'Yusuf', 'Zara', 'Arif', 'Bella', 'Carlos', 'Dina', 'Emil',
  'Fatima', 'George', 'Hana', 'Ivan', 'Julia', 'Karim', 'Lena', 'Marco', 'Nadia', 'Omar',
];

const LAST_NAMES = [
  'Smith', 'Khan', 'Garcia', 'Patel', 'Nguyen', 'Ali', 'Brown', 'Hossain', 'Lee', 'Rahman',
  'Silva', 'Ahmed', 'Costa', 'Das', 'Fischer', 'Gomes', 'Haque', 'Iqbal', 'Jones', 'Kim',
  'Lopez', 'Miah', 'Novak', 'Okafor', 'Perez', 'Rossi', 'Santos', 'Tan', 'Uddin', 'Vargas',
  'Wilson', 'Yilmaz', 'Zhang', 'Begum', 'Chowdhury', 'Dubey', 'Fernandez', 'Gupta', 'Hasan', 'Islam',
];

const CITY_COUNTRY: Array<[string, string]> = [
  ['Dhaka', 'Bangladesh'], ['Chittagong', 'Bangladesh'], ['Sylhet', 'Bangladesh'],
  ['London', 'United Kingdom'], ['Manchester', 'United Kingdom'],
  ['New York', 'United States'], ['Los Angeles', 'United States'], ['Chicago', 'United States'],
  ['Toronto', 'Canada'], ['Vancouver', 'Canada'],
  ['Berlin', 'Germany'], ['Munich', 'Germany'],
  ['Paris', 'France'], ['Lyon', 'France'],
  ['Tokyo', 'Japan'], ['Osaka', 'Japan'],
  ['Sydney', 'Australia'], ['Melbourne', 'Australia'],
  ['Mumbai', 'India'], ['Delhi', 'India'], ['Kolkata', 'India'],
  ['Dubai', 'United Arab Emirates'], ['Abu Dhabi', 'United Arab Emirates'],
  ['Singapore', 'Singapore'], ['Kuala Lumpur', 'Malaysia'],
  ['Istanbul', 'Türkiye'], ['Cairo', 'Egypt'],
  ['São Paulo', 'Brazil'], ['Mexico City', 'Mexico'], ['Lagos', 'Nigeria'],
];

const COMPANIES = [
  'Acme Ltd', 'BluePeak', 'CloudNine', 'DeltaWorks', 'EverGreen Co', 'FreshMart',
  'GoldenLeaf', 'HarborSoft', 'IronBridge', 'Juniper Labs', 'Kite Systems', 'Lumen Tech',
  'Maple & Co', 'NorthStar', 'OceanView', 'PrimeDesk', 'QuickRoute', 'RiverStone',
  'SilverLine', 'TechBridge', 'UrbanNest', 'Vertex Group', 'Willow & Pine', 'Zenith Corp',
];

const JOB_TITLES = [
  'Software Engineer', 'Product Manager', 'Data Analyst', 'Graphic Designer',
  'Marketing Lead', 'Sales Executive', 'Accountant', 'HR Officer', 'Teacher',
  'Nurse', 'Project Coordinator', 'Customer Support', 'Operations Manager',
  'Content Writer', 'Business Analyst', 'QA Engineer', 'DevOps Engineer',
  'Finance Officer', 'Store Manager', 'Research Assistant',
];

const EMAIL_DOMAINS = ['example.com', 'example.org', 'example.net'];

/** mulberry32 — small deterministic PRNG so a seed repeats exactly. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rand: () => number, list: readonly T[]): T {
  return list[Math.floor(rand() * list.length)];
}

function uuidFrom(rand: () => number): string {
  const hex = '0123456789abcdef';
  const take = (n: number): string => Array.from({ length: n }, () => hex[Math.floor(rand() * 16)]).join('');
  return `${take(8)}-${take(4)}-4${take(3)}-${pick(rand, ['8', '9', 'a', 'b'])}${take(3)}-${take(12)}`;
}

const DATE_START = Date.UTC(2020, 0, 1);
const DATE_END = Date.UTC(2025, 11, 31);

export interface MockDataResult {
  rows: Array<Record<string, string | number | boolean>>;
  csv: string;
  json: string;
}

export function generateMockData(opts: MockDataOptions = {}): MockDataResult {
  const rowCount = Number.isFinite(opts.rows)
    ? Math.max(1, Math.min(Math.floor(opts.rows as number), MOCK_DATA_MAX_ROWS))
    : 10;
  const requested = (opts.columns ?? []).filter((c) =>
    (MOCK_DATA_COLUMNS as readonly string[]).includes(c),
  );
  const columns: MockDataColumn[] = [
    ...new Set(
      requested.length > 0
        ? requested
        : ['name', 'email', 'phone', 'city', 'country', 'company', 'date', 'price'],
    ),
  ] as MockDataColumn[];
  const seed = opts.repeatable ? (opts.seed ?? 42) : Math.floor(Math.random() * 2147483647);
  const rand = seededRandom(seed);
  const rows: Array<Record<string, string | number | boolean>> = [];
  for (let i = 0; i < rowCount; i += 1) {
    const first = pick(rand, FIRST_NAMES);
    const last = pick(rand, LAST_NAMES);
    const [city, country] = pick(rand, CITY_COUNTRY);
    const emailName = `${first.toLowerCase()}.${last.toLowerCase()}`.replace(/[^a-z.]/g, '');
    const record: Record<string, string | number | boolean> = {};
    for (const col of columns) {
      switch (col) {
        case 'id':
          record.id = i + 1;
          break;
        case 'name':
          record.name = `${first} ${last}`;
          break;
        case 'email':
          record.email = `${emailName}@${pick(rand, EMAIL_DOMAINS)}`;
          break;
        case 'phone':
          record.phone = `555-01${String(Math.floor(rand() * 100)).padStart(2, '0')}`;
          break;
        case 'city':
          record.city = city;
          break;
        case 'country':
          record.country = country;
          break;
        case 'company':
          record.company = pick(rand, COMPANIES);
          break;
        case 'jobTitle':
          record.jobTitle = pick(rand, JOB_TITLES);
          break;
        case 'date': {
          const d = new Date(DATE_START + rand() * (DATE_END - DATE_START));
          record.date = d.toISOString().slice(0, 10);
          break;
        }
        case 'price':
          record.price = Math.round((0.99 + rand() * 999) * 100) / 100;
          break;
        case 'active':
          record.active = rand() < 0.5;
          break;
        case 'uuid':
          record.uuid = uuidFrom(rand);
          break;
        default:
          break;
      }
    }
    rows.push(record);
  }
  const csvRows = rows.map((r) => columns.map((c) => String(r[c] ?? '')));
  return {
    rows,
    csv: serializeCsv([...columns], csvRows, ','),
    json: `${JSON.stringify(rows, null, 2)}\n`,
  };
}
