// Escape HTML entities to prevent XSS
export function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Shared clipboard helper with fallback for non-secure contexts
export function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext !== false) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.top = '-9999px';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, ta.value.length);
  try {
    if (!document.execCommand('copy')) throw new Error('execCommand returned false');
    return true;
  } finally {
    document.body.removeChild(ta);
  }
}

export function emitToast(message) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('termtux:toast', { detail: message }));
  }
}

// Single-pass, XSS-safe tokenizer operating strictly on already-HTML-escaped code
const SHELL_CMDS = /^(sudo|pkexec|apt|apt-get|apt-cache|add-apt-repository|dpkg|snap|flatpak|cmake|make|systemctl|journalctl|systemd-analyze|systemd-inhibit|service|ssh|ssh-keygen|ssh-copy-id|ssh-add|ssh-agent|scp|rsync|tailscale|curl|wget|ping|host|traceroute|iperf3|dig|nslookup|ip|ss|netstat|nmap|nmcli|lsof|tcpdump|ufw|firewall-cmd|iptables|docker|docker-compose|podman|git|python3?|pip3?|node|npm|npx|nvm|java|javac|code|libreoffice|vlc|gimp|inkscape|kdenlive|blender|audacity|handbrake|keepassxc|signal-desktop|gnome-screenshot|xdg-open|gio|tldr|pulseaudio|arecord|aplay|pactl|xrandr|qdiskinfo|smartctl|gparted|tar|gzip|gunzip|zip|unzip|chmod|chown|chgrp|setfacl|getfacl|umask|passwd|ls|cd|pwd|cp|mv|rm|mkdir|rmdir|touch|cat|head|tail|less|more|nano|vim|grep|egrep|sed|awk|cut|sort|uniq|wc|tr|jq|base64|find|locate|which|whereis|man|info|kill|killall|pkill|pgrep|nohup|ps|top|htop|free|df|du|ncdu|lsblk|blkid|mount|umount|fdisk|mkfs|fsck|swapon|swapoff|crontab|at|watch|env|export|source|echo|printf|tee|xargs|tmux|gpg|openssl|sha256sum|md5sum|stress-ng|glmark2-wayland|glmark2-x11|sensors|turbostat|rfkill|lsmod|modprobe|modinfo|dmesg|sysctl|chroot|grub-install|update-grub|update-initramfs|reboot|shutdown|poweroff|uptime|ulimit|chronyc|timedatectl|hostnamectl|notify-send|uname|dmidecode|lscpu|lspci|lsusb|iostat|vmstat|sar|read|set|exit|for|in|do|done|if|then|else|fi|while|case|esac)$/;

