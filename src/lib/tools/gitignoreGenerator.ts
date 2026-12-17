// Eduvelto — .gitignore generator (Developer batch, 6 Dec 2026,
// PrintxPDF replication).
//
// Builds a combined .gitignore file from the languages, frameworks,
// editors and operating systems the user ticks — each set under its own
// heading so it can be edited later. Patterns follow the well-known
// community templates (node_modules, build output, logs, editor
// settings, secrets such as .env). Pure data + string logic,
// unit-testable in Node.

export type GitignoreCategory = 'language' | 'framework' | 'editor' | 'os';

export interface GitignoreSet {
  id: string;
  labelEn: string;
  labelBn: string;
  category: GitignoreCategory;
  patterns: string[];
}

export const GITIGNORE_SETS: GitignoreSet[] = [
  {
    id: 'node',
    labelEn: 'Node.js',
    labelBn: 'Node.js',
    category: 'language',
    patterns: [
      '# dependencies',
      '/node_modules',
      '/.pnp',
      '.pnp.*',
      '# testing',
      '/coverage',
      '# production',
      '/build',
      '/dist',
      '# logs',
      'npm-debug.log*',
      'yarn-debug.log*',
      'yarn-error.log*',
      '.pnpm-debug.log*',
      '# environment',
      '.env',
      '.env.local',
      '.env.development.local',
      '.env.test.local',
      '.env.production.local',
      '!.env.example',
    ],
  },
  {
    id: 'python',
    labelEn: 'Python',
    labelBn: 'পাইথন',
    category: 'language',
    patterns: [
      '__pycache__/',
      '*.py[cod]',
      '*$py.class',
      '.Python',
      'build/',
      'dist/',
      '*.egg-info/',
      '.eggs/',
      'venv/',
      '.venv/',
      'env/',
      '.env',
      '!.env.example',
      '.pytest_cache/',
      '.coverage',
      'htmlcov/',
      '.mypy_cache/',
      '.ruff_cache/',
    ],
  },
  {
    id: 'java',
    labelEn: 'Java',
    labelBn: 'জাভা',
    category: 'language',
    patterns: [
      '*.class',
      '*.jar',
      '*.war',
      '*.ear',
      'target/',
      'build/',
      'out/',
      '.gradle/',
      'gradle-app.setting',
      '!gradle-wrapper.jar',
      '.mtj.tmp/',
      'hs_err_pid*',
    ],
  },
  {
    id: 'go',
    labelEn: 'Go',
    labelBn: 'Go',
    category: 'language',
    patterns: ['*.exe', '*.dll', '*.so', '*.dylib', '*.test', '*.out', 'vendor/', 'bin/', 'dist/'],
  },
  {
    id: 'rust',
    labelEn: 'Rust',
    labelBn: 'Rust',
    category: 'language',
    patterns: ['/target', 'Cargo.lock', '**/*.rs.bk', '*.pdb'],
  },
  {
    id: 'ruby',
    labelEn: 'Ruby',
    labelBn: 'Ruby',
    category: 'language',
    patterns: [
      '*.gem',
      '*.rbc',
      '/.config',
      '/coverage/',
      '/InstalledFiles',
      '/pkg/',
      '/spec/reports/',
      '/test/tmp/',
      '/tmp/',
      '/.yardoc/',
      '/doc/',
      'vendor/bundle/',
      'Gemfile.lock',
    ],
  },
  {
    id: 'php',
    labelEn: 'PHP',
    labelBn: 'PHP',
    category: 'language',
    patterns: ['/vendor/', 'composer.lock', '*.log', '.phpunit.result.cache', '.php-cs-fixer.cache'],
  },
  {
    id: 'dotnet',
    labelEn: '.NET',
    labelBn: '.NET',
    category: 'language',
    patterns: [
      'bin/',
      'obj/',
      '*.user',
      '*.suo',
      '*.userosscache',
      '*.sln.docstates',
      '.vs/',
      'TestResults/',
      'packages/',
      '*.nupkg',
    ],
  },
  {
    id: 'android',
    labelEn: 'Android',
    labelBn: 'অ্যান্ড্রয়েড',
    category: 'framework',
    patterns: [
      '*.iml',
      '.gradle/',
      '/local.properties',
      '/.idea/',
      '/build/',
      '/captures/',
      '.externalNativeBuild/',
      '.cxx/',
      'local.properties',
      '*.apk',
      '*.aab',
    ],
  },
  {
    id: 'flutter',
    labelEn: 'Flutter',
    labelBn: 'Flutter',
    category: 'framework',
    patterns: [
      '.dart_tool/',
      '.flutter-plugins',
      '.flutter-plugins-dependencies',
      '.packages',
      '.pub-cache/',
      '.pub/',
      '/build/',
      'ios/Flutter/Generated.xcconfig',
      'ios/Flutter/flutter_export_environment.sh',
      'android/app/debug/',
      'android/app/profile/',
      'android/app/release/',
    ],
  },
  {
    id: 'react',
    labelEn: 'React',
    labelBn: 'React',
    category: 'framework',
    patterns: ['.next/', 'out/', '.nuxt/', 'dist/', 'build/', '.cache/', '.eslintcache'],
  },
  {
    id: 'django',
    labelEn: 'Django',
    labelBn: 'Django',
    category: 'framework',
    patterns: [
      '*.log',
      'local_settings.py',
      'db.sqlite3',
      'db.sqlite3-journal',
      'media/',
      'staticfiles/',
      '__pycache__/',
      '*.pyc',
    ],
  },
  {
    id: 'laravel',
    labelEn: 'Laravel',
    labelBn: 'Laravel',
    category: 'framework',
    patterns: [
      '/.env',
      '/vendor/',
      '/node_modules/',
      '/public/build/',
      '/public/hot/',
      '/storage/*.key',
      '/storage/logs/',
      '/storage/framework/cache/',
      '/storage/framework/sessions/',
      '/storage/framework/views/',
      'Homestead.json',
      'Homestead.yaml',
    ],
  },
  {
    id: 'wordpress',
    labelEn: 'WordPress',
    labelBn: 'WordPress',
    category: 'framework',
    patterns: [
      'wp-config.php',
      'wp-content/uploads/',
      'wp-content/cache/',
      'wp-content/upgrade/',
      'wp-content/backups/',
      '.htaccess',
      'sitemap.xml',
    ],
  },
  {
    id: 'terraform',
    labelEn: 'Terraform',
    labelBn: 'Terraform',
    category: 'framework',
    patterns: [
      '.terraform/',
      '*.tfstate',
      '*.tfstate.*',
      'crash.log',
      'crash.*.log',
      '*.tfvars',
      '!example.tfvars',
      'override.tf',
      'override.tf.json',
      '*_override.tf',
      '*_override.tf.json',
      '.terraformrc',
      'terraform.rc',
    ],
  },
  {
    id: 'vscode',
    labelEn: 'VS Code',
    labelBn: 'VS Code',
    category: 'editor',
    patterns: [
      '.vscode/*',
      '!.vscode/settings.json',
      '!.vscode/tasks.json',
      '!.vscode/launch.json',
      '!.vscode/extensions.json',
      '*.code-workspace',
      '.history/',
    ],
  },
  {
    id: 'intellij',
    labelEn: 'IntelliJ IDEA',
    labelBn: 'IntelliJ IDEA',
    category: 'editor',
    patterns: [
      '.idea/',
      '*.iml',
      '*.iws',
      '*.ipr',
      'out/',
      '.idea/**/workspace.xml',
      '.idea/**/tasks.xml',
      '.idea/**/usage.statistics.xml',
      '.idea/**/dictionaries',
      '.idea/**/shelf',
    ],
  },
  {
    id: 'macos',
    labelEn: 'macOS',
    labelBn: 'macOS',
    category: 'os',
    patterns: [
      '.DS_Store',
      '.AppleDouble',
      '.LSOverride',
      'Icon?',
      '._*',
      '.DocumentRevisions-V100',
      '.fseventsd',
      '.Spotlight-V100',
      '.TemporaryItems',
      '.Trashes',
      '.VolumeIcon.icns',
      '.com.apple.timemachine.donotpresent',
    ],
  },
  {
    id: 'windows',
    labelEn: 'Windows',
    labelBn: 'উইন্ডোজ',
    category: 'os',
    patterns: [
      'Thumbs.db',
      'Thumbs.db:encryptable',
      'ehthumbs.db',
      'ehthumbs_vista.db',
      '$RECYCLE.BIN/',
      '*.cab',
      '*.msi',
      '*.msix',
      '*.msm',
      '*.msp',
      '*.lnk',
      'Desktop.ini',
    ],
  },
  {
    id: 'linux',
    labelEn: 'Linux',
    labelBn: 'লিনাক্স',
    category: 'os',
    patterns: ['*~', '.fuse_hidden*', '.directory', '.Trash-*', '.nfs*'],
  },
];

