const EXT_MAP: Record<string, string> = {
  js: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  json: 'json',
  md: 'markdown',
  html: 'html',
  htm: 'html',
  css: 'css',
  scss: 'scss',
  less: 'less',
  py: 'python',
  rb: 'ruby',
  go: 'go',
  rs: 'rust',
  java: 'java',
  c: 'c',
  cpp: 'cpp',
  h: 'cpp',
  cs: 'csharp',
  php: 'php',
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  yml: 'yaml',
  yaml: 'yaml',
  xml: 'xml',
  svg: 'xml',
  sql: 'sql',
  vue: 'html',
  svelte: 'html',
  txt: 'plaintext',
  env: 'plaintext',
  toml: 'ini',
  ini: 'ini',
  dockerfile: 'dockerfile',
  graphql: 'graphql',
  gql: 'graphql'
};

export function languageFromName(name: string): string {
  const lower = name.toLowerCase();
  if (lower === 'dockerfile') return 'dockerfile';
  if (lower === '.gitignore' || lower === '.env') return 'plaintext';
  const ext = lower.includes('.') ? lower.split('.').pop() || '' : '';
  return EXT_MAP[ext] || 'plaintext';
}

export function languageLabel(lang: string): string {
  const labels: Record<string, string> = {
    javascript: 'JavaScript',
    typescript: 'TypeScript',
    json: 'JSON',
    markdown: 'Markdown',
    html: 'HTML',
    css: 'CSS',
    scss: 'SCSS',
    less: 'Less',
    python: 'Python',
    ruby: 'Ruby',
    go: 'Go',
    rust: 'Rust',
    java: 'Java',
    c: 'C',
    cpp: 'C++',
    csharp: 'C#',
    php: 'PHP',
    shell: 'Shell Script',
    yaml: 'YAML',
    xml: 'XML',
    sql: 'SQL',
    plaintext: 'Plain Text',
    ini: 'Ini',
    dockerfile: 'Dockerfile',
    graphql: 'GraphQL'
  };
  return labels[lang] || lang;
}
