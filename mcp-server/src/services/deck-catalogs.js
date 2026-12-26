export const BUILTIN_THEMES = {
  ocean: { name: 'Ocean', bg: 'linear-gradient(135deg,#0b1e3d,#1e3a8a)', fg: '#f8fafc', ac: '#2d5bff', ac2: '#00b3a4' },
  dusk: { name: 'Dusk', bg: 'linear-gradient(135deg,#2b1055,#7597de)', fg: '#f8fafc', ac: '#ff6b6b', ac2: '#a78bfa' },
  moss: { name: 'Moss', bg: 'linear-gradient(135deg,#0b3d2e,#1e6f4f)', fg: '#f0fff4', ac: '#34d399', ac2: '#fde047' },
  paper: { name: 'Paper', bg: '#f8fafc', fg: '#0f172a', ac: '#2563eb', ac2: '#0d9488' },
  ink: { name: 'Ink', bg: '#0f172a', fg: '#f1f5f9', ac: '#60a5fa', ac2: '#34d399' },
  sunset: { name: 'Sunset', bg: 'linear-gradient(135deg,#ff512f,#dd2476)', fg: '#ffffff', ac: '#ffe29f', ac2: '#ffffff' },
  forest: { name: 'Forest', bg: 'linear-gradient(135deg,#0b3d2e,#1e6f4f)', fg: '#f0fff4', ac: '#9be564', ac2: '#ffd166' },
  lavender: { name: 'Lavender', bg: '#f3ecff', fg: '#2a1f4d', ac: '#7c4dff', ac2: '#ff7eb6' },
  midnight: { name: 'Midnight', bg: 'linear-gradient(135deg,#0a0e27,#1a1f4d)', fg: '#eef0ff', ac: '#6c8cff', ac2: '#b388ff' },
  rose: { name: 'Rose', bg: 'linear-gradient(135deg,#ffe4ec,#ffc2d4)', fg: '#4a1230', ac: '#d6336c', ac2: '#7048e8' },
  mint: { name: 'Mint', bg: '#e6fbf3', fg: '#0f3d33', ac: '#12b886', ac2: '#228be6' },
  sand: { name: 'Sand', bg: '#f7f1e3', fg: '#3a2e1f', ac: '#c0702a', ac2: '#6b8e23' },
  crimson: { name: 'Crimson', bg: 'linear-gradient(135deg,#3a0a12,#8b1c2c)', fg: '#fff5f5', ac: '#ffa8a8', ac2: '#ffd43b' },
  slate: { name: 'Slate', bg: 'linear-gradient(135deg,#1e293b,#334155)', fg: '#f1f5f9', ac: '#38bdf8', ac2: '#a78bfa' },
  neon: { name: 'Neon', bg: '#0b0b12', fg: '#f5f5ff', ac: '#00f5d4', ac2: '#f15bb5' },
  coffee: { name: 'Coffee', bg: 'linear-gradient(135deg,#3b2a20,#6f4e37)', fg: '#fdf6ee', ac: '#e6b17e', ac2: '#f4d9b5' },
  arctic: { name: 'Arctic', bg: 'linear-gradient(135deg,#e8f4fd,#cfe8fb)', fg: '#0b2a44', ac: '#0077b6', ac2: '#00b4d8' },
  gold: { name: 'Gold', bg: 'linear-gradient(135deg,#1a1a1a,#2b2b2b)', fg: '#f8f0d8', ac: '#d4af37', ac2: '#f5d76e' },
  candy: { name: 'Candy', bg: 'linear-gradient(135deg,#ffd6ff,#c8b6ff)', fg: '#2b1b4a', ac: '#ff4d9d', ac2: '#6a5acd' },
  emerald: { name: 'Emerald', bg: 'linear-gradient(135deg,#053b2c,#0a7a5a)', fg: '#ecfff7', ac: '#5eead4', ac2: '#fde047' },
  royal: { name: 'Royal', bg: 'linear-gradient(135deg,#1b1464,#3b2fa1)', fg: '#f3f0ff', ac: '#ffd166', ac2: '#ff8fab' },
  peach: { name: 'Peach', bg: 'linear-gradient(135deg,#fff1e6,#ffd9c0)', fg: '#4a2412', ac: '#ff6b35', ac2: '#e63946' },
  graphite: { name: 'Graphite', bg: '#17181c', fg: '#e9e9ee', ac: '#8ab4f8', ac2: '#f28b82' },
  lime: { name: 'Lime', bg: '#f6ffe0', fg: '#1c2b00', ac: '#65a30d', ac2: '#0ea5e9' },
  ruby: { name: 'Ruby', bg: 'linear-gradient(135deg,#1c0510,#5c0f2e)', fg: '#fff0f6', ac: '#ff6b9a', ac2: '#ffd6e7' },
  sky: { name: 'Sky', bg: 'linear-gradient(135deg,#4facfe,#00c6fb)', fg: '#ffffff', ac: '#ffe66d', ac2: '#ffffff' },
  aurora: { name: 'Aurora', bg: 'linear-gradient(135deg,#0f2027,#2c5364)', fg: '#eafffb', ac: '#5eead4', ac2: '#a78bfa' },
  cream: { name: 'Cream', bg: '#fffaf0', fg: '#2b2b2b', ac: '#e07a5f', ac2: '#3d405b' }
};