export function gitignoreSetById(id: string): GitignoreSet | undefined {
  return GITIGNORE_SETS.find((s) => s.id === id);
}

/**
 * Build the combined .gitignore. Sets appear in the canonical order
 * above (not tick order), each under its own `# Label` heading. Exact
 * duplicate pattern lines are kept only at their first occurrence, so
 * shared lines such as .DS_Store do not repeat. Custom patterns go
 * under their own heading at the end. Returns '' when nothing is
 * selected and no custom pattern is given.
 */
export function buildGitignore(selectedIds: string[], customPatterns: string[] = []): string {
  // Dedupe must respect negation order: "*.log", "!keep.log", "*.log"
  // re-ignores keep.log, so a repeat after any negation line is kept.
  const seenAt = new Map<string, number>();
  let negationCount = 0;
  const accept = (pattern: string): boolean => {
    const seenNegations = seenAt.get(pattern);
    if (seenNegations !== undefined && seenNegations === negationCount) return false;
    if (pattern.startsWith('!')) negationCount += 1;
    seenAt.set(pattern, negationCount);
    return true;
  };
  const blocks: string[] = [];
  for (const set of GITIGNORE_SETS) {
    if (!selectedIds.includes(set.id)) continue;
    const lines = [`# ${set.labelEn}`];
    for (const pattern of set.patterns) {
      if (pattern.startsWith('#')) {
        lines.push(pattern);
        continue;
      }
      if (accept(pattern)) lines.push(pattern);
    }
    blocks.push(lines.join('\n'));
  }
  const custom: string[] = [];
  for (const raw of customPatterns) {
    for (const line of raw.split(/\r?\n/)) {
      let pattern = line.trim();
      if (pattern.length === 0) continue;
      // "#notes.txt" is a literal filename, not a comment ("# note"
      // with a space stays a comment); git needs the backslash escape.
      if (/^#[^\s#]/.test(pattern)) pattern = `\\${pattern}`;
      if (accept(pattern)) custom.push(pattern);
    }
  }
  if (custom.length > 0) {
    blocks.push(['# Custom', ...custom].join('\n'));
  }
  return blocks.length > 0 ? `${blocks.join('\n\n')}\n` : '';
}
