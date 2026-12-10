/* Comportamentos compartilhados das 4 páginas.
   Cada bloco checa se o elemento existe antes de rodar. */
(function(){
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- toast ---------- */
  var toastEl;
  function toast(msg){
    if(!toastEl){ toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role','status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function(){ toastEl.classList.remove('show'); }, 2200);
  }
  window.siteToast = toast;

  /* ---------- menu mobile ---------- */
  (function(){
    var toggle = $('#menuToggle'), close = $('#menuClose'), nav = $('#mobileNav');
    if(!toggle || !nav) return;
    function open(){ nav.classList.add('open'); toggle.setAttribute('aria-expanded','true'); close.focus(); }
    function shut(){ nav.classList.remove('open'); toggle.setAttribute('aria-expanded','false'); toggle.focus(); }
    toggle.addEventListener('click', open);
    close.addEventListener('click', shut);
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && nav.classList.contains('open')) shut(); });
  })();

  /* ---------- palavras que sobem (títulos com data-split) ---------- */
  $$('[data-split]').forEach(function(el){
    var i = 0;
    var nodes = Array.prototype.slice.call(el.childNodes);
    el.textContent = '';
    nodes.forEach(function(n){
      var isEl = n.nodeType === 1;
      var words = (n.textContent || '').split(/(\s+)/);
      words.forEach(function(w){
        if(!w) return;
        if(/^\s+$/.test(w)){ el.appendChild(document.createTextNode(' ')); return; }
        var s = document.createElement('span');
        s.className = 'w' + (isEl ? ' grad' : '');
        s.style.setProperty('--i', i++);
        s.textContent = w;
        el.appendChild(s);
      });
    });
    el.classList.add('split-in');
  });

  /* ---------- revelação ao rolar ---------- */
  (function(){
    var els = $$('[data-reveal]');
    if(reduce || !('IntersectionObserver' in window)){ els.forEach(function(e){ e.classList.add('in'); }); return; }
    els.forEach(function(e){ e.classList.add('reveal'); });
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin:'0px 0px -10% 0px', threshold:0.08 });
    els.forEach(function(e){ io.observe(e); });
  })();

  /* ---------- contadores ---------- */
  (function(){
    var els = $$('[data-count]');
    if(!els.length) return;
    function run(el){
      var target = parseFloat(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      if(reduce){ el.textContent = target + suffix; return; }
      var start = performance.now(), dur = 1400;
      (function step(now){
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(target * eased) + suffix;
        if(p < 1) requestAnimationFrame(step);
      })(start);
    }
    if(!('IntersectionObserver' in window)){ els.forEach(run); return; }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ run(en.target); io.unobserve(en.target); } });
    }, { threshold:0.5 });
    els.forEach(function(e){ io.observe(e); });
  })();

  /* ---------- scroll: progresso, manifesto, cabo ---------- */
  (function(){
    var bar = $('#scrollProgress');
    var manifesto = $('[data-manifesto]');
    var words = [];
    if(manifesto){
      var keys = (manifesto.getAttribute('data-keys') || '').split(',');
      var text = manifesto.textContent.trim().split(/\s+/);
      manifesto.textContent = '';
      text.forEach(function(w, i){
        var s = document.createElement('span');
        s.className = 'mw' + (keys.indexOf(w.replace(/[.,—]/g,'').toLowerCase()) > -1 ? ' key' : '');
        s.textContent = w;
        manifesto.appendChild(s);
        if(i < text.length - 1) manifesto.appendChild(document.createTextNode(' '));
        words.push(s);
      });
      if(reduce) words.forEach(function(w){ w.classList.add('on'); });
    }
    var cable = $('.cable-tl');
    var fill = cable && $('.cable-fill', cable);
    var items = cable ? $$('.tl-item', cable) : [];

    var ticking = false;
    function update(){
      ticking = false;
      var vh = window.innerHeight;
      if(bar){
        var max = document.documentElement.scrollHeight - vh;
        bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
      }
      if(words.length && !reduce){
        var r = manifesto.getBoundingClientRect();
        var p = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
        var n = Math.round(Math.max(0, Math.min(1, p)) * words.length);
        words.forEach(function(w, i){ w.classList.toggle('on', i < n); });
      }
      if(fill){
        var cr = cable.getBoundingClientRect();
        var line = vh * 0.6;
        var h = Math.max(0, Math.min(cr.height, line - cr.top));
        fill.style.height = h + 'px';
        items.forEach(function(it){
          it.classList.toggle('lit', reduce || (it.offsetTop + 10) <= h);
        });
      }
    }
    window.addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(update); } }, { passive:true });
    window.addEventListener('resize', update);
    update();
  })();

  /* ---------- inclinação 3D + brilho que segue o mouse ---------- */
  if(finePointer && !reduce){
    $$('[data-tilt]').forEach(function(el){
      var max = parseFloat(el.getAttribute('data-tilt')) || 8;
      el.addEventListener('pointermove', function(e){
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', (x * 100) + '%');
        el.style.setProperty('--my', (y * 100) + '%');
        if(el.classList.contains('holo')){
          el.style.setProperty('--rx', ((0.5 - y) * max) + 'deg');
          el.style.setProperty('--ry', ((x - 0.5) * max) + 'deg');
        } else {
          el.style.transform = 'rotateX(' + ((0.5 - y) * max) + 'deg) rotateY(' + ((x - 0.5) * max) + 'deg) translateZ(0)';
        }
      });
      el.addEventListener('pointerleave', function(){
        el.style.transform = '';
        el.style.setProperty('--rx','0deg'); el.style.setProperty('--ry','0deg');
      });
    });

    $$('.magnetic').forEach(function(el){
      el.addEventListener('pointermove', function(e){
        var r = el.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = 'translate(' + dx * 0.18 + 'px,' + dy * 0.28 + 'px)';
      });
      el.addEventListener('pointerleave', function(){ el.style.transform = ''; });
    });
  }

  /* ---------- rastro de pacotes do cursor ---------- */
  (function(){
    if(!finePointer || reduce) return;
    var c = document.createElement('canvas');
    c.className = 'trail'; c.setAttribute('aria-hidden','true');
    document.body.appendChild(c);
    var ctx = c.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    var pts = [], last = null, running = false;
    function size(){ c.width = innerWidth * dpr; c.height = innerHeight * dpr; c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px'; }
    size(); window.addEventListener('resize', size);
    window.addEventListener('pointermove', function(e){
      if(e.pointerType !== 'mouse') return;
      var now = performance.now();
      if(last){
        var dx = e.clientX - last.x, dy = e.clientY - last.y;
        var d = Math.sqrt(dx*dx + dy*dy);
        if(d < 14) return;
      }
      pts.push({ x:e.clientX, y:e.clientY, t:now, amber: Math.random() < 0.12 });
      last = { x:e.clientX, y:e.clientY };
      if(!running){ running = true; requestAnimationFrame(draw); }
    }, { passive:true });
    function draw(now){
      ctx.clearRect(0, 0, c.width, c.height);
      pts = pts.filter(function(p){ return now - p.t < 520; });
      for(var i = 0; i < pts.length; i++){
        var p = pts[i], a = 1 - (now - p.t) / 520;
        ctx.fillStyle = p.amber ? 'rgba(240,184,96,' + (a * 0.7) + ')' : 'rgba(113,217,245,' + (a * 0.55) + ')';
        var s = (p.amber ? 3 : 2.2) * dpr;
        ctx.fillRect(p.x * dpr - s / 2, p.y * dpr - s / 2, s, s);
        if(i > 0){
          var q = pts[i - 1];
          ctx.strokeStyle = 'rgba(113,217,245,' + (a * 0.14) + ')';
          ctx.lineWidth = dpr;
          ctx.beginPath(); ctx.moveTo(q.x * dpr, q.y * dpr); ctx.lineTo(p.x * dpr, p.y * dpr); ctx.stroke();
        }
      }
      if(pts.length){ requestAnimationFrame(draw); } else { running = false; last = null; }
    }
  })();

  /* ---------- HUD do globo (home) ---------- */
  (function(){
    var sent = $('#hudSent'), lat = $('#hudLat');
    if(!sent) return;
    var count = 0;
    document.addEventListener('net:packet', function(e){
      count++;
      sent.textContent = count.toLocaleString('pt-BR');
      if(lat && e.detail && e.detail.ms) lat.textContent = e.detail.ms + 'ms';
    });
  })();

  /* ---------- ping simulado (sobre) ---------- */
  (function(){
    var run = $('#pingRun'), body = $('#pingBody');
    if(!run || !body) return;
    run.addEventListener('click', function(){
      run.disabled = true;
      body.textContent = '';
      var targets = [
        { host:'confirm-indol.vercel.app', ms:12 + Math.random() * 6 },
        { host:'sistema interno (privado)', ms:9 + Math.random() * 5 },
        { host:'olie-pi.vercel.app', ms:14 + Math.random() * 7 },
        { host:'gateway local (VLAN 10)', ms:1 + Math.random() * 1.5 }
      ];
      targets.forEach(function(t, i){
        setTimeout(function(){
          var line = document.createElement('p');
          line.className = 'ping-line';
          line.append('resposta de ');
          var ok = document.createElement('span'); ok.className = 'ok'; ok.textContent = t.host;
          line.appendChild(ok);
          line.append(': tempo=' + t.ms.toFixed(1) + 'ms');
          var b = document.createElement('span'); b.className = 'ping-bar'; b.style.setProperty('--w', Math.round(t.ms * 4) + 'px');
          line.appendChild(b);
          body.appendChild(line);
          if(i === targets.length - 1){
            setTimeout(function(){
              var s = document.createElement('p');
              s.className = 'ping-line ping-summary';
              s.textContent = '4 pacotes transmitidos, 0% de perda (simulado) — é assim que eu penso sobre front-end também.';
              body.appendChild(s);
              run.disabled = false;
            }, 280);
          }
        }, i * 280);
      });
    });
  })();

  /* ---------- lightbox ---------- */
  var lightbox = (function(){
    var box = $('#lightbox');
    if(!box) return null;
    var img = $('#lbImage'), cap = $('#lbCaption'), prev = $('#lbPrev'), next = $('#lbNext'), close = $('#lbClose');
    var list = [], idx = 0, opener = null;
    function render(){
      var it = list[idx];
      img.src = it.src; img.alt = it.caption;
      cap.textContent = it.caption + ' — ' + (idx + 1) + '/' + list.length;
      prev.style.display = next.style.display = list.length > 1 ? '' : 'none';
    }
    function open(items, start){
      list = items; idx = start || 0; opener = document.activeElement;
      render(); box.classList.add('open'); close.focus();
    }
    function shut(){ box.classList.remove('open'); if(opener && opener.focus) opener.focus(); }
    close.addEventListener('click', shut);
    box.addEventListener('click', function(e){ if(e.target === box) shut(); });
    prev.addEventListener('click', function(){ idx = (idx - 1 + list.length) % list.length; render(); });
    next.addEventListener('click', function(){ idx = (idx + 1) % list.length; render(); });
    document.addEventListener('keydown', function(e){
      if(!box.classList.contains('open')) return;
      if(e.key === 'Escape') shut();
      if(e.key === 'ArrowLeft') prev.click();
      if(e.key === 'ArrowRight') next.click();
    });
    return { open:open };
  })();

  /* ---------- projetos: painel de detalhe + seletor ---------- */
  (function(){
    var detail = $('#projDetail');
    var P = window.PROJECTS;
    if(!detail || !P) return;
    var unitList = $('#unitList');
    var current = -1;

    P.forEach(function(p, i){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'unit-btn'; b.setAttribute('data-status', p.status); b.setAttribute('aria-pressed','false');
      var dot = document.createElement('i'); b.appendChild(dot);
      b.append('U' + String(i + 1).padStart(2,'0') + ' · ' + p.title);
      b.addEventListener('click', function(){ select(i, 'list'); });
      unitList.appendChild(b);
    });

    function el(tag, cls, text){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; return e; }

    function select(i, source){
      i = (i + P.length) % P.length;
      if(i === current) return;
      current = i;
      window.__projIndex = i;
      var p = P[i];

      $('#pdImg').src = p.thumb;
      $('#pdImg').alt = 'Screenshot do projeto ' + p.title;
      $('#pdHost').textContent = p.host || '';
      $('#pdCount').textContent = p.gallery.length > 1 ? p.gallery.length + ' imagens' : '1 imagem';
      $('#pdUnit').textContent = 'U' + String(i + 1).padStart(2,'0') + ' / ' + String(P.length).padStart(2,'0');
      var chip = $('#pdChip');
      chip.className = 'chip ' + p.status;
      chip.textContent = '';
      chip.appendChild(el('i'));
      chip.append(p.statusLabel);
      $('#pdTitle').textContent = p.title;
      $('#pdSub').textContent = p.subtitle;
      $('#pdDesc').textContent = p.desc;
      var tags = $('#pdTags'); tags.textContent = '';
      p.tags.forEach(function(t){ tags.appendChild(el('span', null, t)); });

      var actions = $('#pdActions'); actions.textContent = '';
      if(p.url){
        var a = el('a', 'btn btn-primary');
        a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
        a.append('Ver site ao vivo ');
        a.appendChild(el('span', 'btn-arrow', '↗'));
        actions.appendChild(a);
      }
      var g = el('button', 'btn btn-ghost', p.gallery.length > 1 ? 'Ver screenshots' : 'Ver screenshot');
      g.type = 'button';
      g.addEventListener('click', function(){ lightbox && lightbox.open(p.gallery, 0); });
      actions.appendChild(g);
      var nav = el('div', 'pd-nav');
      var pv = el('button', null, '←'); pv.type = 'button'; pv.setAttribute('aria-label','Projeto anterior');
      var nx = el('button', null, '→'); nx.type = 'button'; nx.setAttribute('aria-label','Próximo projeto');
      pv.addEventListener('click', function(){ select(current - 1, 'nav'); });
      nx.addEventListener('click', function(){ select(current + 1, 'nav'); });
      nav.appendChild(pv); nav.appendChild(nx);
      actions.appendChild(nav);

      $$('.unit-btn', unitList).forEach(function(b, j){ b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });

      detail.classList.remove('swap'); void detail.offsetWidth; detail.classList.add('swap');
      if(history.replaceState) history.replaceState(null, '', '#' + p.slug);
      document.dispatchEvent(new CustomEvent('project:selected', { detail:{ index:i, source:source } }));
    }

    $('#pdShot').addEventListener('click', function(){ lightbox && lightbox.open(P[current].gallery, 0); });
    document.addEventListener('rack:pick', function(e){ select(e.detail.index, 'rack'); });
    // ↑/↓ só trocam de projeto com o mouse ou o foco dentro do rack
    var stage = detail.closest('.rack-stage') || detail;
    var stageActive = false;
    stage.addEventListener('pointerenter', function(){ stageActive = true; });
    stage.addEventListener('pointerleave', function(){ stageActive = stage.contains(document.activeElement); });
    stage.addEventListener('focusin', function(){ stageActive = true; });
    stage.addEventListener('focusout', function(){ setTimeout(function(){ stageActive = stage.matches(':hover') || stage.contains(document.activeElement); }, 0); });
    document.addEventListener('keydown', function(e){
      if(!stageActive) return;
      if(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      if($('#lightbox.open') || $('#term.open')) return;
      if(e.key === 'ArrowDown' || e.key === 'j'){ e.preventDefault(); select(current + 1, 'key'); }
      if(e.key === 'ArrowUp' || e.key === 'k'){ e.preventDefault(); select(current - 1, 'key'); }
    });

    var start = 0;
    var hash = location.hash.slice(1);
    P.forEach(function(p, i){ if(p.slug === hash) start = i; });
    select(start, 'init');
  })();

  /* ---------- GitHub ao vivo ---------- */
  (function(){
    var reposEl = $('#ghRepos'), actEl = $('#ghActivity');
    if(!reposEl || !actEl) return;
    var USER = 'markiimm';
    var COLORS = { JavaScript:'#F0DB4F', TypeScript:'#4C8DFF', HTML:'#E96228', CSS:'#71D9F5', Python:'#4EE39B', Lua:'#8C93FF', Shell:'#9AA6BA', PHP:'#8C93FF' };
    function el(tag, cls, t){ var e = document.createElement(tag); if(cls) e.className = cls; if(t != null) e.textContent = t; return e; }
    function ago(d){
      var m = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
      if(m < 1) return 'agora'; if(m < 60) return 'há ' + m + 'min';
      var h = Math.floor(m / 60); if(h < 24) return 'há ' + h + 'h';
      var dd = Math.floor(h / 24); if(dd < 30) return 'há ' + dd + 'd';
      var mo = Math.floor(dd / 30); if(mo < 12) return 'há ' + mo + 'm';
      return 'há ' + Math.floor(mo / 12) + 'a';
    }
    function fail(c, label){
      c.textContent = '';
      var p = el('p', 'gh-error', 'não consegui carregar ' + label + ' agora (limite da API do GitHub) — ');
      var a = el('a', null, 'ver direto no GitHub'); a.href = 'https://github.com/' + USER; a.target = '_blank'; a.rel = 'noopener';
      p.appendChild(a); c.appendChild(p);
    }
    fetch('https://api.github.com/users/' + USER + '/repos?sort=updated&per_page=12').then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(repos){
      repos = repos.filter(function(r){ return !r.fork; }).sort(function(a, b){ return new Date(b.pushed_at) - new Date(a.pushed_at); }).slice(0, 5);
      reposEl.textContent = '';
      if(!repos.length) return fail(reposEl, 'os repositórios');
      repos.forEach(function(r){
        var row = el('a', 'gh-repo-row'); row.href = r.html_url; row.target = '_blank'; row.rel = 'noopener';
        var main = el('div', 'gh-repo-main');
        main.appendChild(el('span', 'gh-repo-name', r.name));
        main.appendChild(el('span', 'gh-repo-desc', r.description || 'sem descrição'));
        var meta = el('div', 'gh-repo-meta');
        if(r.language){ var l = el('span', 'gh-lang'); var d = el('i'); d.style.background = COLORS[r.language] || 'var(--muted-2)'; l.appendChild(d); l.append(r.language); meta.appendChild(l); }
        meta.appendChild(el('span', 'gh-stars', '★ ' + r.stargazers_count));
        row.appendChild(main); row.appendChild(meta); reposEl.appendChild(row);
      });
    }).catch(function(){ fail(reposEl, 'os repositórios'); });

    function describe(e){
      var name = e.repo.name.split('/')[1] || e.repo.name, url = 'https://github.com/' + e.repo.name;
      switch(e.type){
        case 'PushEvent': var br = (e.payload.ref || '').split('/').pop(); return { name:name, msg: br ? 'push → ' + br : 'push', url: e.payload.head ? url + '/commit/' + e.payload.head : url };
        case 'CreateEvent':
          if(e.payload.ref_type === 'repository') return { name:name, msg:'repositório criado', url:url };
          if(e.payload.ref_type === 'branch') return { name:name, msg:'branch criada · ' + e.payload.ref, url:url };
          return null;
        case 'PullRequestEvent': return { name:name, msg:('PR ' + e.payload.action + ': ' + e.payload.pull_request.title).slice(0, 64), url:e.payload.pull_request.html_url };
        case 'IssuesEvent': return { name:name, msg:('issue ' + e.payload.action + ': ' + e.payload.issue.title).slice(0, 64), url:e.payload.issue.html_url };
        case 'WatchEvent': return { name:name, msg:'deu star', url:url };
        case 'PublicEvent': return { name:name, msg:'repositório tornado público', url:url };
        default: return null;
      }
    }
    fetch('https://api.github.com/users/' + USER + '/events/public?per_page=30').then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(evs){
      var rows = evs.map(function(e){ return { e:e, d:describe(e) }; }).filter(function(x){ return x.d; }).slice(0, 6);
      actEl.textContent = '';
      if(!rows.length){ actEl.appendChild(el('p', 'gh-loading', 'sem atividade pública recente')); return; }
      rows.forEach(function(x){
        var row = el('a', 'gh-activity-row'); row.href = x.d.url; row.target = '_blank'; row.rel = 'noopener';
        row.appendChild(el('span', 'gh-activity-repo', x.d.name));
        row.appendChild(el('span', 'gh-activity-msg', x.d.msg));
        row.appendChild(el('span', 'gh-activity-time', ago(x.e.created_at)));
        actEl.appendChild(row);
      });
    }).catch(function(){ fail(actEl, 'a atividade'); });
  })();

  /* ---------- contato: handshake TCP ---------- */
  (function(){
    var body = $('#hsBody'), list = $('#contactList');
    if(!body) return;
    var lines = [
      ['m', '$ ', 'w', 'connect visitante → marcos:443'],
      ['dir', 'SYN     →', 'm', '  pedido de conexão enviado'],
      ['dir', 'SYN-ACK ←', 'm', '  marcos respondeu em 12ms'],
      ['dir', 'ACK     →', 'm', '  confirmado'],
      ['ok', '✓ conexão estabelecida.', 'm', ' canal aberto para vagas de front-end júnior.']
    ];
    function show(){
      body.textContent = '';
      lines.forEach(function(l, i){
        setTimeout(function(){
          var p = document.createElement('p'); p.className = 'hs-line';
          var a = document.createElement('span'); a.className = l[0]; a.textContent = l[1];
          var b = document.createElement('span'); b.className = l[2]; b.textContent = l[3];
          p.appendChild(a); p.appendChild(b);
          body.appendChild(p);
          if(i === lines.length - 1){
            var cur = document.createElement('p'); cur.className = 'hs-line';
            cur.append('$ '); var c = document.createElement('span'); c.className = 'hs-cursor'; cur.appendChild(c);
            body.appendChild(cur);
            list && list.classList.add('up');
            document.dispatchEvent(new CustomEvent('net:connected'));
          }
        }, reduce ? 0 : 450 + i * 520);
      });
    }
    show();
    var again = $('#hsAgain');
    if(again) again.addEventListener('click', function(){ list && list.classList.remove('up'); show(); });
  })();

  /* ---------- copiar e-mail ---------- */
  $$('[data-copy]').forEach(function(b){
    b.addEventListener('click', function(e){
      e.preventDefault(); e.stopPropagation();
      var v = b.getAttribute('data-copy');
      (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function(){ toast('copiado: ' + v); }, function(){ toast(v); });
    });
  });

  /* =========================================================
     Terminal secreto — Ctrl+K ou ` em qualquer página
     ========================================================= */
  (function(){
    var term = document.createElement('div');
    term.className = 'term'; term.id = 'term';
    term.setAttribute('role','dialog'); term.setAttribute('aria-modal','true'); term.setAttribute('aria-label','Terminal');
    term.innerHTML =
      '<div class="term-win">' +
        '<div class="term-top"><div class="gh-dots"><span></span><span></span><span></span></div><span>visitante@marcos: ~</span><button class="t-close" type="button">esc para fechar</button></div>' +
        '<div class="term-out" id="termOut" aria-live="polite"></div>' +
        '<form class="term-in" id="termForm" autocomplete="off"><label for="termInput">visitante@marcos:~$</label><input id="termInput" spellcheck="false" autocapitalize="off" aria-label="Comando"></form>' +
      '</div>';
    document.body.appendChild(term);
    var out = $('#termOut', term), form = $('#termForm', term), input = $('#termInput', term);
    var hist = [], hi = 0, booted = false, opener = null;

    function line(parts){
      var p = document.createElement('p');
      (Array.isArray(parts) ? parts : [['', parts]]).forEach(function(x){
        if(x[2]){ var a = document.createElement('a'); a.href = x[2]; a.textContent = x[1]; if(/^http/.test(x[2])){ a.target = '_blank'; a.rel = 'noopener'; } p.appendChild(a); return; }
        var s = document.createElement('span'); if(x[0]) s.className = x[0]; s.textContent = x[1]; p.appendChild(s);
      });
      out.appendChild(p); out.scrollTop = out.scrollHeight;
    }
    function slow(list, gap){
      list.forEach(function(l, i){ setTimeout(function(){ line(l); }, i * (gap || 160)); });
    }
    var pages = { inicio:'index.html', home:'index.html', sobre:'sobre.html', jornada:'sobre.html', projetos:'projetos.html', contato:'contato.html' };

    var cmds = {
      help: function(){
        line([['w','comandos disponíveis:']]);
        [['whoami','quem é o Marcos'],['ls','lista as páginas'],['cd <página>','navega (sobre, projetos, contato)'],['projetos','lista o rack de projetos'],['stack','tecnologias e nível atual'],['ping marcos','testa se estou disponível'],['traceroute contato','o caminho até mim'],['curriculo','baixa o currículo em PDF'],['sudo contratar','você sabe o que fazer'],['clear','limpa a tela'],['exit','fecha o terminal']]
          .forEach(function(c){ line([['c', ('  ' + c[0]).padEnd(22)], ['m', c[1]]]); });
      },
      whoami: function(){
        line([['w','Marcos Vinicius'], ['m',' — 21 anos, São Paulo']]);
        line('front-end júnior (React, Tailwind) que configura MikroTik, VLAN e VPN no dia a dia.');
        line([['m','resumo: entendo a rede por trás da tela.']]);
      },
      ls: function(){ line([['c','inicio/  sobre/  projetos/  contato/  '], ['a','curriculo.pdf']]); },
      cd: function(arg){
        var k = (arg || '').replace(/[\/.]/g,'').toLowerCase();
        if(!k || k === '~'){ k = 'inicio'; }
        if(!pages[k]){ line([['a','cd: '], ['', 'página não encontrada: ' + arg]]); return; }
        line([['m','abrindo ' + pages[k] + '…']]);
        setTimeout(function(){ location.href = pages[k]; }, 350);
      },
      projetos: function(){
        (window.PROJECTS || []).forEach(function(p, i){
          var st = p.status === 'live' ? 'g' : (p.status === 'wip' ? 'a' : 'm');
          line([['m', 'U' + String(i + 1).padStart(2,'0') + '  '], [st, '● '], ['w', p.title.padEnd(24)], ['m', p.subtitle]]);
        });
        line([['m','→ '], ['', 'abrir o rack 3D', 'projetos.html']]);
      },
      stack: function(){
        [['HTML5 / CSS3','██████████','domino'],['SQL','████████░░','domino'],['Git / GitHub','████████░░','domino'],['JavaScript','██████░░░░','em prática'],['React / Tailwind','█████░░░░░','em prática'],['MikroTik / pfSense','████████░░','no trabalho']]
          .forEach(function(s){ line([['w', s[0].padEnd(20)], ['c', s[1] + '  '], ['m', s[2]]]); });
      },
      ping: function(arg){
        var host = arg || 'marcos';
        line([['m','PING ' + host + ' (São Paulo, BR): 56 bytes de dados']]);
        var l = [];
        for(var i = 0; i < 4; i++) l.push([['', '64 bytes de ' + host + ': seq=' + i + ' tempo=' + (10 + Math.random() * 6).toFixed(1) + 'ms']]);
        l.push([['g', '--- ' + host + ' está online. 0% de perda. disponível para vagas. ---']]);
        slow(l, 300);
      },
      traceroute: function(){
        slow([
          [['m',' 1  '], ['', 'seu-navegador          '], ['m','0.4ms']],
          [['m',' 2  '], ['', 'portfolio.vercel.app   '], ['m','8.1ms']],
          [['m',' 3  '], ['', 'curiosidade.local      '], ['m','9.7ms']],
          [['m',' 4  '], ['', 'vontade-de-aprender    '], ['m','10.2ms']],
          [['m',' 5  '], ['g', 'mavsoares.oliveira@gmail.com', 'mailto:mavsoares.oliveira@gmail.com']],
          [['g','destino alcançado ✓']]
        ], 260);
      },
      curriculo: function(){
        line([['m','baixando '], ['', 'curriculo-marcos-vinicius.pdf', 'curriculo-marcos-vinicius.pdf']]);
        var a = document.createElement('a'); a.href = 'curriculo-marcos-vinicius.pdf'; a.download = ''; document.body.appendChild(a); a.click(); a.remove();
      },
      contato: function(){
        line([['w','e-mail    '], ['', 'mavsoares.oliveira@gmail.com', 'mailto:mavsoares.oliveira@gmail.com']]);
        line([['w','linkedin  '], ['', 'in/marcovinicius1', 'https://www.linkedin.com/in/marcovinicius1/']]);
        line([['w','github    '], ['', 'github.com/markiimm', 'https://github.com/markiimm']]);
        line([['w','whatsapp  '], ['', '(11) 93954-7919', 'https://wa.me/5511939547919']]);
      },
      sudo: function(arg){
        if(/contrat|hire/.test(arg || '')){
          slow([
            [['m','[sudo] senha para recrutador: '], ['', '********']],
            [['g','permissão concedida.']],
            [['c','iniciando processo de contratação… ██████████ 100%']],
            [['w','abrindo seu e-mail. obrigado por chegar até aqui :)']]
          ], 420);
          setTimeout(function(){ location.href = 'mailto:mavsoares.oliveira@gmail.com?subject=' + encodeURIComponent('Vaga de front-end júnior'); }, 1900);
        } else {
          line([['a','sudo: '], ['', 'nem tudo pode ser forçado. tente "sudo contratar".']]);
        }
      },
      clear: function(){ out.textContent = ''; },
      exit: function(){ close(); }
    };
    cmds.cv = cmds.curriculo; cmds.hire = function(){ cmds.sudo('contratar'); }; cmds.contratar = cmds.hire;

    function run(raw){
      var v = raw.trim();
      line([['g','visitante@marcos:~$ '], ['w', v]]);
      if(!v) return;
      hist.push(v); hi = hist.length;
      var parts = v.split(/\s+/), name = parts[0].toLowerCase(), arg = parts.slice(1).join(' ');
      if(name === 'sudo') return cmds.sudo(arg.toLowerCase());
      if(cmds[name]) return cmds[name](arg);
      if(pages[name]) return cmds.cd(name);
      line([['a', 'comando não encontrado: '], ['', name], ['m', ' — digite help']]);
    }

    function open(){
      opener = document.activeElement;
      term.classList.add('open');
      if(!booted){
        booted = true;
        slow([
          [['m','marcOS 1.0 — conexão segura estabelecida']],
          [['c','bem-vindo(a), visitante. você achou o terminal secreto.']],
          [['m','digite '], ['w','help'], ['m',' para ver os comandos.']]
        ], 120);
      }
      setTimeout(function(){ input.focus(); }, 30);
    }
    function close(){ term.classList.remove('open'); if(opener && opener.focus) opener.focus(); }
    window.openTerminal = open;

    form.addEventListener('submit', function(e){ e.preventDefault(); run(input.value); input.value = ''; });
    input.addEventListener('keydown', function(e){
      if(e.key === 'ArrowUp'){ e.preventDefault(); if(hi > 0){ hi--; input.value = hist[hi]; } }
      if(e.key === 'ArrowDown'){ e.preventDefault(); if(hi < hist.length - 1){ hi++; input.value = hist[hi]; } else { hi = hist.length; input.value = ''; } }
      if(e.key === 'Tab'){
        e.preventDefault();
        var v = input.value.toLowerCase();
        var all = Object.keys(cmds).concat(['cd sobre','cd projetos','cd contato','ping marcos','traceroute contato','sudo contratar']);
        var m = all.filter(function(c){ return c.indexOf(v) === 0; });
        if(m.length === 1) input.value = m[0];
        else if(m.length > 1) line([['m', m.join('   ')]]);
      }
    });
    term.addEventListener('click', function(e){ if(e.target === term) close(); });
    $('.t-close', term).addEventListener('click', close);
    document.addEventListener('keydown', function(e){
      var typing = document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement !== input;
      if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){ e.preventDefault(); term.classList.contains('open') ? close() : open(); return; }
      if(e.key === '`' && !typing && !term.classList.contains('open')){ e.preventDefault(); open(); return; }
      if(e.key === 'Escape' && term.classList.contains('open')) close();
    });
    $$('[data-terminal]').forEach(function(b){ b.addEventListener('click', open); });
  })();
})();
