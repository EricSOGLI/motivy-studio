const desktop = window.motivyDesktop;
const API = desktop?.apiBase || 'http://127.0.0.1:8765';

const state = {
  styleMode: 'remotion',
  files: [],
  fileInfos: [],
  photoPaths: [],
  voiceoverPath: null,
  musicPath: null,
  projects: [],
  history: [],
  radar: [],
  selectedSlug: null,
  selectedDetail: null,
  activeJobId: null,
  assets: null,
  diag: null,
  lastVisualPath: null,
  lastCarousel: null,
  carouselSlides: [],
  searchQuery: '',
  homeFilter: 'all',
  chartRange: 7,
  motionJobId: null,
  storyboardMoments: [],
  mediaCache: null,
  sfxCat: 'all',
  audioPlayer: null,
};

const $ = (id) => document.getElementById(id);

// Mode clair Alabaster & Zinc uniquement
document.documentElement.classList.remove('dark');
localStorage.setItem('motivy-theme', 'light');
desktop?.setTheme?.('light');

$('sidebar-collapse-btn')?.addEventListener('click', () => {
  $('sidebar')?.classList.toggle('collapsed');
});

$('top-phone-btn')?.addEventListener('click', () => {
  switchTab('video');
  $('v-iphone')?.click();
});

let TOKEN = '';
async function ensureToken() {
  if (!TOKEN && desktop?.apiToken) TOKEN = (await desktop.apiToken()) || '';
  return TOKEN;
}

function fileUrl(path) {
  return `${API}/api/desktop/file?path=${encodeURIComponent(path)}&token=${encodeURIComponent(TOKEN)}`;
}

async function api(path, options = {}) {
  await ensureToken();
  const envoi = () => fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json', 'X-Motivy-Token': TOKEN, ...(options.headers || {}) },
    ...options,
  });
  let res = await envoi();
  if (res.status === 403) {  // jeton périmé (serveur redémarré) : on relit le fichier et on réessaie
    TOKEN = '';
    await ensureToken();
    res = await envoi();
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || `Erreur HTTP ${res.status}`);
  return data;
}

function switchTab(tabId) {
  document.querySelectorAll('.nav-item').forEach((b) => {
    const active = b.dataset.tab === tabId;
    b.classList.toggle('active', active);
    if (active && $('page-title')) {
      $('page-title').textContent = b.dataset.title || b.textContent.trim();
    }
  });
  document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === `panel-${tabId}`));
}

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.querySelectorAll('[data-goto]').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.goto));
});

$('top-radar-btn').addEventListener('click', () => {
  switchTab('radar');
  if (!state.radar.length) loadRadar();
});

document.querySelectorAll('#vd-subtabs .subtab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#vd-subtabs .subtab').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('#v-detail .subpanel').forEach((p) => p.classList.toggle('active', p.id === `sub-${btn.dataset.sub}`));
    if (btn.dataset.sub === 'storyboard' && state.selectedSlug) {
      loadNativeStoryboard(state.selectedSlug);
    }
  });
});

$('global-search').addEventListener('input', (e) => {
  state.searchQuery = e.target.value.trim().toLowerCase();
  renderProjectsList();
  renderHome();
  renderRadarList();
});

// ─── ACCUEIL / DASHBOARD ────────────────────────────────────────────────────
function renderHome() {
  const q = state.searchQuery;
  const projects = state.projects.filter((p) => !q || p.name.toLowerCase().includes(q) || p.slug.includes(q));
  const visuals = state.history.filter((h) => h.type === 'visual' && (!q || (h.title || '').toLowerCase().includes(q)));
  const carousels = state.history.filter((h) => h.type === 'carousel' && (!q || (h.id || '').toLowerCase().includes(q)));

  $('kpi-videos').textContent = state.projects.filter((p) => p.final_mp4).length;
  $('kpi-projects').textContent = state.projects.length;
  $('kpi-visuals').textContent = state.history.filter((h) => h.type === 'visual').length;
  $('kpi-carousels').textContent = state.history.filter((h) => h.type === 'carousel').length;
  if ($('nav-projects-count')) $('nav-projects-count').textContent = state.projects.length;

  renderHomeChart(state.chartRange);
  renderHomeProjectsTable(projects);

  const bento = $('home-bento');
  bento.innerHTML = '';

  projects.slice(0, 4).forEach((p) => {
    const totalSteps = Object.keys(p.steps || {}).length || 4;
    const doneCount = Object.values(p.steps || {}).filter(Boolean).length;
    const tile = document.createElement('div');
    tile.className = 'bento-tile';
    const media = p.contact_sheet
      ? `<img src="${escHtml(fileUrl(p.contact_sheet))}" alt="${escHtml(p.name)}" />`
      : `<div class="bento-wave">${[18, 34, 24, 46, 28, 40, 22, 36, 16].map((h) => `<i style="height:${h}px"></i>`).join('')}</div>`;
    tile.innerHTML = `
      <div class="bento-media">
        ${media}
        <span class="bento-play">▶</span>
      </div>
      <div class="bento-title">${escHtml(p.name)}</div>
      <div class="bento-meta">${escHtml(p.format)} · ${doneCount}/${totalSteps} étapes</div>
    `;
    tile.onclick = () => {
      state.selectedSlug = p.slug;
      switchTab('video');
      loadProjects();
    };
    bento.appendChild(tile);
  });

  visuals.slice(0, 4).forEach((v) => {
    const tile = document.createElement('div');
    tile.className = 'bento-tile';
    tile.innerHTML = `
      <div class="bento-media"><img src="${escHtml(fileUrl(v.file_path))}" alt="Visuel" /></div>
      <div class="bento-title">${escHtml(v.title)}</div>
      <div class="bento-meta">Visuel · ${escHtml(v.style)}</div>
    `;
    tile.onclick = () => {
      showVisualPreview(v.file_path);
      switchTab('visual');
    };
    bento.appendChild(tile);
  });

  carousels.slice(0, 2).forEach((c) => {
    const tile = document.createElement('div');
    tile.className = 'bento-tile';
    tile.innerHTML = `
      <div class="bento-media"><img src="${escHtml(fileUrl(c.slides[0]))}" alt="Carrousel" /></div>
      <div class="bento-title">${escHtml(c.id)}</div>
      <div class="bento-meta">Carrousel · ${escHtml(c.slides?.length || 0)} slides</div>
    `;
    tile.onclick = () => {
      renderCarouselPreview(c);
      switchTab('carousel');
    };
    bento.appendChild(tile);
  });

  if (!bento.children.length) {
    bento.innerHTML = '<div class="muted">Aucune création pour l\'instant. Lancez un montage ou un visuel.</div>';
  }
}

function renderHomeProjectsTable(projects) {
  const tbody = $('home-projects-tbody');
  if (!tbody) return;
  const filtered = projects.filter((p) => {
    if (state.homeFilter === 'ready') return Boolean(p.final_mp4);
    if (state.homeFilter === 'wip') return !p.final_mp4;
    return true;
  });
  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="muted" style="text-align:center;padding:24px">Aucun projet vidéo dans cette vue. Cliquez sur « + Nouveau montage » pour commencer.</td></tr>';
    return;
  }
  tbody.innerHTML = '';
  filtered.slice(0, 12).forEach((p) => {
    const total = Object.keys(p.steps || {}).length || 4;
    const done = Object.values(p.steps || {}).filter(Boolean).length;
    const isReady = Boolean(p.final_mp4);
    const isStoryboard = p.style_mode === 'remotion' && p.preview_ready && !isReady;
    const dotCls = isReady ? 'ok' : isStoryboard ? 'warn' : '';
    const statusText = isReady ? 'Prêt' : isStoryboard ? 'Storyboard' : 'En cours';
    const engineLabel = p.style_mode === 'remotion' ? 'Remotion Pro' : 'Motivy Classic';

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${escHtml(p.name)}</strong></td>
      <td class="mono muted">${escHtml(p.format || '9:16')}</td>
      <td class="muted">${escHtml(engineLabel)}</td>
      <td><span class="status-badge"><span class="status-dot ${dotCls}"></span>${statusText}</span></td>
      <td class="mono muted tabular">${done}/${total}</td>
      <td><button type="button" class="btn secondary" style="padding:4px 10px;font-size:11.5px">${isReady ? 'Ouvrir' : isStoryboard ? 'Storyboard' : 'Continuer'}</button></td>
    `;
    tr.onclick = () => {
      state.selectedSlug = p.slug;
      switchTab('video');
      loadProjects();
    };
    tbody.appendChild(tr);
  });
}

function renderHomeChart(days = 7) {
  const svg = $('home-chart');
  if (!svg) return;
  const buckets = days === 7 ? 7 : days === 30 ? 6 : 6;
  const nowSec = Date.now() / 1000;
  const spanSec = days * 86400;
  const stepSec = spanSec / buckets;
  const timestamps = [
    ...state.projects.map((p) => p.updated_at || 0),
    ...state.history.map((h) => h.created_at || 0),
  ].filter((t) => t > 0);

  const counts = new Array(buckets).fill(0);
  timestamps.forEach((t) => {
    const age = nowSec - t;
    if (age >= 0 && age <= spanSec) {
      const idx = Math.min(buckets - 1, Math.max(0, buckets - 1 - Math.floor(age / stepSec)));
      counts[idx] += 1;
    }
  });

  const labels = [];
  for (let i = 0; i < buckets; i++) {
    const d = new Date((nowSec - (buckets - 1 - i) * stepSec) * 1000);
    labels.push(days === 7
      ? d.toLocaleDateString('fr-FR', { weekday: 'short' })
      : d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }));
  }

  const W = 880, H = 175, padL = 34, padR = 16, padT = 16, padB = 26;
  const maxV = Math.max(4, ...counts) * 1.2;
  const stepX = (W - padL - padR) / Math.max(1, buckets - 1);
  const pts = counts.map((v, i) => [padL + i * stepX, padT + (1 - v / maxV) * (H - padT - padB)]);

  let lineD = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const cx = (x0 + x1) / 2;
    lineD += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  const areaD = `${lineD} L ${pts[pts.length - 1][0]} ${H - padB} L ${pts[0][0]} ${H - padB} Z`;

  const grid = [0, 0.5, 1].map((r) => {
    const y = padT + r * (H - padT - padB);
    const val = Math.round(maxV * (1 - r));
    return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e4e4e7" stroke-dasharray="3 3" stroke-width="1" />`
      + `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#71717a" font-size="11">${val}</text>`;
  }).join('');

  const xAxis = pts.map(([x], i) => `<text x="${x}" y="${H - 6}" text-anchor="middle" fill="#71717a" font-size="11">${escHtml(labels[i])}</text>`).join('');
  const dots = pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#ffffff" stroke="#18181b" stroke-width="2"><title>${escHtml(labels[i])} : ${counts[i]} création(s)</title></circle>`).join('');

  svg.innerHTML = `<defs><linearGradient id="homeAreaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#18181b" stop-opacity="0.11"/><stop offset="100%" stop-color="#18181b" stop-opacity="0"/></linearGradient></defs>${grid}<path d="${areaD}" fill="url(#homeAreaGrad)"/><path d="${lineD}" fill="none" stroke="#18181b" stroke-width="2"/>${dots}${xAxis}`;
}

document.querySelectorAll('#chart-range-tabs .seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.chartRange = Number(btn.dataset.range) || 7;
    document.querySelectorAll('#chart-range-tabs .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderHomeChart(state.chartRange);
  });
});

document.querySelectorAll('#home-table-filters .seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.homeFilter = btn.dataset.filter || 'all';
    document.querySelectorAll('#home-table-filters .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderHome();
  });
});

