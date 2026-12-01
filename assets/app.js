{
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const L = 'ABCD';
const store = {
  get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};

/* ---------- mobile chapter navigator ---------- */
const toc = $('.toc');
if (toc) {
  const links = [...toc.querySelectorAll('a')];
  const btn = document.createElement('button');
  btn.className = 'mnav-btn'; btn.type = 'button'; btn.textContent = '☰ 本章目录';
  btn.setAttribute('aria-haspopup', 'dialog');
  const top = document.createElement('button');
  top.className = 'mnav-top'; top.type = 'button'; top.textContent = '↑'; top.setAttribute('aria-label', '回到顶部'); top.hidden = true;
  const nav = document.createElement('div');
  nav.className = 'mnav'; nav.setAttribute('role', 'dialog'); nav.setAttribute('aria-label', '本章目录');
  nav.innerHTML = '<div class="sheet2"><div class="hd"><b>本章目录</b><button type="button" aria-label="关闭">✕</button></div>' +
    links.map(a => `<a href="${a.getAttribute('href')}" class="${a.className}">${a.innerHTML}</a>`).join('') + '</div>';
  document.body.append(btn, top, nav);
  const close = () => { nav.classList.remove('open'); btn.focus(); };
  btn.addEventListener('click', () => {
    // highlight the section currently on screen
    let cur = null;
    links.forEach(a => { const t = document.querySelector(a.getAttribute('href')); if (t && t.getBoundingClientRect().top < 120) cur = a.getAttribute('href'); });
    nav.querySelectorAll('a').forEach(a => a.classList.toggle('cur', a.getAttribute('href') === cur));
    nav.classList.add('open');
    const c = nav.querySelector('a.cur'); if (c) c.scrollIntoView({block: 'center'});
  });
  nav.addEventListener('click', e => { if (e.target === nav || e.target.closest('.hd button')) close(); else if (e.target.closest('a')) nav.classList.remove('open'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) close(); });
  top.addEventListener('click', () => window.scrollTo({top: 0, behavior: 'smooth'}));
  addEventListener('scroll', () => { top.hidden = scrollY < 600; }, {passive: true});
}

/* ---------- video ---------- */
const vbox = $('#vbox');
if (vbox && window.VIDEOS) {
  const n = vbox.dataset.ch, v = window.VIDEOS[n] || {};
  let h = '';
  if (v.local) {
    h += `<h3 style="margin:0 0 8px">本站教学视频：步骤演示</h3><div class="video"><video controls preload="metadata" src="${esc(v.local)}" poster="${esc(v.poster||'')}"></video></div>`;
  }
  const yts = (v.youtube || []);
  if (yts.length) {
    h += `<h3 style="margin:${h ? 22 : 0}px 0 4px">推荐 YouTube 视频教学</h3><div class="vlist">` + yts.map(y => {
      const src = y.list ? `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(y.list)}` : `https://www.youtube-nocookie.com/embed/${encodeURIComponent(y.id)}`;
      return `<div class="yt"><div class="video"><iframe src="${src}" title="${esc(y.title)}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div><p>${esc(y.title)}</p></div>`;
    }).join('') + `</div>`;
  }
  const qs = v.search || [];
  if (qs.length) {
    h += `<div class="links">` + qs.map(q => `<a href="https://www.youtube.com/results?search_query=${encodeURIComponent(q)}" target="_blank" rel="noopener">🔎 YouTube：${esc(q)}</a><a href="https://search.bilibili.com/all?keyword=${encodeURIComponent(q)}" target="_blank" rel="noopener">🔎 Bilibili：${esc(q)}</a>`).join('') + `</div>`;
  }
  vbox.innerHTML = h || '<p>老师尚未加入视频。</p>';
}

/* ---------- graded homework (Google Forms) ---------- */
const hw = $('#hw');
if (hw && window.FORMS && window.FORMS[window.CH]) {
  hw.innerHTML = `<div class="tip" style="margin-top:0"><b>📝 计分作业（Google Forms）</b><br>本章作业以 100 分计算（选择题 10 题 × 5 分 + 问答题 5 题 × 10 分）。请用学校帐号（@foonyew.edu.my）登入作答，每人只能提交一次。<div class="btns" style="margin-top:10px"><a class="btn" href="${esc(window.FORMS[window.CH])}" target="_blank" rel="noopener">开始计分作业 →</a></div></div><p style="color:var(--mut)">下面是同样题目的<b>自我练习</b>（不计分），可以先练习再去作答。</p>`;
}

/* ---------- quiz ---------- */
const qbox = $('#qbox');
if (qbox && window.QUIZ) {
  const Q = window.QUIZ, key = 'excel-quiz-' + window.CH;
  const saved = store.get(key) || {mcq:{}, sa:{}};
  let h = '<h3>一、选择题</h3>';
  Q.mcq.forEach((q, i) => {
    h += `<div class="q" data-i="${i}"><div class="qt">${i+1}. ${esc(q.q)}</div>` +
      q.o.map((o, j) => `<label><input type="radio" name="m${i}" value="${j}" ${saved.mcq[i]===j?'checked':''}><span>（${L[j]}）${esc(o)}</span></label>`).join('') +
      `<div class="ex"></div></div>`;
  });
  h += `<div class="btns" style="margin:14px 0"><button class="btn" id="sub" type="button">提交批改</button><button class="btn o" id="rst" type="button">重新作答</button></div><div id="res" aria-live="polite"></div>`;
  h += '<h3 style="margin-top:30px">二、问答题</h3>';
  Q.sa.forEach((q, i) => {
    h += `<div class="q"><div class="qt">${i+1}. ${esc(q.q)}</div><label for="sa${i}" class="sr" style="display:none">答案</label><textarea id="sa${i}" data-i="${i}" placeholder="在这里写下你的答案……">${esc(saved.sa[i]||'')}</textarea></div>`;
  });
  h += `<div class="btns" style="margin-top:10px"><button class="btn o" id="cp" type="button">复制我的问答题答案</button></div><p id="cpm" style="color:var(--g2)"></p>`;
  qbox.innerHTML = h;
  qbox.addEventListener('change', e => {
    if (e.target.type === 'radio') { saved.mcq[+e.target.name.slice(1)] = +e.target.value; store.set(key, saved); }
  });
  qbox.addEventListener('input', e => {
    if (e.target.tagName === 'TEXTAREA') { saved.sa[e.target.dataset.i] = e.target.value; store.set(key, saved); }
  });
  $('#sub').addEventListener('click', () => {
    let score = 0, blank = 0;
    Q.mcq.forEach((q, i) => {
      const box = qbox.querySelector(`.q[data-i="${i}"]`);
      const pick = box.querySelector('input:checked');
      box.classList.remove('ok','no');
      box.querySelectorAll('label').forEach(l => l.classList.remove('right','wrong'));
      if (!pick) { blank++; return; }
      const v = +pick.value, labs = box.querySelectorAll('label');
      labs[q.a].classList.add('right');
      if (v === q.a) { score++; box.classList.add('ok'); box.querySelector('.ex').innerHTML = '✔ 答对了！' + esc(q.e); }
      else { labs[v].classList.add('wrong'); box.classList.add('no'); box.querySelector('.ex').innerHTML = `✘ 正确答案是（${L[q.a]}）。` + esc(q.e); }
    });
    $('#res').innerHTML = `<p class="score">得分：${score} / ${Q.mcq.length}</p>` + (blank ? `<p>还有 ${blank} 题没有作答。</p>` : (score === Q.mcq.length ? '<p>🎉 全部答对，太棒了！</p>' : '<p>看看错题下方的解析，再试一次吧！</p>'));
    $('#res').scrollIntoView({behavior:'smooth', block:'center'});
  });
  $('#rst').addEventListener('click', () => {
    saved.mcq = {}; store.set(key, saved);
    qbox.querySelectorAll('input[type=radio]').forEach(r => r.checked = false);
    qbox.querySelectorAll('.q').forEach(b => { b.classList.remove('ok','no'); b.querySelectorAll('label').forEach(l => l.classList.remove('right','wrong')); });
    $('#res').innerHTML = '';
  });
  $('#cp').addEventListener('click', async () => {
    const txt = `Chapter ${window.CH} 问答题\n\n` + Q.sa.map((q, i) => `${i+1}. ${q.q}\n答：${saved.sa[i]||''}`).join('\n\n');
    try { await navigator.clipboard.writeText(txt); $('#cpm').textContent = '已复制！可贴到 Google Classroom、WhatsApp 或电邮交给老师。'; }
    catch (e) { $('#cpm').textContent = '无法自动复制，请手动选取文字复制。'; }
  });
}
}