export function highlightCode(rawEscaped, lang = 'bash') {
  const l = (lang || 'bash').toLowerCase();
  return rawEscaped.split('\n').map(line => {
    if (/^\s*([#;])/.test(line)) {
      return `<span class="tok-com">${line}</span>`;
    }
    if (l === 'ini' || l === 'systemd') {
      if (/^\s*\[[^\]]+\]\s*$/.test(line)) return `<span class="tok-sec">${line}</span>`;
      const eq = line.match(/^([A-Za-z][A-Za-z0-9_-]*)(=)(.*)$/);
      if (eq) return `<span class="tok-key">${eq[1]}</span><span class="tok-op">${eq[2]}</span>${eq[3]}`;
      return line;
    }
    if (l === 'ssh_config') {
      const m = line.match(/^(\s*)(Host|HostName|User|Port|IdentityFile|ServerAliveInterval|ForwardAgent|ProxyJump|LocalForward|RemoteForward)(\s+)(.*)$/);
      if (m) return `${m[1]}<span class="tok-key">${m[2]}</span>${m[3]}<span class="tok-str">${m[4]}</span>`;
      return line;
    }
    if (l === 'yaml' || l === 'yml') {
      const m = line.match(/^(\s*)([\w.-]+)(:)(\s.*)?$/);
      if (m) return `${m[1]}<span class="tok-key">${m[2]}</span><span class="tok-op">${m[3]}</span>${m[4] || ''}`;
      return line;
    }
    if (l === 'cron') {
      const m = line.match(/^(\S+\s+\S+\s+\S+\s+\S+\s+\S+)(\s+)(.*)$/);
      if (m) return `<span class="tok-flag">${m[1]}</span>${m[2]}<span class="tok-cmd">${m[3]}</span>`;
      return line;
    }
    if (l === 'text') return line;

    // Bash / shell single-pass tokenizer
    let cmdExpected = true;
    return line.replace(
      /(&quot;[\s\S]*?&quot;|&#039;[\s\S]*?&#039;|\s+#.*$|&amp;&amp;|\|\||\||&gt;&gt;|&gt;|&lt;|;|--?[A-Za-z][\w-]*|[A-Za-z0-9_./+-]+)/g,
      (tok) => {
        if (tok.startsWith('&quot;') || tok.startsWith('&#039;')) {
          cmdExpected = false;
          return `<span class="tok-str">${tok}</span>`;
        }
        if (/^\s+#/.test(tok)) return `<span class="tok-com">${tok}</span>`;
        if (tok === '&amp;&amp;' || tok === '||' || tok === '|' || tok === ';') {
          cmdExpected = true;
          return `<span class="tok-op">${tok}</span>`;
        }
        if (tok === '&gt;&gt;' || tok === '&gt;' || tok === '&lt;') {
          return `<span class="tok-op">${tok}</span>`;
        }
        if (/^--?[A-Za-z][\w-]*$/.test(tok)) {
          cmdExpected = false;
          return `<span class="tok-flag">${tok}</span>`;
        }
        if (cmdExpected && SHELL_CMDS.test(tok)) {
          if (tok === 'sudo') {
            cmdExpected = true;
            return `<span class="tok-cmd">${tok}</span>`;
          }
          cmdExpected = false;
          return `<span class="tok-cmd">${tok}</span>`;
        }
        cmdExpected = false;
        return tok;
      }
    );
  }).join('\n');
}

function flashCopied(btn, ok = true) {
  const span = btn.querySelector('span');
  if (span) {
    const original = span.dataset.original || span.innerText;
    span.dataset.original = original;
    span.innerText = ok ? 'Copied!' : 'Failed';
    btn.classList.toggle('copied', ok);
    setTimeout(() => {
      span.innerText = span.dataset.original || 'Copy';
      btn.classList.remove('copied');
    }, 1800);
  }
  emitToast(ok ? 'Copied to clipboard' : 'Could not copy to clipboard');
}

export function renderMarkdown(markdown) {
  // Strip YAML frontmatter
  let content = markdown.replace(/^---\n[\s\S]*?\n---\n/, '');

  // Normalize line endings
  content = content.replace(/\r\n/g, '\n');

  // 1. Extract fenced code blocks before escaping HTML
  const codeBlocks = [];
  content = content.replace(/```([\w+-]*)\n([\s\S]*?)```/gm, (match, lang, code) => {
    const placeholder = `%%CODEBLOCK_${codeBlocks.length}%%`;
    codeBlocks.push({ lang: (lang || '').toLowerCase(), code: escapeHTML(code.trim()) });
    return placeholder;
  });

  // 2. Escape HTML in remaining body
  content = escapeHTML(content);

  // 3. Convert ASCII box-drawing tables to HTML tables
  content = content.replace(/((?:.*[┌┬┐├┼┤└┴┘│─╔╦╗╠╬╣╚╩╝║═].*\n?)+)/gm, (match) => {
    const lines = match.trim().split('\n');
    const dataRows = lines.filter(line => line.includes('│') && !line.match(/[┌┬┐├┼┤└┴┘─]/));
    if (dataRows.length === 0) return match;

    let html = '<div class="table-wrapper"><table>';
    let isFirstDataRow = true;

    for (const row of dataRows) {
      let cells = row.split('│').map(c => c.trim());
      if (cells[0] === '') cells.shift();
      if (cells[cells.length - 1] === '') cells.pop();
      if (cells.length === 0) continue;

      const cellTag = isFirstDataRow ? 'th scope="col"' : 'td';
      html += isFirstDataRow ? '<thead><tr>' : '<tr>';
      cells.forEach(cell => {
        html += `<${cellTag}>${cell}</${cellTag.split(' ')[0]}>`;
      });
      html += isFirstDataRow ? '</tr></thead><tbody>' : '</tr>';
      isFirstDataRow = false;
    }

    html += '</tbody></table></div>';
    return html;
  });

  // 4. Convert markdown pipe tables to HTML tables
  content = content.replace(/((?:\|.*\|\n)+)/gm, (match) => {
    const rows = match.trim().split('\n');
    if (rows.length < 2) return match;

    let headerDone = false;
    let html = '<div class="table-wrapper"><table><thead>';
    let bodyHtml = '';
    rows.forEach((row) => {
      let cells = row.split('|');
      if (cells[0] === '') cells.shift();
      if (cells[cells.length - 1] === '') cells.pop();

      if (cells.every(c => c.trim().match(/^[-:]*$/) && c.trim() !== '')) return;

      const isHeader = !headerDone;
      let rowHtml = '<tr>';
      cells.forEach(cell => {
        const cleanCell = cell.trim();
        rowHtml += isHeader ? `<th scope="col">${cleanCell}</th>` : `<td>${cleanCell}</td>`;
      });
      rowHtml += '</tr>';
      if (isHeader) {
        html += rowHtml + '</thead><tbody>';
        headerDone = true;
      } else {
        bodyHtml += rowHtml;
      }
    });
    html += bodyHtml + '</tbody></table></div>';
    return html;
  });

  // 5. Headings with single-pass document-order deduplicated slug IDs
  const seenHeadingIds = new Map();
  const slugify = (s) => String(s || '')
    .replace(/<[^>]+>/g, '')
    .toLowerCase()
    .replace(/&amp;|&lt;|&gt;|&quot;|&#039;/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  const uniqueSlug = (text) => {
    const base = slugify(text) || 'section';
    const count = seenHeadingIds.get(base) || 0;
    seenHeadingIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };
  const heading = (level, text) => {
    const id = uniqueSlug(text);
    return `<h${level} id="${id}">${text}<a class="heading-anchor" href="#${id}" data-anchor-copy="${id}" aria-label="Copy link to this section">#</a></h${level}>`;
  };
  content = content.replace(/^(#{1,4}) (.*)$/gm, (m, hashes, t) => heading(hashes.length, t));

  content = content.replace(/^&gt; (.*$)/gim, '<blockquote>$1</blockquote>');
  content = content.replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>');
  content = content.replace(/<\/blockquote>\n<blockquote>/g, '\n');
  content = content.replace(/<blockquote>([\s\S]*?)<\/blockquote>/g, (m, inner) => {
    const low = inner.toLowerCase();
    let cls = '';
    if (/(warning|⚠️|caution|careful)/.test(low)) cls = ' class="warning"';
    else if (/(danger|⛔|error|do not|never delete|destructive)/.test(low)) cls = ' class="danger"';
    return `<blockquote${cls}>${inner}</blockquote>`;
  });

  content = content.replace(/^---$/gm, '<hr>');
  content = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  content = content.replace(/\*(.*?)\*/g, '<em>$1</em>');
  content = content.replace(/`([^`]+)`/g, '<code>$1</code>');

  content = content.replace(/^((?:[ ]*(?:[-*]|\d+\.)\s+.*\n?)+)/gm, (block) => {
    const lines = block.split('\n').map(l => l.replace(/\r$/, '')).filter(l => l.trim() !== '');
    if (lines.length === 0) return block;
    const firstIsOrdered = /^[ ]*\d+\.\s/.test(lines[0]);
    const items = lines.map((line) => {
      const m = line.match(/^[ ]*(?:[-*]|\d+\.)\s+(.*)$/);
      const text = m ? m[1] : line.trim();
      const isNested = /^[ ]{2,}/.test(line);
      return isNested ? `<li class="nested-li">${text}</li>` : `<li>${text}</li>`;
    }).join('\n');
    const tag = firstIsOrdered ? 'ol' : 'ul';
    return `<${tag}>\n${items}\n</${tag}>\n`;
  });

  content = content.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, text, url) => {
    const cleanUrl = url.trim();
    const low = cleanUrl.toLowerCase();
    if (/^(javascript|data|vbscript|file|blob):/.test(low)) return text;
    const isExternal = /^(https?:|mailto:)/.test(low);
    if (isExternal) {
      return `<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer">${text}</a>`;
    }
    return `<a href="${cleanUrl}">${text}</a>`;
  });

  const blocks = content.split('\n\n');
  content = blocks.map(block => {
    const trimmed = block.trim();
    if (!trimmed) return '';
    if (/^<(h1|h2|h3|h4|ul|ol|li|table|blockquote|hr|div|pre)/.test(trimmed) || trimmed.startsWith('%%CODEBLOCK_')) return trimmed;
    return `<p>${trimmed.replace(/\n/g, '<br>')}</p>`;
  }).join('\n');

  // 6. Restore terminal code blocks with language pill + Wrap + Copy
  content = content.replace(/%%CODEBLOCK_(\d+)%%/g, (match, index) => {
    const entry = codeBlocks[parseInt(index, 10)];
    const escapedCode = typeof entry === 'string' ? entry : entry.code;
    const lang = typeof entry === 'string' ? '' : entry.lang;
    const langLabel = lang ? `<span class="code-lang">${escapeHTML(lang)}</span>` : '<span class="code-lang">shell</span>';

    return `<div class="command-block">
              <div class="command-block-header">
                <div class="command-block-dots" aria-hidden="true">
                  <div class="command-block-dot"></div>
                  <div class="command-block-dot"></div>
                  <div class="command-block-dot"></div>
                </div>
                ${langLabel}
                <div class="command-block-actions">
                  <button type="button" class="code-action-btn wrap-btn" data-wrap-btn aria-pressed="false" aria-label="Toggle line wrap">Wrap</button>
                  <button type="button" class="copy-btn" data-copy-btn aria-label="Copy code command">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                    <span>Copy</span>
                  </button>
                </div>
              </div>
              <pre><code>${highlightCode(escapedCode, lang)}</code></pre>
            </div>`;
  });

  return content;
}

if (typeof window !== 'undefined') {
  document.addEventListener('click', (e) => {
    const wrapBtn = e.target.closest('[data-wrap-btn]');
    if (wrapBtn) {
      const block = wrapBtn.closest('.command-block');
      if (block) {
        const wrapped = block.classList.toggle('wrapped');
        wrapBtn.classList.toggle('active', wrapped);
        wrapBtn.setAttribute('aria-pressed', String(wrapped));
      }
      return;
    }

    const btn = e.target.closest('[data-copy-btn], .copy-btn');
    if (!btn || !btn.closest('.command-block')) return;
    if (btn.hasAttribute('data-tool-copy')) return;
    const codeEl = btn.closest('.command-block').querySelector('pre code');
    if (!codeEl) return;
    copyTextToClipboard(codeEl.innerText)
      .then(() => flashCopied(btn, true))
      .catch(() => flashCopied(btn, false));
  });

  window.copyToClipboard = function(btn) {
    const codeEl = btn.closest('.command-block').querySelector('pre code');
    const code = codeEl ? codeEl.innerText : '';
    copyTextToClipboard(code)
      .then(() => flashCopied(btn, true))
      .catch(() => flashCopied(btn, false));
  };
}