// ─── MOTION DESIGN (Compositions Remotion) ──────────────────────────────────
async function pollMotionJob() {
  if (!state.motionJobId) return;
  try {
    const job = await api(`/api/desktop/jobs/${state.motionJobId}`);
    $('motion-job-card')?.classList.remove('hidden');
    $('motion-job-status').textContent = job.status === 'done' ? 'Terminé' : job.status === 'error' ? 'Erreur' : 'En cours…';
    $('motion-job-logs').textContent = (job.logs || []).join('\n') || 'Démarrage…';
    if (job.status === 'running') {
      setTimeout(pollMotionJob, 1500);
    } else {
      state.motionJobId = null;
      if (job.status === 'done') toast(`Motion Design terminé : ${job.output_path || job.slug}`);
      else toast(`Erreur Motion Design : ${job.error || 'voir les logs'}`);
    }
  } catch {
    state.motionJobId = null;
  }
}

document.querySelectorAll('.motion-render-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const comp = btn.dataset.comp;
    const apercu = btn.dataset.apercu === '1';
    $('motion-job-card')?.classList.remove('hidden');
    $('motion-job-title').textContent = `${comp} (${apercu ? 'Aperçus JPEG' : 'Rendu MP4 HD'})`;
    $('motion-job-status').textContent = 'Lancement…';
    $('motion-job-logs').textContent = 'Initialisation Remotion…';
    try {
      const job = await api('/api/desktop/remotion/motion-render', {
        method: 'POST',
        body: JSON.stringify({ composition: comp, apercu }),
      });
      state.motionJobId = job.job_id;
      pollMotionJob();
    } catch (err) {
      $('motion-job-status').textContent = 'Erreur';
      $('motion-job-logs').textContent = err.message;
    }
  });
});

const STYLE_META = {
  remotion: {
    label: 'Remotion Pro',
    videosLabel: '2. Ta vidéo (PC ou téléphone · 9:16, 16:9 ou 1:1)',
    placeholder: 'Ex : Comment retrouver qui que ce soit en OSINT',
    lock169: false,
    lock916: false,
    showVlog: false,
    showRoger: false,
    defaultLook: 'naturel',
  },
  motion: {
    label: 'Motivy Classic',
    videosLabel: '2. Ta vidéo (depuis le PC ou le téléphone)',
    placeholder: 'Ex : Freelance ou full remote ?',
    lock169: false,
    lock916: true,
    showVlog: false,
    showRoger: false,
    defaultLook: 'cinema',
  },
};

function applyStyleMode(mode) {
  state.styleMode = mode;
  const meta = STYLE_META[mode] || STYLE_META.motion;
  document.querySelectorAll('#v-style-cards .style-card').forEach((c) => {
    c.classList.toggle('active', c.dataset.style === mode);
  });
  $('v-mode-badge').textContent = meta.label;
  $('v-videos-label').textContent = meta.videosLabel;
  $('v-name').placeholder = meta.placeholder;
  $('v-vlog-extras').classList.toggle('hidden', !meta.showVlog);
  $('v-roger-extras').classList.toggle('hidden', !meta.showRoger);
  $('v-look').value = meta.defaultLook;

  const fmtSelect = $('v-format');
  if (meta.lock169) {
    fmtSelect.value = '16:9';
    fmtSelect.disabled = true;
  } else if (meta.lock916) {
    fmtSelect.value = '9:16';
    fmtSelect.disabled = true;
  } else {
    fmtSelect.disabled = false;
  }
}

document.querySelectorAll('#v-style-cards .style-card').forEach((card) => {
  card.addEventListener('click', () => applyStyleMode(card.dataset.style));
});

$('v-pick-photos').addEventListener('click', async () => {
  const picked = await desktop.pickImages();
  if (picked?.length) {
    state.photoPaths.push(...picked.filter((p) => !state.photoPaths.includes(p)));
    $('v-photos-count').textContent = `${state.photoPaths.length} photo(s)`;
    const box = $('v-photos-list');
    box.innerHTML = '';
    state.photoPaths.forEach((p, idx) => {
      const chip = document.createElement('div');
      chip.className = 'file-chip';
      chip.innerHTML = `<span class="mono">${escHtml(p.split(/[\\/]/).pop())}</span>`;
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.textContent = '✕';
      rm.onclick = () => {
        state.photoPaths.splice(idx, 1);
        $('v-photos-count').textContent = `${state.photoPaths.length} photo(s)`;
        chip.remove();
      };
      chip.appendChild(rm);
      box.appendChild(chip);
    });
  }
});

$('v-pick-vo').addEventListener('click', async () => {
  const picked = await desktop.pickAudio();
  if (picked) {
    state.voiceoverPath = picked;
    $('v-vo-name').textContent = picked.split(/[\\/]/).pop();
  }
});

$('v-pick-music').addEventListener('click', async () => {
  const picked = await desktop.pickAudio();
  if (picked) {
    state.musicPath = picked;
    $('v-music-name').textContent = picked.split(/[\\/]/).pop();
  }
});

// ─── MONTAGE VIDEO ──────────────────────────────────────────────────────────
async function addVideoPaths(paths) {
  for (const p of paths) {
    if (state.files.includes(p)) continue;
    state.files.push(p);
    let info = { path: p, name: p.split(/[\\/]/).pop() };
    try {
      info = await api('/api/desktop/probe', { method: 'POST', body: JSON.stringify({ path: p }) });
    } catch {}
    state.fileInfos.push(info);
  }
  renderPickedFiles();
}

function renderPickedFiles() {
  const box = $('v-files-list');
  box.innerHTML = '';
  state.fileInfos.forEach((info, idx) => {
    const chip = document.createElement('div');
    chip.className = 'file-chip';
    const meta = info.width ? `${info.width}×${info.height} · ${info.duration}s · ${info.size_mb} Mo` : info.path;
    chip.innerHTML = `<div><strong>${escHtml(info.name)}</strong> <span class="muted mono">${escHtml(meta)}</span></div>`;
    const rm = document.createElement('button');
    rm.type = 'button';
    rm.textContent = '✕';
    rm.onclick = () => {
      state.files.splice(idx, 1);
      state.fileInfos.splice(idx, 1);
      renderPickedFiles();
    };
    chip.appendChild(rm);
    box.appendChild(chip);
  });
}

$('v-pick').addEventListener('click', async () => {
  const picked = await desktop.pickVideos();
  if (picked?.length) await addVideoPaths(picked);
});

$('v-iphone').addEventListener('click', async () => {
  try {
    const r = await api('/api/desktop/recepteur', { method: 'POST' });
    $('v-iphone-qr').src = `${fileUrl(r.qr)}&t=${Date.now()}`;
    $('v-iphone-url').textContent = r.url;
    $('v-iphone-box').classList.remove('hidden');
  } catch (err) {
    $('v-create-msg').textContent = err.message;
  }
});

$('v-iphone-stop').addEventListener('click', async () => {
  await api('/api/desktop/recepteur', { method: 'DELETE' }).catch(() => {});
  $('v-iphone-box').classList.add('hidden');
});

const dz = $('v-dropzone');
dz.addEventListener('dragover', (e) => {
  e.preventDefault();
  dz.classList.add('drag');
});
dz.addEventListener('dragleave', () => dz.classList.remove('drag'));
dz.addEventListener('drop', async (e) => {
  e.preventDefault();
  dz.classList.remove('drag');
  const paths = [];
  for (const file of e.dataTransfer.files) {
    const p = desktop.getFilePath(file);
    if (p) paths.push(p);
  }
  if (paths.length) await addVideoPaths(paths);
});

async function createProject(runPrep) {
  const name = $('v-name').value.trim();
  if (!name) return ($('v-create-msg').textContent = 'Indique un titre de projet.');
  const hasMedia = state.files.length > 0 || (state.styleMode === 'vlog' && (state.photoPaths.length > 0 || state.voiceoverPath));
  if (!hasMedia) return ($('v-create-msg').textContent = 'Sélectionne au moins une vidéo sur ton PC.');

  $('v-create-msg').textContent = 'Création du projet…';
  try {
    const proj = await api('/api/desktop/projects', {
      method: 'POST',
      body: JSON.stringify({
        name,
        video_paths: state.files,
        style_mode: state.styleMode,
        sfx_level: $('v-sfx-level').value,
        format: $('v-format').value,
        look: $('v-look').value,
        palette: $('v-palette').value,
        script: $('v-script').value,
        photo_paths: state.styleMode === 'vlog' ? state.photoPaths : null,
        voiceover_path: state.styleMode === 'vlog' ? state.voiceoverPath : null,
        music_path: state.styleMode === 'vlog' ? state.musicPath : null,
      }),
    });
    state.selectedSlug = proj.slug;
    state.files = [];
    state.fileInfos = [];
    state.photoPaths = [];
    state.voiceoverPath = null;
    state.musicPath = null;
    $('v-photos-list').innerHTML = '';
    $('v-photos-count').textContent = '0 photo';
    $('v-vo-name').textContent = 'Aucune';
    $('v-music-name').textContent = 'Générée auto';
    renderPickedFiles();
    $('v-name').value = '';
    $('v-create-msg').textContent = `Projet « ${proj.slug} » (${STYLE_META[state.styleMode]?.label}) créé.`;

    if (runPrep) {
      const job = await api(`/api/desktop/projects/${proj.slug}/run`, {
        method: 'POST',
        body: JSON.stringify({ steps: prepSteps(state.styleMode) }),
      });
      state.activeJobId = job.job_id;
    }
    await loadProjects();
  } catch (err) {
    $('v-create-msg').textContent = err.message;
  }
}

$('v-create-prep').addEventListener('click', () => createProject(true));
$('v-create-only').addEventListener('click', () => createProject(false));
$('v-refresh').addEventListener('click', () => loadProjects());

function renderProjectsList() {
  const q = state.searchQuery;
  const list = state.projects.filter((p) => !q || p.name.toLowerCase().includes(q) || p.slug.includes(q));
  const box = $('v-projects');
  box.innerHTML = '';
  if (!list.length) {
    box.innerHTML = q ? '<span class="muted">Aucun projet ne correspond.</span>' : '<div class="vide"><strong>Aucun montage pour l’instant.</strong><br>Envoie ta vidéo depuis ton téléphone (onglet Montage vidéo), puis dis à ton IA : « monte ma vidéo avec Motivy ». Ton projet apparaîtra ici.</div>';
    return;
  }

  list.forEach((p) => {
    const totalSteps = Object.keys(p.steps || {}).length || 4;
    const doneCount = Object.values(p.steps || {}).filter(Boolean).length;
    const item = document.createElement('div');
    item.className = `project-item ${p.slug === state.selectedSlug ? 'selected' : ''}`;
    item.innerHTML = `
      <div>
        <div><strong>${escHtml(p.name)}</strong></div>
        <div class="muted mono">${escHtml(p.style_mode || 'remotion')} · ${escHtml(p.format)} · ${escHtml(p.palette)}</div>
      </div>
      <span class="pill-tag">${doneCount}/${totalSteps}</span>
    `;
    item.onclick = () => {
      state.selectedSlug = p.slug;
      loadProjects();
    };
    box.appendChild(item);
  });
}

async function loadProjects() {
  state.projects = await api('/api/desktop/projects');
  if (!state.selectedSlug || !state.projects.some((p) => p.slug === state.selectedSlug)) {
    state.selectedSlug = state.projects[0]?.slug || null;
  }
  renderProjectsList();
  renderHome();
  if (state.selectedSlug) {
    await loadProjectDetail(state.selectedSlug);
  } else {
    $('v-detail').classList.add('hidden');
  }
}

