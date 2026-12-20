import { escapeHTML, highlightCode, copyTextToClipboard, emitToast } from './markdown-renderer.js';

const TOOL_IDS = ['chmod', 'crontab', 'tar', 'systemd', 'ssh'];
const grid = document.getElementById('toolsGrid');
const tabs = document.querySelectorAll('[data-tool-tab]');

function setCodeOutput(id, rawText, lang) {
  const el = document.getElementById(id);
  if (!el) return;
  el.dataset.raw = rawText;
  el.innerHTML = highlightCode(escapeHTML(rawText), lang);
}

// ─── Tool Tab Filtering & Deep-Link Hash Support ───
function setActiveTool(tabId, updateHash = false) {
  const valid = tabId === 'all' || TOOL_IDS.includes(tabId) ? tabId : 'all';
  tabs.forEach(btn => {
    const active = btn.getAttribute('data-tool-tab') === valid;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  if (grid) grid.classList.toggle('single-tool', valid !== 'all');
  TOOL_IDS.forEach(id => {
    const card = document.getElementById(id);
    if (card) card.hidden = valid !== 'all' && valid !== id;
  });
  if (updateHash) {
    const next = valid === 'all' ? window.location.pathname : `#${valid}`;
    try { history.replaceState(null, '', next); } catch { /* ignore */ }
  }
}

tabs.forEach(btn => {
  btn.addEventListener('click', () => setActiveTool(btn.getAttribute('data-tool-tab'), true));
});
window.addEventListener('hashchange', () => {
  const h = window.location.hash.substring(1);
  if (TOOL_IDS.includes(h)) setActiveTool(h, false);
});

// ─── 1. chmod Visual 3×3 Matrix ───
const chmodBits = { ur: true, uw: true, ux: true, gr: true, gw: false, gx: true, or: true, ow: false, ox: true };

function syncChmodButtons() {
  document.querySelectorAll('[data-bit]').forEach(btn => {
    const on = Boolean(chmodBits[btn.getAttribute('data-bit')]);
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
}

function setChmodOctal(octal) {
  const digits = octal.split('').map(n => parseInt(n, 10));
  if (digits.length !== 3 || digits.some(isNaN)) return;
  [['u', digits[0]], ['g', digits[1]], ['o', digits[2]]].forEach(([p, val]) => {
    chmodBits[`${p}r`] = Boolean(val & 4);
    chmodBits[`${p}w`] = Boolean(val & 2);
    chmodBits[`${p}x`] = Boolean(val & 1);
  });
  syncChmodButtons();
  updateChmod();
}

function updateChmod() {
  const group = (p) => {
    const r = chmodBits[`${p}r`] ? 4 : 0;
    const w = chmodBits[`${p}w`] ? 2 : 0;
    const x = chmodBits[`${p}x`] ? 1 : 0;
    return { num: r + w + x, sym: `${r ? 'r' : '-'}${w ? 'w' : '-'}${x ? 'x' : '-'}` };
  };
  const u = group('u');
  const g = group('g');
  const o = group('o');
  const octal = `${u.num}${g.num}${o.num}`;
  const symbolic = `${u.sym}${g.sym}${o.sym}`;
  const recursive = document.getElementById('chmod-recursive').checked ? '-R ' : '';
  const pathVal = document.getElementById('chmod-path').value.trim() || 'script.sh';

  document.getElementById('chmod-sum-u').textContent = String(u.num);
  document.getElementById('chmod-sum-g').textContent = String(g.num);
  document.getElementById('chmod-sum-o').textContent = String(o.num);
  document.getElementById('chmod-octal').textContent = `0${octal}`;
  document.getElementById('chmod-symbolic').textContent = symbolic;
  setCodeOutput('chmod-command', `chmod ${recursive}${octal} ${pathVal}`, 'bash');

  const note = document.getElementById('chmod-note');
  if (octal === '777') {
    note.textContent = 'Caution: 777 grants write & execute access to everyone on the system. Prefer 755 or 775.';
    note.classList.add('warning');
  } else if (octal === '600') {
    note.textContent = 'Good default for SSH private keys, .env secrets, and sensitive configs.';
    note.classList.remove('warning');
  } else if (octal === '755') {
    note.textContent = 'Standard for executable scripts and web directories.';
    note.classList.remove('warning');
  } else if (octal === '644') {
    note.textContent = 'Standard for regular readable files and static web assets.';
    note.classList.remove('warning');
  } else {
    note.textContent = `Owner: ${u.sym} (${u.num}) • Group: ${g.sym} (${g.num}) • Others: ${o.sym} (${o.num})`;
    note.classList.remove('warning');
  }
}

document.querySelectorAll('[data-bit]').forEach(btn => {
  btn.addEventListener('click', () => {
    const k = btn.getAttribute('data-bit');
    chmodBits[k] = !chmodBits[k];
    syncChmodButtons();
    updateChmod();
  });
});
document.getElementById('chmod-recursive').addEventListener('change', updateChmod);
document.getElementById('chmod-path').addEventListener('input', updateChmod);
document.querySelectorAll('[data-chmod-preset]').forEach(btn => {
  btn.addEventListener('click', () => setChmodOctal(btn.getAttribute('data-chmod-preset')));
});

// ─── 2. Crontab Visual 5-Slot Builder ───
const CRON_FIELD_RE = /^(\*|\*\/[1-9]\d*|\d+(-\d+)?(,\d+(-\d+)?)*)$/;
function validateCronNum(val, min, max, label) {
  if (val === '*') return '';
  if (!CRON_FIELD_RE.test(val)) return `${label}: invalid syntax "${val}"`;
  const nums = val.match(/\d+/g) || [];
  for (const nStr of nums) {
    const n = parseInt(nStr, 10);
    if (val.startsWith('*/')) {
      if (n < 1 || n > max) return `${label}: step must be 1–${max}`;
    } else if (n < min || n > max) {
      return `${label}: value must be ${min}–${max}`;
    }
  }
  return '';
}

function explainCron(m, h, dom, mon, dow) {
  if (m === '*' && h === '*' && dom === '*' && mon === '*' && dow === '*') return 'Runs every single minute';
  let text = '';
  if (m === '0' && h === '0') text = 'At 12:00 AM (midnight)';
  else if (m === '0' && h === '*') text = 'Hourly on minute 0';
  else if (m.startsWith('*/') && h === '*') text = `Every ${m.slice(2)} minutes`;
  else if (m.startsWith('*/')) text = `Every ${m.slice(2)} minutes during hour ${h}`;
  else {
    const hr = /^\d+$/.test(h) ? parseInt(h, 10) : NaN;
    const min = /^\d+$/.test(m) ? m.padStart(2, '0') : m;
    if (!Number.isNaN(hr) && hr >= 0 && hr <= 23 && /^\d+$/.test(m)) {
      const ampm = hr >= 12 ? 'PM' : 'AM';
      const hr12 = String(hr % 12 || 12).padStart(2, '0');
      text = `At ${hr12}:${min} ${ampm}`;
    } else {
      text = `At minute ${m} past hour ${h}`;
    }
  }

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  if (dow === '1-5') text += ', Monday through Friday';
  else if (dow === '0' || dow === '7') text += ', only on Sunday';
  else if (/^[1-6]$/.test(dow)) text += `, only on ${days[parseInt(dow, 10)]}`;
  else if (dow !== '*') text += `, on weekday ${dow}`;
  else text += ', every day';

  if (dom !== '*') text += ` on day ${dom} of the month`;
  if (mon !== '*') {
    const months = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    text += ` in ${/^\d+$/.test(mon) && months[parseInt(mon, 10)] ? months[parseInt(mon, 10)] : `month ${mon}`}`;
  }
  return text;
}

function updateCrontab() {
  const mEl = document.getElementById('cron-min');
  const hEl = document.getElementById('cron-hour');
  const dEl = document.getElementById('cron-day');
  const moEl = document.getElementById('cron-month');
  const dowEl = document.getElementById('cron-weekday');
  const pathVal = document.getElementById('cron-path').value.trim() || '/home/ubuntu/backup.sh';

  const vals = [mEl.value.trim() || '*', hEl.value.trim() || '*', dEl.value.trim() || '*', moEl.value.trim() || '*', dowEl.value];
  const errs = [
    validateCronNum(vals[0], 0, 59, 'Minute'),
    validateCronNum(vals[1], 0, 23, 'Hour'),
    validateCronNum(vals[2], 1, 31, 'Day'),
    validateCronNum(vals[3], 1, 12, 'Month'),
    ''
  ];

  [mEl, hEl, dEl, moEl].forEach((el, i) => el.classList.toggle('invalid', Boolean(errs[i])));
  vals.forEach((v, i) => {
    document.getElementById(`slot-val-${i}`).textContent = v;
    document.getElementById(`slot-${i}`).classList.toggle('invalid', Boolean(errs[i]));
  });

  const firstErr = errs.find(Boolean);
  const valMsg = document.getElementById('cron-error');
  valMsg.textContent = firstErr || '';
  valMsg.hidden = !firstErr;

  const info = document.getElementById('cron-info');
  if (firstErr) {
    info.textContent = 'Invalid schedule — fix the highlighted field above.';
  } else {
    info.textContent = 'Runs: ';
    const strong = document.createElement('strong');
    strong.textContent = explainCron(vals[0], vals[1], vals[2], vals[3], vals[4]);
    info.appendChild(strong);
  }
  info.classList.toggle('warning', Boolean(firstErr));

  setCodeOutput('cron-command', `${vals.join(' ')} ${pathVal}`, 'cron');
}

document.querySelectorAll('[data-cron-slot]').forEach(el => {
  const idx = el.getAttribute('data-cron-slot');
  el.addEventListener('focus', () => document.getElementById(`slot-${idx}`)?.classList.add('focused'));
  el.addEventListener('blur', () => document.getElementById(`slot-${idx}`)?.classList.remove('focused'));
});
document.querySelectorAll('[data-cron-preset]').forEach(btn => {
  btn.addEventListener('click', () => {
    const parts = btn.getAttribute('data-cron-preset').split(' ');
    if (parts.length !== 5) return;
    document.getElementById('cron-min').value = parts[0];
    document.getElementById('cron-hour').value = parts[1];
    document.getElementById('cron-day').value = parts[2];
    document.getElementById('cron-month').value = parts[3];
    document.getElementById('cron-weekday').value = parts[4];
    updateCrontab();
  });
});
['cron-min', 'cron-hour', 'cron-day', 'cron-month', 'cron-path'].forEach(id => {
  document.getElementById(id).addEventListener('input', updateCrontab);
});
document.getElementById('cron-weekday').addEventListener('change', updateCrontab);

// ─── 3. tar Archiver Builder ───
function updateTar() {
  const action = document.getElementById('tar-action').value;
  const format = document.getElementById('tar-format').value;
  const name = document.getElementById('tar-name').value.trim() || 'backup.tar.gz';
  const source = document.getElementById('tar-source').value.trim() || '/var/www/html';
  document.getElementById('tar-source-group').hidden = action !== 'compress';

  const chips = [];
  let flags = '-';
  if (action === 'compress') { flags += 'c'; chips.push(['-c', 'create']); }
  else if (action === 'extract') { flags += 'x'; chips.push(['-x', 'extract']); }
  else { flags += 't'; chips.push(['-t', 'list']); }

  if (format === 'gz') { flags += 'z'; chips.push(['-z', 'gzip']); }
  else if (format === 'bz2') { flags += 'j'; chips.push(['-j', 'bzip2']); }
  else if (format === 'xz') { flags += 'J'; chips.push(['-J', 'xz']); }

  if (action !== 'list') { flags += 'v'; chips.push(['-v', 'verbose']); }
  flags += 'f';
  chips.push(['-f', 'archive file']);

  document.getElementById('tar-chips').replaceChildren(...chips.map(([flag, desc]) => {
    const span = document.createElement('span');
    span.className = 'flag-chip';
    const b = document.createElement('strong');
    b.textContent = flag;
    span.appendChild(b);
    span.appendChild(document.createTextNode(` ${desc}`));
    return span;
  }));

  setCodeOutput('tar-command', action === 'compress' ? `tar ${flags} ${name} ${source}` : `tar ${flags} ${name}`, 'bash');
}

document.getElementById('tar-format').addEventListener('change', (e) => {
  const fmt = e.target.value;
  const nameEl = document.getElementById('tar-name');
  const base = (nameEl.value.trim() || 'backup').replace(/\.tar\.(gz|bz2|xz)$/, '').replace(/\.tar$/, '');
  nameEl.value = fmt === 'tar' ? `${base}.tar` : `${base}.tar.${fmt}`;
  updateTar();
});
['tar-action', 'tar-name', 'tar-source'].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener('input', updateTar);
  el.addEventListener('change', updateTar);
});

// ─── 4. Systemd Service Unit Generator ───
const SYSTEMD_TEMPLATES = {
  node: { name: 'myapp.service', desc: 'Node.js Web Service', user: 'ubuntu', dir: '/home/ubuntu/myapp', exec: '/usr/bin/node /home/ubuntu/myapp/server.js', env: 'NODE_ENV=production', after: 'network.target' },
  python: { name: 'pyapi.service', desc: 'Python Background API', user: 'ubuntu', dir: '/home/ubuntu/pyapi', exec: '/home/ubuntu/pyapi/.venv/bin/python /home/ubuntu/pyapi/app.py', env: 'PYTHONUNBUFFERED=1', after: 'network.target' },
  docker: { name: 'stack.service', desc: 'Docker Compose Stack', user: 'ubuntu', dir: '/opt/stack', exec: '/usr/bin/docker compose up --remove-orphans', env: '', after: 'docker.service' },
  daemon: { name: 'worker.service', desc: 'Custom Binary Daemon', user: 'ubuntu', dir: '/opt/worker', exec: '/usr/local/bin/worker --config /etc/worker/config.toml', env: '', after: 'network-online.target' }
};

function updateSystemd() {
  let name = document.getElementById('systemd-name').value.trim() || 'myapp.service';
  if (!name.endsWith('.service')) name += '.service';
  const desc = document.getElementById('systemd-desc').value.trim() || 'My Application Background Service';
  const user = document.getElementById('systemd-user').value.trim() || 'ubuntu';
  const restart = document.getElementById('systemd-restart').value;
  const sec = document.getElementById('systemd-sec').value.trim() || '5s';
  const dir = document.getElementById('systemd-dir').value.trim() || '/home/ubuntu/myapp';
  const exec = document.getElementById('systemd-exec').value.trim() || '/usr/bin/node /home/ubuntu/myapp/server.js';
  const env = document.getElementById('systemd-env').value.trim();
  const after = document.getElementById('systemd-after').value;

  document.getElementById('systemd-file-preview').textContent = name;
  const envLine = env ? `\nEnvironment=${env}` : '';
  setCodeOutput('systemd-command', `[Unit]
Description=${desc}
After=${after}

[Service]
Type=simple
User=${user}
WorkingDirectory=${dir}
ExecStart=${exec}
Restart=${restart}
RestartSec=${sec}${envLine}

[Install]
WantedBy=multi-user.target`, 'ini');

  setCodeOutput('systemd-enable-command', `sudo systemctl daemon-reload && sudo systemctl enable --now ${name}`, 'bash');
}

document.querySelectorAll('[data-systemd-template]').forEach(btn => {
  btn.addEventListener('click', () => {
    const t = SYSTEMD_TEMPLATES[btn.getAttribute('data-systemd-template')];
    if (!t) return;
    document.getElementById('systemd-name').value = t.name;
    document.getElementById('systemd-desc').value = t.desc;
    document.getElementById('systemd-user').value = t.user;
    document.getElementById('systemd-dir').value = t.dir;
    document.getElementById('systemd-exec').value = t.exec;
    document.getElementById('systemd-env').value = t.env;
    document.getElementById('systemd-after').value = t.after;
    updateSystemd();
  });
});
['systemd-name', 'systemd-desc', 'systemd-user', 'systemd-restart', 'systemd-sec', 'systemd-dir', 'systemd-exec', 'systemd-env', 'systemd-after'].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener('input', updateSystemd);
  el.addEventListener('change', updateSystemd);
});