export const SLIDE_LAYOUTS = {
  title: { name: 'Title Slide', placeholders: { t: [80, 150, 800, 96], b: [140, 270, 680, 64] } },
  title_content: { name: 'Title and Content', placeholders: { t: [60, 36, 840, 64], b: [60, 120, 840, 360] } },
  two_column: { name: 'Two Columns', placeholders: { t: [60, 36, 840, 64], b: [60, 120, 400, 360], b2: [500, 120, 400, 360] } },
  three_column: { name: 'Three Columns', placeholders: { t: [60, 36, 840, 64], b: [60, 120, 260, 360], b2: [350, 120, 260, 360] } },
  comparison: { name: 'Comparison', placeholders: { t: [60, 36, 840, 64], b: [60, 120, 400, 350], b2: [500, 120, 400, 350] } },
  section_header: { name: 'Section Header', placeholders: { t: [80, 190, 800, 84], b: [80, 290, 800, 60] } },
  chart_focus: { name: 'Chart Focus', placeholders: { t: [60, 32, 840, 56], b: [80, 110, 800, 380] } },
  blank: { name: 'Blank', placeholders: {} }
};

export const ANIMATION_EFFECTS = {
  // Entrance
  fd: { category: 'entrance', label: 'Fade In' },
  fl: { category: 'entrance', label: 'Fly In' },
  zm: { category: 'entrance', label: 'Zoom In' },
  bn: { category: 'entrance', label: 'Bounce In' },
  wp: { category: 'entrance', label: 'Wipe In' },
  sp: { category: 'entrance', label: 'Split In' },
  rl: { category: 'entrance', label: 'Random Bars' },
  // Emphasis
  epl: { category: 'emphasis', label: 'Pulse' },
  espn: { category: 'emphasis', label: 'Spin' },
  egs: { category: 'emphasis', label: 'Grow / Shrink' },
  ettr: { category: 'emphasis', label: 'Teeter' },
  etr: { category: 'emphasis', label: 'Transparency' },
  ecl: { category: 'emphasis', label: 'Color Change' },
  eul: { category: 'emphasis', label: 'Underline' },
  // Exit
  xds: { category: 'exit', label: 'Disappear' },
  xfd: { category: 'exit', label: 'Fade Out' },
  xfl: { category: 'exit', label: 'Fly Out' },
  xft: { category: 'exit', label: 'Float Out' },
  xzm: { category: 'exit', label: 'Zoom Out' },
  xsh: { category: 'exit', label: 'Shrink Out' }
};

export const TRANSITION_EFFECTS = {
  none: 'None',
  fd: 'Fade',
  sl: 'Slide In',
  zm: 'Zoom In',
  wp: 'Wipe',
  cr: 'Circle Reveal',
  dr: 'Drop In',
  tpush: 'Push',
  tsplit: 'Split',
  trev: 'Reveal',
  tbars: 'Random Bars',
  tshape: 'Shape',
  tuncov: 'Uncover',
  tcov: 'Cover',
  tflash: 'Flash',
  mo: 'Morph'
};