async function loadProjectDetail(slug) {
  const detail = await api(`/api/desktop/projects/${slug}`);
  state.selectedDetail = detail;
  $('v-detail').classList.remove('hidden');
  $('vd-title').textContent = detail.name;
  $('vd-slug').textContent = `vidéos/${detail.slug} · ${detail.format} · look ${detail.look}${detail.plan ? ` · ${detail.plan.duration}s (${detail.plan.shots} plans)` : ''}`;

  const stepsBox = $('vd-steps');
  stepsBox.innerHTML = '';
  Object.entries(detail.steps).forEach(([k, done]) => {
    const pill = document.createElement('span');
    const isRunning = detail.active_job && detail.active_job.current_step === k;
    pill.className = `step-pill ${done ? 'done' : isRunning ? 'active' : ''}`;
    pill.textContent = `${done ? '✓' : isRunning ? '▶' : '·'} ${k}`;
    stepsBox.appendChild(pill);
  });

  if (detail.active_job) {
    state.activeJobId = detail.active_job.job_id;
  }

  $('vd-storyboard')?.classList.toggle('hidden', detail.style_mode !== 'remotion');
  $('vd-scenes-code').value = detail.style_mode === 'remotion'
    ? JSON.stringify(detail.config || {}, null, 2)
    : (detail.scenes_code || '');
  $('vdc-look').value = detail.config?.style?.look || detail.config?.look || detail.look || 'naturel';
  $('vdc-palette').value = detail.config?.palette || 'orange';
  $('vdc-gap').value = detail.config?.gap ?? 0.3;
  $('vdc-exclude').value = JSON.stringify(detail.config?.exclude || []);
  $('vdc-fix').value = JSON.stringify(detail.config?.fix || {}, null, 2);

  const sheetWrap = $('vd-sheet-wrap');
  if (detail.contact_sheet) {
    sheetWrap.classList.remove('hidden');
    const sheetImg = $('vd-sheet-img');
    sheetImg.src = `${fileUrl(detail.contact_sheet)}&t=${Date.now()}`;
    sheetImg.onclick = () => desktop.openPath(detail.contact_sheet);
  } else {
    sheetWrap.classList.add('hidden');
  }

  const wrap = $('vd-player-wrap');
  if (detail.final_mp4) {
    wrap.classList.remove('hidden');
    const player = $('vd-player');
    const src = fileUrl(detail.final_mp4);
    if (player.src !== src) player.src = src;
    $('vd-open-mp4').onclick = () => desktop.openPath(detail.final_mp4);
    $('vd-show-folder').onclick = () => desktop.showInFolder(detail.final_mp4);
  } else {
    wrap.classList.add('hidden');
  }

  if (detail.steps.preparer || detail.steps.analyse || detail.steps.transcription || detail.steps.plan) {
    const tr = await api(`/api/desktop/projects/${slug}/transcript`);
    if (tr.transcription_txt) {
      $('vd-transcript-box').textContent = tr.transcription_txt;
    } else {
      const words = tr.mots || tr.plan?.words || Object.values(tr.takes_transcripts || {})[0]?.words || [];
      $('vd-transcript-box').textContent = words.length
        ? words.map((w) => `[${(w.debut ?? w.s ?? w.start ?? 0).toFixed(1)}s] ${w.t ?? w.w ?? w.word}`).join(' ')
        : 'Transcription vide.';
    }
  } else {
    $('vd-transcript-box').textContent = 'Lance « Voix + Transcr. » pour voir les mots horodatés.';
  }
}

$('vdc-save').addEventListener('click', async () => {
  if (!state.selectedSlug) return;
  try {
    const exclude = JSON.parse($('vdc-exclude').value || '[]');
    const fix = JSON.parse($('vdc-fix').value || '{}');
    await api(`/api/desktop/projects/${state.selectedSlug}`, {
      method: 'PATCH',
      body: JSON.stringify({
        patch: {
          look: $('vdc-look').value,
          palette: $('vdc-palette').value,
          gap: Number($('vdc-gap').value) || 0.3,
          exclude,
          fix,
        },
      }),
    });
    $('vdc-msg').textContent = 'Réglages enregistrés.';
    await loadProjects();
  } catch (err) {
    $('vdc-msg').textContent = err.message;
  }
});

$('vd-copy-brief').addEventListener('click', async () => {
  if (!state.selectedSlug) return;
  const styleMode = state.selectedDetail?.style_mode || 'remotion';
  const brief = styleMode === 'remotion'
    ? `Monte le projet Motivy Remotion Pro "${state.selectedSlug}" en suivant le skill motivy-remotion : lis motivy_get_transcript (transcription.txt, mots, segments), nettoie les prises ratées et l'orthographe, écris les effets (titre, chiffre, icone Lucide, liste, image, logo, zoom) via motivy_update_video_config, vérifie et génère les aperçus avec motivy_run_video_steps (["verifier", "apercu"]), ouvre motivy_remotion_storyboard pour validation, puis rends le MP4 avec ["rendu"].`
    : styleMode === 'motion'
      ? `Monte le projet Motivy "${state.selectedSlug}" (mode motion) en suivant publisher/videos/GUIDE_MONTAGE_AGENT.md : motivy_get_transcript (phrases, mots, reprises détectées), vérifie chaque reprise à la loupe (publisher/videos/reprises.py <projet> <de>-<a>), écris face.supprimer, les corrections et les évènements (parties) avec motivy_update_video_config, lance motivy_run_video_steps avec ["rendu", "verification"], puis regarde la planche et la planche des évènements. Montre toujours le sujet à l'écran (capture_web.py).`
      : `Monte le projet Motivy "${state.selectedSlug}" (style: ${styleMode}) via le serveur MCP motivy.`;
  await desktop.copyText(brief);
  $('v-create-msg').textContent = `Brief copié dans le presse-papiers pour "${state.selectedSlug}".`;
});

async function runProjectSteps(steps) {
  if (!state.selectedSlug) return;
  const job = await api(`/api/desktop/projects/${state.selectedSlug}/run`, {
    method: 'POST',
    body: JSON.stringify({ steps }),
  });
  state.activeJobId = job.job_id;
  pollJob();
}

function prepSteps(mode) {
  if (mode === 'remotion') return ['preparer'];
  // Motion : analyse = voix + phrases + transcription mot à mot + détection des reprises
  return mode === 'motion' ? ['analyse'] : ['voix', 'transcription', 'plan'];
}

$('vd-run-prep').addEventListener('click', () => runProjectSteps(prepSteps(state.selectedDetail?.style_mode)));
$('vd-run-all').addEventListener('click', () => runProjectSteps([]));
$('vd-storyboard')?.addEventListener('click', async () => {
  if (!state.selectedSlug) return;
  document.querySelectorAll('#vd-subtabs .subtab').forEach((b) => b.classList.toggle('active', b.dataset.sub === 'storyboard'));
  document.querySelectorAll('#v-detail .subpanel').forEach((p) => p.classList.toggle('active', p.id === 'sub-storyboard'));
  await loadNativeStoryboard(state.selectedSlug);
});

$('vdc-recut')?.addEventListener('click', async () => {
  if (!state.selectedSlug) return;
  $('vdc-msg').textContent = 'Recalcul des coupes en cours…';
  try {
    const job = await api(`/api/desktop/projects/${state.selectedSlug}/recut`, {
      method: 'POST',
      body: JSON.stringify({ seuil_db: -30.0 }),
    });
    state.activeJobId = job.job_id;
    pollJob();
    $('vdc-msg').textContent = 'Recalcul des coupes lancé.';
  } catch (err) {
    $('vdc-msg').textContent = err.message;
  }
});