// ─── 5. SSH Client Config Builder ───
function updateSsh() {
  const alias = document.getElementById('ssh-alias').value.trim() || 'my-server';
  const host = document.getElementById('ssh-host').value.trim() || '192.168.1.100';
  const user = document.getElementById('ssh-user').value.trim() || 'ubuntu';
  const portEl = document.getElementById('ssh-port');
  const port = portEl.value.trim() || '22';
  const keepalive = document.getElementById('ssh-keepalive').value.trim() || '60';
  const key = document.getElementById('ssh-key').value.trim() || '~/.ssh/id_ed25519';
  const forward = document.getElementById('ssh-forward').value;

  const portNum = /^\d+$/.test(port) ? parseInt(port, 10) : NaN;
  const badPort = Number.isNaN(portNum) || portNum < 1 || portNum > 65535;
  portEl.classList.toggle('invalid', badPort);
  const sshErr = document.getElementById('ssh-error');
  sshErr.textContent = badPort ? 'Port must be a number between 1 and 65535.' : '';
  sshErr.hidden = !badPort;

  const info = document.getElementById('ssh-info');
  info.textContent = 'Connect via ';
  const c1 = document.createElement('code');
  c1.textContent = `ssh ${alias}`;
  info.appendChild(c1);
  info.appendChild(document.createTextNode(' • '));
  const c2 = document.createElement('code');
  c2.textContent = 'chmod 600 ~/.ssh/config';
  info.appendChild(c2);

  setCodeOutput('ssh-command', `Host ${alias}
    HostName ${host}
    User ${user}
    Port ${port}
    IdentityFile ${key}
    ServerAliveInterval ${keepalive}
    ForwardAgent ${forward}`, 'ssh_config');
}