// ─── STORYBOARD NATIF DANS L'APP ────────────────────────────────────────────
function fmtMinSec(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

async function loadNativeStoryboard(slug) {
  const box = $('sb-cards');
  const sum = $('sb-summary');
  if (!box || !slug) return;
  box.innerHTML = '<div class="muted">Chargement des aperçus du Storyboard…</div>';
  try {
    const data = await api(`/api/desktop/projects/${slug}/storyboard/data`);
    state.storyboardMoments = data.moments || [];
    if (!data.ready || !state.storyboardMoments.length) {
      sum.textContent = 'Aucun aperçu généré pour ce projet.';
      box.innerHTML = '<div class="vide"><strong>Aperçus non encore générés.</strong><br>Cliquez sur « Générer aperçus » ci-dessus pour inspecter chaque moment clé avant le rendu MP4.</div>';
      return;
    }
    sum.textContent = `${state.storyboardMoments.length} moments clés · ${fmtMinSec(data.dureeRushS)} filmées → ${fmtMinSec(data.dureeMonteeS)} montées`;
    const prevMap = {};
    (data.retours?.retours_json?.changements || []).forEach((c) => { prevMap[c.fichier] = c.changement; });
    if ($('sb-general')) $('sb-general').value = data.retours?.retours_json?.general || '';
    box.innerHTML = '';
    state.storyboardMoments.forEach((mo, idx) => {
      const card = document.createElement('div');
      card.className = 'sb-card';
      card.innerHTML = `
        <img src="${escHtml(fileUrl(mo.image_path))}&t=${Date.now()}" alt="${escHtml(mo.quoi)}" />
        <div class="sb-meta">
          <div class="sb-time">${escHtml(fmtMinSec(mo.sortieS))} dans la vidéo · rush ${escHtml(fmtMinSec(mo.rushS))}</div>
          <div class="sb-what">${escHtml(mo.quoi)}</div>
          ${mo.texte ? `<div class="sb-quote">« ${escHtml(mo.texte)} »</div>` : ''}
          <textarea class="sb-note" data-idx="${idx}" rows="2" placeholder="Laissez vide si c'est bon (ex : baisse le texte, change l'icône, enlève cet effet…)"></textarea>
        </div>
      `;
      card.querySelector('img').onclick = () => desktop.openPath(mo.image_path);
      card.querySelector('textarea').value = prevMap[mo.fichier] || '';
      box.appendChild(card);
    });
  } catch (err) {
    box.innerHTML = `<div class="muted">${escHtml(err.message)}</div>`;
  }
}

function collectStoryboardFeedback() {
  const changements = [];
  document.querySelectorAll('#sb-cards .sb-note').forEach((ta) => {
    const val = ta.value.trim();
    if (!val) return;
    const mo = state.storyboardMoments[Number(ta.dataset.idx)];
    if (!mo) return;
    changements.push({
      fichier: mo.fichier,
      sortieS: mo.sortieS,
      rushS: mo.rushS,
      effet: mo.effet,
      quoi: mo.quoi,
      changement: val,
    });
  });
  const general = ($('sb-general')?.value || '').trim();
  return { tout_est_bon: changements.length === 0 && !general, general, changements };
}

$('sb-refresh')?.addEventListener('click', () => loadNativeStoryboard(state.selectedSlug));
$('sb-gen-apercu')?.addEventListener('click', () => runProjectSteps(['verifier', 'apercu']));
$('sb-save-only')?.addEventListener('click', async () => {
  if (!state.selectedSlug) return;
  try {
    const fb = collectStoryboardFeedback();
    await api(`/api/desktop/projects/${state.selectedSlug}/storyboard/retours`, {
      method: 'POST',
      body: JSON.stringify(fb),
    });
    $('sb-msg').textContent = fb.tout_est_bon ? 'Validation enregistrée.' : `${fb.changements.length} retouche(s) enregistrée(s).`;
  } catch (err) {
    $('sb-msg').textContent = err.message;
  }
});

$('sb-validate-render')?.addEventListener('click', async () => {
  if (!state.selectedSlug) return;
  try {
    await api(`/api/desktop/projects/${state.selectedSlug}/storyboard/retours`, {
      method: 'POST',
      body: JSON.stringify({ tout_est_bon: true, general: '', changements: [] }),
    });
    $('sb-msg').textContent = 'Export MP4 HD lancé…';
    document.querySelectorAll('#vd-subtabs .subtab').forEach((b) => b.classList.toggle('active', b.dataset.sub === 'pipeline'));
    document.querySelectorAll('#v-detail .subpanel').forEach((p) => p.classList.toggle('active', p.id === 'sub-pipeline'));
    await runProjectSteps(['rendu']);
  } catch (err) {
    $('sb-msg').textContent = err.message;
  }
});

$('sb-apply-auto')?.addEventListener('click', async () => {
  if (!state.selectedSlug) return;
  const fb = collectStoryboardFeedback();
  if (fb.tout_est_bon) {
    $('sb-msg').textContent = 'Aucune retouche saisie. Cliquez sur « Tout est bon — Exporter MP4 ».';
    return;
  }
  $('sb-msg').textContent = 'Application automatique de vos retours en cours…';
  try {
    await api(`/api/desktop/projects/${state.selectedSlug}/storyboard/retours`, {
      method: 'POST',
      body: JSON.stringify(fb),
    });
    const res = await api(`/api/desktop/projects/${state.selectedSlug}/storyboard/apply`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
    $('sb-msg').textContent = `Retours appliqués (${res.effets_count} effets · moteur ${res.provider}). Régénération des aperçus…`;
    await runProjectSteps(['verifier', 'apercu']);
  } catch (err) {
    $('sb-msg').textContent = err.message;
  }
});

$('vd-auto-edit')?.addEventListener('click', async () => {
  if (!state.selectedSlug) return;
  $('v-create-msg').textContent = 'Mise en scène automatique en cours (sous-titres + effets + bruitages)…';
  try {
    const res = await api(`/api/desktop/projects/${state.selectedSlug}/auto-edit`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
    $('v-create-msg').textContent = `Montage préparé (${res.effets_count} effets, ${res.corrections_count} corrections via ${res.provider}). Génération des aperçus…`;
    await runProjectSteps(['verifier', 'apercu']);
  } catch (err) {
    $('v-create-msg').textContent = err.message;
  }
});

$('vd-pub-pack')?.addEventListener('click', async () => {
  if (!state.selectedSlug) return;
  const box = $('vd-pub-box');
  if (!box) return;
  box.classList.remove('hidden');
  box.innerHTML = '<div class="muted">Génération du Pack Publication (titres, description, hashtags)…</div>';
  try {
    const pk = await api(`/api/desktop/projects/${state.selectedSlug}/publication-pack`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
    const fullText = [
      ...(pk.titres || []).map((t, i) => `Titre ${i + 1} : ${t}`),
      '',
      pk.description || '',
      '',
      (pk.hashtags || []).join(' '),
    ].join('\n');
    box.innerHTML = `
      <div class="row" style="justify-content:space-between">
        <strong>Pack Publication (${escHtml(pk.provider || 'local')})</strong>
        <button type="button" class="btn secondary" id="vd-pub-copy" style="padding:4px 10px;font-size:11.5px">Copier tout</button>
      </div>
      <div class="muted"><strong>Accroche miniature :</strong> ${escHtml(pk.miniature_accroche || '')}</div>
      <div><strong>Idées de titres :</strong><ul style="padding-left:18px;margin-top:4px">${(pk.titres || []).map((t) => `<li>${escHtml(t)}</li>`).join('')}</ul></div>
      <div><strong>Description :</strong><div style="margin-top:4px">${escHtml(pk.description || '')}</div></div>
      <div class="mono muted">${escHtml((pk.hashtags || []).join(' '))}</div>
    `;
    box.querySelector('#vd-pub-copy').onclick = async () => {
      await desktop.copyText(fullText);
      toast('Pack Publication copié dans le presse-papiers.');
    };
  } catch (err) {
    box.innerHTML = `<div class="muted">${escHtml(err.message)}</div>`;
  }
});

// ─── MÉDIAS & BIBLIOTHÈQUE 24 SFX ───────────────────────────────────────────
async function loadMediaLibrary() {
  try {
    const data = await api('/api/desktop/remotion/medias');
    state.mediaCache = data;
    if ($('nav-sfx-count')) $('nav-sfx-count').textContent = (data.sfx || []).length;
    renderSfxGrid();
    const renderList = (id, items, emptyTxt) => {
      const el = $(id);
      if (!el) return;
      el.innerHTML = items.length
        ? items.map((it) => `<div class="file-chip"><span class="mono">${escHtml(it.name)}</span><span class="muted">${(it.size / 1024).toFixed(0)} Ko</span></div>`).join('')
        : `<div class="muted">${emptyTxt}</div>`;
    };
    renderList('m-brolls-list', data.brolls || [], 'Aucun B-roll.');
    renderList('m-music-list', data.musiques || [], 'Aucune musique dans 3-assets/musique.');
    renderList('m-images-list', data.images || [], 'Aucune image dans 3-assets/images.');
    renderList('m-logos-list', data.logos || [], 'Aucun logo dans 3-assets/logos.');
  } catch {}
}

function renderSfxGrid() {
  const box = $('m-sfx-grid');
  if (!box || !state.mediaCache) return;
  const list = (state.mediaCache.sfx || []).filter((s) => state.sfxCat === 'all' || s.category === state.sfxCat);
  box.innerHTML = '';
  list.forEach((s) => {
    const item = document.createElement('div');
    item.className = 'sfx-item';
    item.innerHTML = `
      <div style="min-width:0"><strong style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(s.stem)}</strong><span class="muted">${escHtml(s.category)}</span></div>
      <button type="button" class="sfx-play" title="Écouter">▶</button>
    `;
    item.querySelector('button').onclick = () => {
      if (state.audioPlayer) { state.audioPlayer.pause(); }
      state.audioPlayer = new Audio(fileUrl(s.path));
      state.audioPlayer.play().catch(() => {});
    };
    box.appendChild(item);
  });
}

document.querySelectorAll('#sfx-cat-tabs .seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.sfxCat = btn.dataset.cat || 'all';
    document.querySelectorAll('#sfx-cat-tabs .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderSfxGrid();
  });
});

async function importMediaFiles(category, picker) {
  const picked = await picker();
  const paths = Array.isArray(picked) ? picked : picked ? [picked] : [];
  if (!paths.length) return;
  for (const p of paths) {
    await api('/api/desktop/remotion/medias/import', {
      method: 'POST',
      body: JSON.stringify({ category, path: p }),
    });
  }
  $('m-msg').textContent = `${paths.length} fichier(s) importé(s) dans ${category}.`;
  await loadMediaLibrary();
}

$('m-import-image')?.addEventListener('click', () => importMediaFiles('images', () => desktop.pickImages()));
$('m-import-logo')?.addEventListener('click', () => importMediaFiles('logos', () => desktop.pickImages()));
$('m-import-music')?.addEventListener('click', () => importMediaFiles('musique', () => desktop.pickAudio()));
$('m-import-broll')?.addEventListener('click', () => importMediaFiles('broll', () => desktop.pickVideos()));
$('m-refresh')?.addEventListener('click', () => loadMediaLibrary());

// ─── ÉDITEUR VISUEL DE STYLE & WHISPER ──────────────────────────────────────
function contrastOnHex(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '#FFD400');
  if (!m) return '#111111';
  const lum = 0.299 * parseInt(m[1], 16) + 0.587 * parseInt(m[2], 16) + 0.114 * parseInt(m[3], 16);
  return lum > 150 ? '#111111' : '#FFFFFF';
}

async function loadVisualStyleEditor() {
  try {
    const info = await api('/api/desktop/remotion/info');
    const st = info.style || {};
    if ($('st-format')) $('st-format').value = st.format || 'vertical';
    if ($('st-look')) $('st-look').value = st.look || 'naturel';
    if ($('st-sub-mode')) $('st-sub-mode').value = st.sousTitres?.mode || 'boite';
    if ($('st-sub-font')) $('st-sub-font').value = st.sousTitres?.police || 'Montserrat';
    if ($('st-sub-max')) $('st-sub-max').value = st.sousTitres?.maxMots ?? 3;
    const pos = st.sousTitres?.position ?? 0.78;
    if ($('st-sub-pos')) $('st-sub-pos').value = pos;
    if ($('st-sub-pos-val')) $('st-sub-pos-val').textContent = Number(pos).toFixed(2);
    if ($('st-color')) $('st-color').value = st.couleur || '#FFD400';
    if ($('st-coupes')) $('st-coupes').value = st.coupes || 'naturel';
    if ($('st-zooms')) $('st-zooms').value = st.zooms || 'mots';
    if ($('st-sons')) $('st-sons').value = st.sons || 'bruitages';
    const effs = new Set(st.effets || []);
    document.querySelectorAll('#st-effects-grid input[type="checkbox"]').forEach((cb) => {
      cb.checked = effs.has(cb.value);
    });
    if ($('st-whisper-status')) {
      const w = info.whisper || {};
      $('st-whisper-status').textContent = w.installed ? `Actif : ${w.model}` : 'Non installé';
    }
  } catch {}
}

$('st-sub-pos')?.addEventListener('input', (e) => {
  if ($('st-sub-pos-val')) $('st-sub-pos-val').textContent = Number(e.target.value).toFixed(2);
});

document.querySelectorAll('.swatch-btn').forEach((b) => {
  b.addEventListener('click', () => {
    if ($('st-color')) $('st-color').value = b.dataset.color;
    document.querySelectorAll('.swatch-btn').forEach((x) => x.classList.toggle('active', x === b));
  });
});

$('st-save')?.addEventListener('click', async () => {
  const couleur = $('st-color').value || '#FFD400';
  const effets = [...document.querySelectorAll('#st-effects-grid input[type="checkbox"]:checked')].map((c) => c.value);
  const mode = $('st-sub-mode').value;
  try {
    await api('/api/desktop/remotion/style', {
      method: 'POST',
      body: JSON.stringify({
        patch: {
          format: $('st-format').value,
          look: $('st-look').value,
          couleur,
          texteSurCouleur: contrastOnHex(couleur),
          coupes: $('st-coupes').value,
          zooms: $('st-zooms').value,
          sons: $('st-sons').value,
          effets,
          sousTitres: {
            mode,
            police: $('st-sub-font').value,
            maxMots: Number($('st-sub-max').value) || 3,
            position: Number($('st-sub-pos').value) || 0.78,
            majuscules: mode === 'karaoke',
          },
        },
      }),
    });
    $('st-msg').textContent = 'Style enregistré dans remotion/style.json.';
    toast('Style de montage enregistré.');
  } catch (err) {
    $('st-msg').textContent = err.message;
  }
});

async function installWhisperModel(modele) {
  $('st-msg').textContent = `Installation du modèle Whisper « ${modele} » en cours…`;
  try {
    await api('/api/desktop/remotion/whisper-model', {
      method: 'POST',
      body: JSON.stringify({ modele }),
    });
    toast(`Modèle Whisper ${modele} en cours d'installation en arrière-plan.`);
  } catch (err) {
    $('st-msg').textContent = err.message;
  }
}

$('st-whisper-small')?.addEventListener('click', () => installWhisperModel('small'));
$('st-whisper-large')?.addEventListener('click', () => installWhisperModel('large-v3-turbo'));

// ─── VISUELS & CARROUSELS AMÉLIORÉS ─────────────────────────────────────────
async function refreshVisualPhotos(selectName = '') {
  const assets = await api('/api/desktop/assets');
  state.assets = assets;
  $('g-avatar').innerHTML = ['<option value="">(avatar par défaut)</option>', ...assets.detoures.map((p) => `<option value="${escHtml(p)}">${escHtml(p)}</option>`)].join('');
  if (selectName) $('g-avatar').value = selectName;
}

$('g-import-photo')?.addEventListener('click', async () => {
  const picked = await desktop.pickImages();
  if (!picked?.length) return;
  try {
    const r = await api('/api/desktop/visuals/import-photo', {
      method: 'POST',
      body: JSON.stringify({ path: picked[0] }),
    });
    await refreshVisualPhotos(r.name);
    $('g-msg').textContent = `Photo importée : ${r.name}`;
  } catch (err) {
    $('g-msg').textContent = err.message;
  }
});

$('g-from-video')?.addEventListener('click', async () => {
  const slug = state.selectedSlug || state.projects[0]?.slug;
  if (!slug) return ($('g-msg').textContent = 'Créez d\'abord un projet vidéo.');
  $('g-msg').textContent = `Extraction d'une image HD depuis « ${slug} »…`;
  try {
    const r = await api(`/api/desktop/projects/${slug}/extract-frame?sec=2.0`, { method: 'POST' });
    await refreshVisualPhotos(r.name);
    $('g-platform').value = 'youtube_thumb';
    $('g-msg').textContent = `Image extraite (${r.name}) et format Miniature YouTube 16:9 sélectionné.`;
  } catch (err) {
    $('g-msg').textContent = err.message;
  }
});

$('c-from-video')?.addEventListener('click', async () => {
  const slug = state.selectedSlug || state.projects[0]?.slug;
  if (!slug) return ($('c-msg').textContent = 'Créez et préparez d\'abord un projet vidéo.');
  const theme = $('c-theme')?.value || 'editorial_clair';
  $('c-msg').textContent = `Transformation de « ${slug} » en carrousel (${theme})…`;
  try {
    const res = await api(`/api/desktop/projects/${slug}/to-carousel`, {
      method: 'POST',
      body: JSON.stringify({ theme }),
    });
    $('c-prefix').value = res.prefix || `${slug}-carrousel`;
    $('c-spec').value = JSON.stringify(res.spec, null, 2);
    // Bascule sur l'onglet JSON pour visualiser et rendre en 1 clic
    document.querySelectorAll('#c-mode-tabs .subtab').forEach((b) => b.classList.toggle('active', b.dataset.cmode === 'json'));
    $('c-builder-pane')?.classList.add('hidden');
    $('c-json-pane')?.classList.remove('hidden');
    $('c-msg').textContent = `Carrousel 5 slides généré (${res.provider}). Cliquez sur « Générer Carrousel + PDF » !`;
  } catch (err) {
    $('c-msg').textContent = err.message;
  }
});


async function makeContactSheet() {
  if (!state.selectedSlug) return;
  $('v-create-msg').textContent = 'Génération de la planche de contrôle…';
  try {
    await api(`/api/desktop/projects/${state.selectedSlug}/contact-sheet`, { method: 'POST' });
    await loadProjectDetail(state.selectedSlug);
    $('v-create-msg').textContent = 'Planche de contrôle prête.';
  } catch (err) {
    $('v-create-msg').textContent = err.message;
  }
}

$('vd-gen-sheet').addEventListener('click', makeContactSheet);
$('vd-make-sheet').addEventListener('click', makeContactSheet);

$('vd-save-scenes').addEventListener('click', async () => {
  if (!state.selectedSlug) return;
  $('vd-scenes-msg').textContent = 'Test à sec…';
  try {
    const res = await api(`/api/desktop/projects/${state.selectedSlug}/scenes`, {
      method: 'POST',
      body: JSON.stringify({ scenes_code: $('vd-scenes-code').value, dry_run: true }),
    });
    $('vd-scenes-msg').textContent = res.dry_run_executed
      ? `OK (${res.graphics_count} habillages, ${res.sfx_count} sfx, ${res.duration}s)`
      : 'Enregistré.';
  } catch (err) {
    $('vd-scenes-msg').textContent = err.message;
  }
});

$('vd-delete').addEventListener('click', async () => {
  if (!state.selectedSlug) return;
  if (!confirm(`Supprimer le dossier vidéos/${state.selectedSlug} ?`)) return;
  await api(`/api/desktop/projects/${state.selectedSlug}`, { method: 'DELETE' });
  state.selectedSlug = null;
  await loadProjects();
});

async function pollJob() {
  if (!state.activeJobId) return;
  try {
    const job = await api(`/api/desktop/jobs/${state.activeJobId}`);
    const logBox = $('vd-logs');
    logBox.classList.remove('hidden');
    logBox.textContent = (job.logs || []).slice(-35).join('\n') || `En cours : ${job.current_step || 'démarrage…'}`;
    logBox.scrollTop = logBox.scrollHeight;
    $('home-activity').innerHTML = `<div class="aside-item"><strong>${escHtml(job.slug)}</strong><div class="muted">${escHtml(job.status)} · ${escHtml(job.current_step || 'en cours')}</div></div>`;
    if (job.status === 'done' || job.status === 'error') {
      state.activeJobId = null;
      await loadProjects();
      if (job.status === 'done') proposerEtoile();
    }
  } catch {
    state.activeJobId = null;
  }
}
setInterval(pollJob, 2000);

// ─── VISUELS ────────────────────────────────────────────────────────────────
$('g-render').addEventListener('click', async () => {
  const title = $('g-title').value.trim();
  if (!title) return ($('g-msg').textContent = 'Entre un titre.');
  $('g-msg').textContent = 'Génération en cours…';
  const lines = $('g-cards').value.split('\n').map((s) => s.trim()).filter(Boolean);
  const layout = $('g-layout').value;
  const seriesNum = parseInt($('g-series-num').value, 10);
  try {
    const res = await api('/api/desktop/visuals', {
      method: 'POST',
      body: JSON.stringify({
        title,
        subtitle: $('g-subtitle').value.trim(),
        platform: $('g-platform').value,
        style_slug: $('g-style').value,
        layout,
        avatar_path: $('g-avatar').value || null,
        cards: layout === 'editorial' ? [] : lines.slice(0, 3),
        bubbles: layout === 'editorial' ? lines.slice(0, 2) : [],
        series: $('g-series').value.trim() || null,
        series_number: Number.isFinite(seriesNum) ? seriesNum : null,
        accent_color: $('g-accent').value.trim() || null,
        qr: $('g-qr').checked,
      }),
    });
    $('g-msg').textContent = `Visuel créé : ${res.file_path}`;
    showVisualPreview(res.file_path);
    await loadHistory();
  } catch (err) {
    $('g-msg').textContent = err.message;
  }
});

$('g-copy-brief').addEventListener('click', async () => {
  const brief = `Génère un visuel de publication via motivy_render_visual (MCP motivy) sur le sujet : "${$('g-title').value.trim() || 'À définir'}", style "${$('g-style').value}", format "${$('g-platform').value}".`;
  await desktop.copyText(brief);
  $('g-msg').textContent = 'Brief visuel copié pour Antigravity / Claude.';
});

function showVisualPreview(path) {
  state.lastVisualPath = path;
  const wrap = $('g-preview-wrap');
  wrap.innerHTML = '';
  const img = document.createElement('img');
  img.src = fileUrl(path);
  img.onclick = () => desktop.openPath(path);
  wrap.appendChild(img);
  const folderBtn = $('g-open-folder');
  folderBtn.classList.remove('hidden');
  folderBtn.onclick = () => desktop.showInFolder(path);
}

// ─── CARROUSEL ──────────────────────────────────────────────────────────────
function defaultSlides() {
  return [
    { tab: 'ACCUEIL', kicker: 'Retour de prod', title: 'Titre du carrousel', text: "Phrase d'accroche courte.", photo: 'main_menton.png', cta: 'Glisse' },
    { tab: 'CONSTAT', kicker: '01', title: 'Le vrai problème', text: 'Explication directe et concrète.', photo: 'suprise.png', cta: 'Glisse' },
    { tab: 'ACTION', kicker: 'Conclusion', title: "Passe à l'action", text: 'Écris-moi pour en discuter.', photo: 'validation.png', cta: 'Discutons' },
  ];
}

// Toute donnée insérée en HTML passe par ici (titres du radar, noms de projets, messages d'erreur...).
function escHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function builderToSpec() {
  const slides = state.carouselSlides;
  return {
    nav: slides.map((s) => (s.tab || 'SLIDE').toUpperCase()),
    handle: '',
    theme: $('c-theme').value || 'anthracite',
    slides: slides.map((s, idx) => ({
      tab: (s.tab || 'SLIDE').toUpperCase(),
      head: `<span class="kicker">${escHtml(s.kicker)}</span><div class="title ${idx > 0 ? 'md' : ''}">${escHtml(s.title)}</div>`,
      body: `<div class="card" style="top:${idx === 0 ? 740 : 480}px;width:540px"><p>${escHtml(s.text)}</p></div>`,
      photo: s.photo || 'main_menton.png',
      photo_x: 470,
      photo_h: 900,
      cta: s.cta || 'Glisse',
    })),
  };
}

function renderSlidesEditor() {
  const box = $('c-slides-editor');
  box.innerHTML = '';
  const photos = state.assets?.detoures || [];
  state.carouselSlides.forEach((s, idx) => {
    const card = document.createElement('div');
    card.className = 'slide-edit-card';
    card.innerHTML = `
      <div class="row" style="justify-content:space-between">
        <strong>Slide ${idx + 1}</strong>
        <button type="button" class="btn ghost" data-rm="${idx}">Supprimer</button>
      </div>
      <div class="row-3">
        <input data-k="tab" data-i="${idx}" placeholder="Onglet nav" value="${escHtml(s.tab)}" />
        <input data-k="kicker" data-i="${idx}" placeholder="Kicker" value="${escHtml(s.kicker)}" />
        <select data-k="photo" data-i="${idx}">
          ${photos.map((p) => `<option value="${escHtml(p)}" ${p === s.photo ? 'selected' : ''}>${escHtml(p)}</option>`).join('')}
        </select>
      </div>
      <input data-k="title" data-i="${idx}" placeholder="Titre de la slide" value="${escHtml(s.title)}" />
      <textarea data-k="text" data-i="${idx}" rows="2" placeholder="Texte de la carte">${escHtml(s.text)}</textarea>
    `;
    box.appendChild(card);
  });

  box.querySelectorAll('input, textarea, select').forEach((el) => {
    el.addEventListener('input', () => {
      state.carouselSlides[Number(el.dataset.i)][el.dataset.k] = el.value;
      $('c-spec').value = JSON.stringify(builderToSpec(), null, 2);
    });
  });
  box.querySelectorAll('[data-rm]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.carouselSlides.length <= 1) return;
      state.carouselSlides.splice(Number(btn.dataset.rm), 1);
      renderSlidesEditor();
      $('c-spec').value = JSON.stringify(builderToSpec(), null, 2);
    });
  });
}

$('c-add-slide').addEventListener('click', () => {
  state.carouselSlides.push({ tab: `ÉTAPE ${state.carouselSlides.length}`, kicker: '02', title: 'Nouvelle slide', text: 'Contenu.', photo: 'serieux.png', cta: 'Glisse' });
  renderSlidesEditor();
  $('c-spec').value = JSON.stringify(builderToSpec(), null, 2);
});

document.querySelectorAll('#c-mode-tabs .subtab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#c-mode-tabs .subtab').forEach((b) => b.classList.toggle('active', b === btn));
    const isBuilder = btn.dataset.cmode === 'builder';
    $('c-builder-pane').classList.toggle('hidden', !isBuilder);
    $('c-json-pane').classList.toggle('hidden', isBuilder);
  });
});

$('c-render').addEventListener('click', async () => {
  $('c-msg').textContent = 'Rendu panoramique en cours (Playwright)…';
  try {
    const spec = JSON.parse($('c-spec').value);
    spec.theme = $('c-theme').value;
    const res = await api('/api/desktop/carousels', {
      method: 'POST',
      body: JSON.stringify({ spec, prefix: $('c-prefix').value.trim() || null }),
    });
    state.lastCarousel = res;
    $('c-msg').textContent = `Carrousel généré (${res.slides.length} slides).`;
    renderCarouselPreview(res);
    await loadHistory();
  } catch (err) {
    $('c-msg').textContent = err.message;
  }
});