['ssh-alias', 'ssh-host', 'ssh-user', 'ssh-port', 'ssh-keepalive', 'ssh-key', 'ssh-forward'].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener('input', updateSsh);
  el.addEventListener('change', updateSsh);
});

// ─── Wire Copy Buttons (copies raw plain text, never HTML tags) ───
document.querySelectorAll('[data-tool-copy]').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.getAttribute('data-target');
    const el = targetId ? document.getElementById(targetId) : btn.closest('.command-block')?.querySelector('pre code');
    if (!el) return;
    const raw = el.dataset.raw !== undefined ? el.dataset.raw : el.textContent;
    copyTextToClipboard(raw)
      .then(() => {
        btn.classList.add('copied');
        const label = btn.querySelector('span');
        if (label) label.textContent = 'Copied!';
        emitToast('Copied to clipboard');
        setTimeout(() => {
          btn.classList.remove('copied');
          if (label) label.textContent = 'Copy';
        }, 1800);
      })
      .catch(() => emitToast('Could not copy to clipboard'));
  });
});

// ─── Boot ───
syncChmodButtons();
updateChmod();
updateCrontab();
updateTar();
updateSystemd();
updateSsh();

const initialHash = window.location.hash.substring(1);
setActiveTool(TOOL_IDS.includes(initialHash) ? initialHash : 'all', false);