$('c-copy-brief').addEventListener('click', async () => {
  const brief = `Crée et génère un carrousel panoramique continu via motivy_render_carousel (MCP motivy) avec le thème "${$('c-theme').value}" (consulte motivy_get_rules et motivy_list_assets d'abord).`;
  await desktop.copyText(brief);
  $('c-msg').textContent = 'Brief carrousel copié pour Antigravity / Claude.';
});

function renderCarouselPreview(res) {
  state.lastCarousel = res;
  const box = $('c-slides');
  box.innerHTML = '';
  (res.slides || []).forEach((s) => {
    const img = document.createElement('img');
    img.src = fileUrl(s);
    img.onclick = () => desktop.openPath(s);
    box.appendChild(img);
  });
  const pdfBtn = $('c-open-pdf');
  const folderBtn = $('c-show-folder');
  if (res.pdf_path) {
    pdfBtn.classList.remove('hidden');
    pdfBtn.onclick = () => desktop.openPath(res.pdf_path);
    folderBtn.classList.remove('hidden');
    folderBtn.onclick = () => desktop.showInFolder(res.pdf_path);
  }
}

// ─── RADAR ──────────────────────────────────────────────────────────────────
async function loadRadar() {
  const box = $('r-list');
  const feed = $('home-radar-feed');
  box.innerHTML = '<span class="muted">Chargement du radar…</span>';
  try {
    state.radar = await api('/api/desktop/radar?limit=12');
    renderRadarList();
    feed.innerHTML = '';
    if (!state.radar.length) {
      feed.innerHTML = '<div class="muted">Aucune alerte traitée trouvée.</div>';
      return;
    }
    state.radar.slice(0, 4).forEach((it) => {
      const row = document.createElement('div');
      row.className = 'aside-item';
      row.innerHTML = `<strong>${escHtml(it.script_title || it.source_title)}</strong><div class="muted">${escHtml(it.creator)} · ${escHtml(it.platform)}</div>`;
      row.onclick = () => switchTab('radar');
      feed.appendChild(row);
    });
  } catch (err) {
    box.innerHTML = `<span class="muted">Erreur : ${escHtml(err.message)}</span>`;
  }
}

function renderRadarList() {
  const q = state.searchQuery;
  const items = state.radar.filter((it) => !q || `${it.creator} ${it.script_title} ${it.source_title}`.toLowerCase().includes(q));
  const box = $('r-list');
  box.innerHTML = '';
  if (!items.length) {
    box.innerHTML = '<span class="muted">Aucune alerte chargée ou correspondante.</span>';
    return;
  }
  items.forEach((it) => {
    const card = document.createElement('div');
    card.className = 'radar-card';
    card.innerHTML = `
      <div class="row" style="justify-content:space-between">
        <strong>${escHtml(it.creator || 'Créateur')} (${escHtml(it.platform)})</strong>
        <span class="pill-tag">#${escHtml(it.content_id || it.id)}</span>
      </div>
      <div><strong>${escHtml(it.script_title || it.source_title || 'Sans titre')}</strong></div>
      <div class="muted">${escHtml((it.concept_format || '').slice(0, 180))}</div>
    `;
    const actions = document.createElement('div');
    actions.className = 'actions';

    const toVideo = document.createElement('button');
    toVideo.className = 'btn primary';
    toVideo.textContent = 'Monter en vidéo';
    toVideo.onclick = () => {
      $('v-name').value = it.script_title || it.source_title || '';
      $('v-script').value = it.script_body || '';
      switchTab('video');
    };

    const toVisual = document.createElement('button');
    toVisual.className = 'btn secondary';
    toVisual.textContent = 'Créer visuel';
    toVisual.onclick = () => {
      $('g-title').value = it.script_title || '';
      $('g-subtitle').value = it.concept_format || '';
      switchTab('visual');
    };

    const copyScript = document.createElement('button');
    copyScript.className = 'btn ghost';
    copyScript.textContent = 'Copier script';
    copyScript.onclick = () => desktop.copyText(it.script_body || '');

    actions.append(toVideo, toVisual, copyScript);
    card.appendChild(actions);
    box.appendChild(card);
  });
}

$('r-refresh').addEventListener('click', loadRadar);
$('home-load-radar').addEventListener('click', loadRadar);

// ─── REGLAGES & MCP ─────────────────────────────────────────────────────────
function renderSettings() {
  if (!state.diag) return;
  $('s-groq-badge').textContent = state.diag.groq_configured ? 'Groq API OK' : 'Groq non configuré';
  $('s-mcp-json').value = JSON.stringify({ mcpServers: state.diag.mcp_config_snippet }, null, 2);
  $('s-rules').textContent = [state.diag.rules?.guide_profil, state.diag.rules?.video_rules].filter(Boolean).join('\n\n────────────────────────\n\n') || 'Aucune règle trouvée.';
  $('s-open-videos').onclick = () => desktop.openPath(state.diag.videos_dir);
  $('s-open-outputs').onclick = () => desktop.openPath(state.diag.outputs_dir);
  afficherIA('.ia-etat').catch(() => {});
}

$('s-copy-mcp').addEventListener('click', async () => {
  await desktop.copyText($('s-mcp-json').value);
  $('s-msg').textContent = 'Configuration MCP copiée.';
});

// ─── INIT & SSE TEMPS REEL ──────────────────────────────────────────────────
async function loadHistory() {
  const items = await api('/api/desktop/history');
  state.history = items;
  renderHome();

  const strip = $('g-history');
  strip.innerHTML = '';
  const visuals = items.filter((i) => i.type === 'visual' && i.file_path);
  if (visuals.length && !state.lastVisualPath) {
    showVisualPreview(visuals[0].file_path);
  }
  visuals.slice(0, 12).forEach((v) => {
    const img = document.createElement('img');
    img.className = 'history-thumb';
    img.src = fileUrl(v.file_path);
    img.title = v.title;
    img.onclick = () => showVisualPreview(v.file_path);
    strip.appendChild(img);
  });

  const cStrip = $('c-history');
  cStrip.innerHTML = '';
  const carousels = items.filter((i) => i.type === 'carousel' && i.slides?.length);
  if (carousels.length && !state.lastCarousel) {
    renderCarouselPreview(carousels[0]);
  }
  carousels.slice(0, 10).forEach((c) => {
    const img = document.createElement('img');
    img.className = 'history-thumb';
    img.src = fileUrl(c.slides[0]);
    img.title = c.id;
    img.onclick = () => renderCarouselPreview(c);
    cStrip.appendChild(img);
  });
}

async function connectEvents() {
  await ensureToken();
  const es = new EventSource(`${API}/api/desktop/events?token=${encodeURIComponent(TOKEN)}`);
  es.onmessage = async (ev) => {
    try {
      const msg = JSON.parse(ev.data);
      $('home-activity').innerHTML = `<div class="aside-item"><strong>${escHtml(msg.type)}</strong><div class="muted">${new Date().toLocaleTimeString('fr-FR')}</div></div>`;
      if (msg.type === 'visual_rendered' && msg.payload?.file_path) {
        showVisualPreview(msg.payload.file_path);
        await loadHistory();
      } else if (msg.type === 'fichier_recu' && msg.payload?.path) {
        await addVideoPaths([msg.payload.path]);
        $('v-create-msg').textContent = `Reçu de l'iPhone : ${msg.payload.path.split(/[\\/]/).pop()}`;
      } else if (msg.type === 'carousel_rendered') {
        state.lastCarousel = null;
        await loadHistory();
      } else if (msg.type.startsWith('project_') || msg.type.startsWith('job_')) {
        await loadProjects();
      }
    } catch {}
  };
}

async function boot() {
  try {
    const [assets, diag] = await Promise.all([
      api('/api/desktop/assets'),
      api('/api/desktop/diagnostics'),
    ]);
    state.assets = assets;
    state.diag = diag;

    $('hero-date').textContent = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    $('g-style').innerHTML = assets.graphic_styles.map((s) => `<option value="${escHtml(s)}" ${s === 'editorial_paper' ? 'selected' : ''}>${escHtml(s)}</option>`).join('');
    $('g-avatar').innerHTML = ['<option value="">(avatar par défaut)</option>', ...assets.detoures.map((p) => `<option value="${escHtml(p)}">${escHtml(p)}</option>`)].join('');
    $('c-theme').innerHTML = assets.carousel_themes.map((t) => `<option value="${escHtml(t)}" ${t === 'editorial_clair' ? 'selected' : ''}>${escHtml(t)}</option>`).join('');

    const avStrip = $('g-avatar-strip');
    avStrip.innerHTML = '';
    assets.detoures.forEach((p) => {
      const img = document.createElement('img');
      img.className = 'avatar-thumb';
      img.src = fileUrl(`${assets.detoures_dir}/${p}`);
      img.title = p;
      img.onclick = () => {
        $('g-avatar').value = p;
        avStrip.querySelectorAll('.avatar-thumb').forEach((x) => x.classList.toggle('selected', x === img));
      };
      avStrip.appendChild(img);
    });

    state.carouselSlides = defaultSlides();
    renderSlidesEditor();
    $('c-spec').value = JSON.stringify(builderToSpec(), null, 2);
    applyStyleMode('remotion');
    renderSettings();

    const pill = $('engine-status');
    pill.classList.add('ok');
    pill.querySelector('span:last-child').textContent = 'Moteur local prêt';

    await Promise.all([loadProjects(), loadHistory(), loadMediaLibrary(), loadVisualStyleEditor(), loadDesignsAndGallery()]);
    connectEvents();
    ouvrirAccueil(false).catch(() => {});
    afficherPremiersPas();
    verifierMiseAJour();
  } catch {
    const pill = $('engine-status');
    pill.querySelector('span:last-child').textContent = 'Démarrage moteur…';
    setTimeout(boot, 800);
  }
}

/* ---------- Accueil : configuration du premier lancement (et « Mon profil ») ---------- */
const NOUVEAU_PROFIL = '__nouveau__';

async function ouvrirAccueil(force = false) {
  const r = await api('/api/desktop/config');
  state.config = r;
  majIdentite(r.config);
  if (r.accueil_fait && !force) return;
  const c = r.config;
  $('a-nom').value = c.nom || '';
  $('a-signature').value = c.signature || '';
  $('a-dossier').value = c.dossier_reception || '';
  $('a-leger').checked = !!c.leger;
  const opts = r.profils.map((p) => `<option value="${escHtml(p)}" ${p === c.profil ? 'selected' : ''}>Profil existant : ${escHtml(p)}</option>`);
  $('a-profil-choix').innerHTML = `<option value="${NOUVEAU_PROFIL}" ${c.profil ? '' : 'selected'}>Créer mon profil</option>` + opts.join('');
  basculerNouveauProfil();
  document.querySelectorAll('#accueil .etat').forEach((e) => {
    e.textContent = r.secrets[e.dataset.cle] ? 'Déjà enregistrée' : '';
  });
  $('accueil-etape').textContent = r.accueil_fait ? 'Mon profil' : 'Bienvenue';
  $('accueil-plus-tard').textContent = r.accueil_fait ? 'Fermer' : 'Plus tard';
  $('accueil').classList.remove('hidden');
  afficherIA('.ia-etat').catch(() => {});
  $('a-nom').focus();
}

function basculerNouveauProfil() {
  $('a-profil-nouveau').classList.toggle('hidden', $('a-profil-choix').value !== NOUVEAU_PROFIL);
}

function majIdentite(c) {
  const nom = (c && c.nom) || '';
  $('hero-titre').textContent = nom ? `Bonjour, ${nom}` : 'Tableau de bord';
  document.querySelector('.user-name').textContent = nom || 'Mon profil';
  document.querySelector('.user-role').textContent = (c && c.signature) || (c && c.profil ? `Style ${c.profil}` : 'Atelier local');
  const initEl = $('user-avatar-initials');
  if (initEl) {
    const parts = (nom || 'M').trim().split(/\s+/);
    initEl.textContent = (parts.length > 1 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)).toUpperCase();
  }
}

async function enregistrerAccueil(ev) {
  ev.preventDefault();
  const msg = $('accueil-msg');
  msg.textContent = 'Enregistrement…';
  try {
    const nom = $('a-nom').value.trim();
    let profil = $('a-profil-choix').value;
    if (profil === NOUVEAU_PROFIL) {
      const r = await api('/api/desktop/profils', {
        method: 'POST',
        body: JSON.stringify({
          nom,
          profil: {
            nom,
            signature: $('a-signature').value.trim(),
            couleurs: { principale: $('a-couleur').value, accent: $('a-accent').value, fond: '#ffffff', sombre: '#0a0a0a', halo: 'rgba(255,255,255,.06)' },
            sous_titres: { style: $('a-soustitres').value, y: null },
          },
        }),
      });
      profil = r.nom;
    }
    await api('/api/desktop/config', {
      method: 'POST',
      body: JSON.stringify({ nom, signature: $('a-signature').value.trim(), profil, dossier_reception: $('a-dossier').value.trim(), leger: $('a-leger').checked }),
    });
    for (const [champ, cle] of [
      ['a-gemini', 'gemini'],
      ['a-anthropic', 'anthropic'],
      ['a-discord', 'discord_webhook'],
      ['a-pixabay', 'pixabay'],
      ['a-groq', 'groq'],
    ]) {
      const el = $(champ);
      if (!el) continue;
      const v = el.value.trim();
      if (v) await api('/api/desktop/secret', { method: 'POST', body: JSON.stringify({ nom: cle, valeur: v }) });
      el.value = '';
    }
    $('accueil').classList.add('hidden');
    await ouvrirAccueil(false);
    afficherPremiersPas();
    toast('Profil enregistré. Ouvre Claude Code ou Antigravity et dis : « monte ma vidéo avec Motivy ».');
  } catch (e) {
    msg.textContent = `Impossible d'enregistrer : ${e.message || e}`;
  }
}

$('accueil-form').addEventListener('submit', enregistrerAccueil);
$('a-profil-choix').addEventListener('change', basculerNouveauProfil);
$('accueil-plus-tard').addEventListener('click', () => $('accueil').classList.add('hidden'));
document.querySelector('.user-pill').addEventListener('click', () => ouvrirAccueil(true));
document.querySelector('.user-pill').title = 'Mon profil et mes réglages';

function toast(message) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = message;
  t.classList.add('visible');
  clearTimeout(t._minuterie);
  t._minuterie = setTimeout(() => t.classList.remove('visible'), 6000);
}

/* ---------- Ton IA : branchement, premiers pas, réglages lisibles ---------- */
function ligneIA(nom, e) {
  const ok = e.installe && e.branche;
  const etat = !e.installe ? 'pas installé' : e.branche ? (e.skill ? 'branché' : 'branché (skill manquant)') : 'installé, pas encore branché';
  return `<div class="ia-ligne"><span class="voyant ${ok ? 'vert' : e.installe ? 'orange' : 'gris'}"></span><strong>${nom}</strong><span class="muted">${etat}</span></div>`;
}

async function afficherIA(cible) {
  const r = await api('/api/desktop/ia');
  state.ia = r;
  const html = ligneIA('Claude Code', r.claude) + ligneIA('Antigravity', r.antigravity);
  document.querySelectorAll(cible).forEach((el) => { el.innerHTML = html; });
  const aucun = !r.claude.installe && !r.antigravity.installe;
  document.querySelectorAll('.ia-aide').forEach((el) => {
    el.textContent = aucun
      ? 'Installe Claude Code (abonnement Claude) ou Antigravity (compte Google), puis clique sur « Brancher Motivy ».'
      : 'Une fois branché, redémarre ton IA puis dis-lui la phrase ci-dessous.';
  });
  return r;
}

async function brancherIA(bouton) {
  bouton.disabled = true;
  try {
    await api('/api/desktop/ia/brancher', { method: 'POST' });
    await afficherIA('.ia-etat');
    toast('Motivy est branché. Redémarre Claude Code ou Antigravity pour qu\'il voie les outils Motivy.');
  } catch (e) {
    toast(`Branchement impossible : ${e.message || e}`);
  } finally {
    bouton.disabled = false;
  }
}

async function copierPhrase() {
  const phrase = state.ia?.phrase || 'Monte la vidéo que je viens d\'envoyer avec Motivy. Voici mon script : ';
  try { await (desktop?.copyText ? desktop.copyText(phrase) : navigator.clipboard.writeText(phrase)); toast('Phrase copiée : colle-la dans ton IA avec ton script.'); }
  catch { toast(phrase); }
}

async function afficherPremiersPas() {
  try {
    const p = await api('/api/desktop/progression');
    const etapes = [
      ['profil', 'Ton profil', 'Ton nom et ton style', () => ouvrirAccueil(true)],
      ['video', 'Ta vidéo', 'Envoie-la depuis ton téléphone', () => { document.querySelector('.nav-item[data-tab="video"]').click(); }],
      ['montage', 'Ton montage', 'Demande-le à ton IA', copierPhrase],
    ];
    const box = $('premiers-pas');
    box.classList.toggle('hidden', p.profil && p.video && p.montage);
    box.querySelector('.pp-liste').innerHTML = etapes.map(([k, t, d], i) => `
      <button type="button" class="pp-etape ${p[k] ? 'fait' : ''}" data-i="${i}">
        <span class="pp-num">${p[k] ? '✓' : i + 1}</span><span><strong>${t}</strong><br><span class="muted">${d}</span></span>
      </button>`).join('');
    box.querySelectorAll('.pp-etape').forEach((b) => { b.onclick = etapes[+b.dataset.i][3]; });
  } catch { /* serveur pas encore prêt */ }
}

document.querySelectorAll('.ia-brancher').forEach((b) => b.addEventListener('click', () => brancherIA(b)));
document.querySelectorAll('.ia-copier').forEach((b) => b.addEventListener('click', copierPhrase));

$('s-profil')?.addEventListener('click', () => ouvrirAccueil(true));

/* ---------- Mises à jour ---------- */
async function verifierMiseAJour() {
  try {
    const v = await api('/api/desktop/version');
    state.version = v;
    document.querySelectorAll('.version-app').forEach((e) => { e.textContent = `Motivy ${v.version}`; });
    let ignoree = '';
    try { ignoree = localStorage.getItem('motivy-maj-ignoree') || ''; } catch { /* rien */ }
    if (!v.nouvelle || ignoree === v.derniere) return;
    $('maj-titre').textContent = `Motivy ${v.derniere} est disponible (tu as la ${v.version})`;
    const resume = (v.notes || '').split(/\r?\n/).map((l) => l.replace(/^[#*\-\s]+/, '').trim()).filter(Boolean).slice(0, 3).join(' · ');
    $('maj-notes').textContent = resume;
    $('maj-voir').onclick = (e) => { e.preventDefault(); if (v.url) desktop?.openExternal ? desktop.openExternal(v.url) : window.open(v.url); };
    $('maj').classList.remove('hidden');
  } catch { /* hors ligne : on réessaiera au prochain lancement */ }
}
$('maj-lancer').addEventListener('click', async () => {
  try { await api('/api/desktop/mettre-a-jour', { method: 'POST' }); toast('Mise à jour lancée dans une fenêtre à part. Relance Motivy quand elle est finie.'); }
  catch (e) { toast(`Mise à jour impossible : ${e.message || e}`); }
});
$('maj-plus-tard').addEventListener('click', () => {
  try { localStorage.setItem('motivy-maj-ignoree', state.version?.derniere || ''); } catch { /* rien */ }
  $('maj').classList.add('hidden');
});

/* ---------- Étoile GitHub : proposée une seule fois, après le premier montage réussi ---------- */
const DEPOT = 'https://github.com/rogerfarolix/motivy-studio';
function ouvrirDepot(e) {
  e?.preventDefault();
  if (desktop?.openExternal) desktop.openExternal(DEPOT); else window.open(DEPOT);
}
function etoileDejaProposee() {
  try { return localStorage.getItem('motivy-etoile') === 'vue'; } catch { return true; }
}
function fermerEtoile() {
  try { localStorage.setItem('motivy-etoile', 'vue'); } catch { /* rien */ }
  $('etoile').classList.add('hidden');
}
function proposerEtoile() {
  if (!etoileDejaProposee()) $('etoile').classList.remove('hidden');
}
$('etoile-donner').addEventListener('click', () => { ouvrirDepot(); fermerEtoile(); });
$('etoile-plus-tard').addEventListener('click', fermerEtoile);
$('lien-etoile').addEventListener('click', ouvrirDepot);

// ─── DESIGNS ENTRAÎNÉS, GALERIE B-ROLLS & STUDIO MOTION SANS VISAGE ──────────
state.designs = { facecam: [], motion: [], active_facecam: 'konate-pro', rendered_motions: [] };
state.brolls = [];
state.flags = [];
state.selectedMotionDesign = 'liquid-glass';
state.selectedMotionBrolls = new Set();

async function loadDesignsAndGallery() {
  try {
    const [designs, brollsRes, flagsRes] = await Promise.all([
      api('/api/desktop/designs'),
      api('/api/desktop/brolls'),
      api('/api/desktop/flags'),
    ]);
    state.designs = designs;
    state.brolls = brollsRes.brolls || [];
    state.flags = flagsRes.flags || [];
    renderFacecamPresetStrip();
    renderDesignGalleries();
    renderBrollsVisualGrid();
    renderFlagsGrid();
    renderMotionStudioControls();
    renderSystemDiagnostics();
  } catch { /* non bloquant au démarrage */ }
}

function renderFacecamPresetStrip() {
  const strip = $('v-design-presets');
  if (!strip) return;
  const list = state.designs.facecam || [];
  strip.innerHTML = '';
  list.forEach((d) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `preset-chip ${d.id === state.designs.active_facecam ? 'active' : ''}`;
    const dotColor = (d.palette && d.palette[0]) || '#E2B93B';
    btn.innerHTML = `<span class="preset-dot" style="background:${escHtml(dotColor)}"></span><span>${escHtml(d.nom)}</span>`;
    btn.title = d.description || '';
    btn.onclick = () => applyFacecamDesign(d.id);
    strip.appendChild(btn);
  });
}

async function applyFacecamDesign(designId) {
  try {
    const res = await api('/api/desktop/designs/apply', {
      method: 'POST',
      body: JSON.stringify({ design_id: designId }),
    });
    state.designs.active_facecam = designId;
    renderFacecamPresetStrip();
    renderDesignGalleries();
    await loadVisualStyleEditor();
    toast(`Style face caméra activé : ${res.design?.nom || designId}`);
  } catch (e) {
    toast(`Impossible d'activer ce style : ${e.message || e}`);
  }
}

function makeDesignCard(d, isActive, ctaLabel, onClick) {
  const card = document.createElement('div');
  card.className = `design-card ${isActive ? 'active' : ''}`;
  const dots = (d.palette || []).map((c) => `<i style="background:${escHtml(c)}"></i>`).join('');
  card.innerHTML = `
    <div class="design-thumb">
      <img src="./${escHtml(d.preview || '')}" alt="${escHtml(d.nom)}" />
      ${d.badge ? `<span class="design-badge">${escHtml(d.badge)}</span>` : ''}
    </div>
    <div class="design-body">
      <h3>${escHtml(d.nom)}</h3>
      <p>${escHtml(d.description || '')}</p>
      <div class="design-foot">
        <div class="palette-dots">${dots}</div>
        <span class="pill-tag">${isActive ? 'Actif' : escHtml(ctaLabel)}</span>
      </div>
    </div>
  `;
  card.onclick = onClick;
  return card;
}

function renderDesignGalleries() {
  const fcBox = $('lib-facecam-designs');
  if (fcBox) {
    fcBox.innerHTML = '';
    (state.designs.facecam || []).forEach((d) => {
      fcBox.appendChild(
        makeDesignCard(d, d.id === state.designs.active_facecam, 'Activer', () => applyFacecamDesign(d.id)),
      );
    });
  }
  const mBox = $('lib-motion-designs');
  if (mBox) {
    mBox.innerHTML = '';
    (state.designs.motion || []).forEach((d) => {
      mBox.appendChild(
        makeDesignCard(d, d.id === state.selectedMotionDesign, 'Utiliser', () => {
          state.selectedMotionDesign = d.id;
          renderDesignGalleries();
          renderMotionStudioControls();
          switchTab('motion');
        }),
      );
    });
  }
}

function renderBrollsVisualGrid() {
  const box = $('m-brolls-visual');
  if (!box) return;
  box.innerHTML = '';
  if (!state.brolls.length) {
    box.innerHTML = '<div class="muted">Aucun B-roll installé. Cliquez sur « Télécharger B-rolls gratuits » ou « + B-Roll ».</div>';
    return;
  }
  state.brolls.forEach((b) => {
    const card = document.createElement('div');
    card.className = 'broll-card';
    card.innerHTML = `
      <div class="broll-thumb">
        ${b.thumb ? `<img src="${fileUrl(b.thumb)}" alt="${escHtml(b.name)}" />` : ''}
        <span class="broll-play-tag">▶ ${b.size_mb} Mo</span>
      </div>
      <div class="broll-meta">
        <strong>${escHtml(b.name)}</strong>
        <span class="muted">${escHtml(b.source)}</span>
      </div>
    `;
    card.onclick = () => {
      const wrap = $('m-broll-preview-wrap');
      const video = $('m-broll-player');
      $('m-broll-preview-title').textContent = `Aperçu B-Roll : ${b.filename}`;
      video.src = fileUrl(b.path);
      wrap.classList.remove('hidden');
      video.play().catch(() => {});
    };
    box.appendChild(card);
  });
}

function renderFlagsGrid() {
  const box = $('m-flags-grid');
  if (!box) return;
  box.innerHTML = (state.flags || [])
    .map((f) => `<span class="flag-chip"><span class="flag-code">${escHtml(f.code)}</span>${escHtml(f.nom)}</span>`)
    .join('');
}

function renderMotionStudioControls() {
  const picker = $('mf-design-picker');
  if (picker) {
    picker.innerHTML = '';
    (state.designs.motion || []).forEach((d) => {
      picker.appendChild(
        makeDesignCard(d, d.id === state.selectedMotionDesign, 'Choisir', () => {
          state.selectedMotionDesign = d.id;
          if (d.voixDefaut && $('mf-voice')) $('mf-voice').value = d.voixDefaut;
          renderMotionStudioControls();
          renderDesignGalleries();
        }),
      );
    });
  }

  const bp = $('mf-broll-picker');
  if (bp) {
    bp.innerHTML = '';
    state.brolls.forEach((b) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      const active = state.selectedMotionBrolls.has(b.rel);
      chip.className = `broll-pick-chip ${active ? 'active' : ''}`;
      chip.textContent = b.name;
      chip.onclick = () => {
        if (state.selectedMotionBrolls.has(b.rel)) state.selectedMotionBrolls.delete(b.rel);
        else state.selectedMotionBrolls.add(b.rel);
        renderMotionStudioControls();
      };
      bp.appendChild(chip);
    });
  }

  const rList = $('mf-rendered-list');
  if (rList) {
    const items = state.designs.rendered_motions || [];
    rList.innerHTML = '';
    if (!items.length) {
      rList.innerHTML = '<div class="muted">Aucune vidéo Motion Design rendue pour le moment.</div>';
    } else {
      items.forEach((v) => {
        const row = document.createElement('div');
        row.className = 'rendered-motion-item';
        row.innerHTML = `<div style="min-width:0"><strong style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(v.name)}</strong><span class="muted">${v.size_mb} Mo · MP4 HD</span></div>`;
        const playBtn = document.createElement('button');
        playBtn.type = 'button';
        playBtn.className = 'btn secondary';
        playBtn.textContent = 'Voir';
        playBtn.onclick = () => {
          $('motion-job-card').classList.remove('hidden');
          $('motion-job-title').textContent = v.name;
          $('motion-job-status').textContent = 'Prêt';
          $('motion-job-logs').textContent = v.path;
          $('motion-player').src = fileUrl(v.path);
          $('motion-player-wrap').classList.remove('hidden');
          $('motion-open-mp4').onclick = () => desktop.openPath(v.path);
        };
        row.appendChild(playBtn);
        rList.appendChild(row);
      });
    }
  }
}

async function renderSystemDiagnostics() {
  const box = $('s-diag-grid');
  if (!box) return;
  try {
    const [rem, dir] = await Promise.all([
      api('/api/desktop/remotion/info'),
      api('/api/desktop/director/status'),
    ]);
    const checks = [
      { label: 'Moteur Remotion', ok: !!rem.installed, val: rem.installed ? 'Installé' : 'À installer' },
      { label: 'Navigateur rendu', ok: !!rem.browser, val: rem.browser ? 'Chrome/Edge OK' : 'Auto' },
      { label: 'Whisper local', ok: !!rem.whisper?.installed, val: rem.whisper?.installed ? rem.whisper.model : 'Manquant' },
      { label: 'B-Rolls cinéma', ok: (state.brolls || []).length > 0, val: `${(state.brolls || []).length} clips` },
      { label: 'Bruitages SFX', ok: (rem.sfx_count || 0) > 0, val: `${rem.sfx_count || 0} sons` },
      { label: 'Montage auto IA', ok: !!dir.ready, val: dir.active ? dir.active : 'Optionnel' },
    ];
    box.innerHTML = checks
      .map((c) => `<div class="diag-pill ${c.ok ? 'ok' : 'warn'}"><span>${escHtml(c.label)}</span><strong>${escHtml(c.val)}</strong></div>`)
      .join('');
  } catch {}
}

// Sous-onglets Designs & Médias
document.querySelectorAll('#media-subtabs .subtab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#media-subtabs .subtab').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('#panel-media .subpanel').forEach((p) => p.classList.toggle('active', p.id === `msub-${btn.dataset.msub}`));
  });
});

$('m-broll-preview-close')?.addEventListener('click', () => {
  const v = $('m-broll-player');
  if (v) v.pause();
  $('m-broll-preview-wrap')?.classList.add('hidden');
});

$('m-fetch-brolls')?.addEventListener('click', async () => {
  $('m-msg').textContent = 'Téléchargement des B-rolls gratuits en cours…';
  try {
    const job = await api('/api/desktop/brolls/fetch-stock', { method: 'POST' });
    const poll = setInterval(async () => {
      const j = await api(`/api/desktop/jobs/${job.job_id}`);
      $('m-msg').textContent = (j.logs || []).slice(-1)[0] || 'Téléchargement…';
      if (j.status !== 'running') {
        clearInterval(poll);
        await loadDesignsAndGallery();
        await loadMediaLibrary();
        $('m-msg').textContent = j.status === 'done' ? 'B-rolls cinéma installés et prêts.' : `Erreur : ${j.error}`;
      }
    }, 1500);
  } catch (e) {
    $('m-msg').textContent = `Erreur : ${e.message || e}`;
  }
});

$('mf-fill-example')?.addEventListener('click', () => {
  $('mf-title').value = 'Pourquoi une vidéo claire convertit 3× plus';
  $('mf-script').value =
    "Vous avez 3 secondes pour capter l'attention sur les réseaux. " +
    "Plus de 85 % des spectateurs quittent si le message est flou. " +
    "Au Bénin comme en France, les marques qui investissent dans le Motion Design multiplient leur engagement par 3. " +
    "Structure simple : accroche visuelle, preuve chiffrée, appel à l'action clair. " +
    "Transformez vos idées en vidéos claires, fluides et mémorables.";
});

async function launchFacelessStudio(previewOnly) {
  const title = $('mf-title').value.trim() || 'Ma vidéo Motion Design';
  const script = $('mf-script').value.trim();
  if (!script) {
    $('mf-msg').textContent = 'Écrivez un script (ou cliquez sur « Remplir un exemple »).';
    return;
  }
  $('mf-msg').textContent = previewOnly ? 'Génération des aperçus…' : 'Génération voix off + scènes + rendu HD…';
  $('motion-job-card').classList.remove('hidden');
  $('motion-job-title').textContent = `${title} (${state.selectedMotionDesign})`;
  $('motion-job-status').textContent = 'En cours…';
  $('motion-job-logs').textContent = '▶ Préparation de la voix off et des scènes…';
  try {
    const job = await api('/api/desktop/motion/create', {
      method: 'POST',
      body: JSON.stringify({
        title,
        script,
        design_id: state.selectedMotionDesign,
        voice: $('mf-voice').value,
        format: $('mf-format').value,
        brolls: Array.from(state.selectedMotionBrolls),
        preview_only: previewOnly,
      }),
    });
    const poll = setInterval(async () => {
      const j = await api(`/api/desktop/jobs/${job.job_id}`);
      $('motion-job-logs').textContent = (j.logs || []).join('\n');
      $('motion-job-status').textContent = j.status === 'done' ? 'Terminé' : j.status === 'error' ? 'Erreur' : 'En cours…';
      if (j.status !== 'running') {
        clearInterval(poll);
        await loadDesignsAndGallery();
        if (j.status === 'done' && j.result?.video) {
          $('mf-msg').textContent = 'Vidéo Motion Design prête !';
          $('motion-player').src = fileUrl(j.result.video);
          $('motion-player-wrap').classList.remove('hidden');
          $('motion-open-mp4').onclick = () => desktop.openPath(j.result.video);
        } else if (j.status === 'done') {
          $('mf-msg').textContent = `${(j.result?.previews || []).length} aperçus générés.`;
        } else {
          $('mf-msg').textContent = `Erreur : ${j.error}`;
        }
      }
    }, 1800);
  } catch (e) {
    $('mf-msg').textContent = `Erreur : ${e.message || e}`;
  }
}

$('mf-create-hd')?.addEventListener('click', () => launchFacelessStudio(false));
$('mf-create-preview')?.addEventListener('click', () => launchFacelessStudio(true));
$('mf-refresh-rendered')?.addEventListener('click', loadDesignsAndGallery);

boot();
