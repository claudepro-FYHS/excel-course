{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let PW = null;
try { PW = sessionStorage.getItem('excel-tpw'); } catch (e) {}

async function unlock(pw) {
  const buf = await TCrypto.fetchDecrypt('teacher/data.enc', pw);
  const data = JSON.parse(new TextDecoder().decode(buf));
  PW = pw;
  try { sessionStorage.setItem('excel-tpw', pw); } catch (e) {}
  render(data);
}

function save(buf, name, type) {
  const url = URL.createObjectURL(new Blob([buf], {type}));
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function render(d) {
  $('#lock').hidden = true;
  const t = $('#tarea'); t.hidden = false;
  const cards = d.chapters.map(c => `
  <div class="tcard" style="--c:${esc(c.color)}">
    <h3>Chapter ${c.n}　${esc(c.zh)} <small style="color:var(--mut);font-weight:400">${esc(c.en)}</small></h3>
    <div class="btns" style="margin-top:10px">
      <button class="btn dl" data-f="ppt${c.n}.enc" data-name="Excel-Ch${c.n}-${esc(c.en).replace(/[^A-Za-z0-9]+/g,'-')}.pptx" data-type="application/vnd.openxmlformats-officedocument.presentationml.presentation">⬇ PowerPoint（${c.slides} 页）</button>
      <a class="btn o" href="ch${c.n}.html">学生页面</a>
      <a class="btn o" href="pdf/ch${c.n}.pdf" download>学生 PDF</a>
      
    </div>
    <details><summary>选择题答案（10 题）</summary>
      <div class="key">${c.mcq.map((q,i)=>`<span>${i+1}. <b>${q.a}</b></span>`).join('')}</div>
      ${c.mcq.map((q,i)=>`<div class="sa"><b>${i+1}. ${esc(q.q)}</b>答案：（${q.a}）${esc(q.opt)}　— ${esc(q.e)}</div>`).join('')}
    </details>
    <details><summary>问答题参考答案（5 题）</summary>
      ${c.sa.map((q,i)=>`<div class="sa"><b>${i+1}. ${esc(q.q)}</b>${esc(q.a)}</div>`).join('')}
    </details>
    ${c.notes.length ? `<details><summary>教学提示</summary><ul>${c.notes.map(x=>`<li><b>${esc(x.t)}</b>：${esc(x.note)}</li>`).join('')}</ul></details>` : ''}
  </div>`).join('');
  t.innerHTML = `
  <div style="padding:30px 0 0;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:flex-end">
    <div><h1 style="margin:0;font-size:clamp(28px,4vw,42px)">老师专区 <span class="badge">TEACHER</span></h1>
    <p style="color:var(--mut);margin:6px 0 0">PowerPoint 教学简报、练习答案、教学提示。这些内容不会出现在学生页面。</p></div>
    <div class="btns"><button class="btn am dl" data-f="answer-key.enc" data-name="Excel-练习答案-教师版.pdf" data-type="application/pdf">⬇ 全部答案 PDF（教师版）</button>
    <button class="btn o" id="out" type="button">登出</button></div>
  </div>
  <p id="msg" role="status" style="color:var(--g2);min-height:1.5em"></p>
  <div class="tch">${cards}</div>
  <div class="panel"><h2>🏅 练习专区的分数在哪里？</h2>
  <p>练习专区的分数、徽章和学生的问答题答案都记录在你的 Google Sheet「Excel 练习专区」：</p>
  <ul><li><b>成绩汇总</b>：每位学生 5 份练习的最高分、平均分、铜/银/金徽章数和徽章加分。</li>
  <li><b>问答题批改</b>：学生答案、系统自动给分；在黄色的“老师改分”栏填入分数即可覆盖自动分。</li>
  <li><b>题库与答案</b>：全部题目、正确答案、参考答案与关键字。</li>
  <li>Sheet 菜单「练习专区 → 同步成绩到 Classroom」可把平均分和徽章加分写入各班 Classroom。</li></ul></div>
  <div class="panel"><h2>如何更换或加入自己的教学视频？</h2>
  <ol><li>把自己录制的视频上传到 YouTube（可设为“不公开 Unlisted”）。</li>
  <li>复制视频网址中 <code>v=</code> 后面的 11 位代码，例如 <code>wg3R5LdQ56k</code>。</li>
  <li>打开网站文件 <code>assets/videos.js</code>，在对应章节的 <code>youtube</code> 清单加入 <code>{id:"代码", title:"标题"}</code>，存档后重新上传即可。</li>
  <li>也可以把自己录的 mp4 放进 <code>video/</code> 资料夹，并在该章加上 <code>local: "video/文件名.mp4"</code>。</li></ol></div>`;
  t.querySelectorAll('.dl').forEach(b => b.addEventListener('click', async () => {
    const m = $('#msg'); m.textContent = '正在解密并下载……';
    try { save(await TCrypto.fetchDecrypt('teacher/' + b.dataset.f, PW), b.dataset.name, b.dataset.type); m.textContent = '下载完成：' + b.dataset.name; }
    catch (e) { m.textContent = '下载失败：' + e.message; }
  }));
  $('#out').addEventListener('click', () => { try { sessionStorage.removeItem('excel-tpw'); } catch (e) {} location.reload(); });
}

$('#lf').addEventListener('submit', async e => {
  e.preventDefault();
  const err = $('#err'); err.textContent = '正在验证……';
  try { await unlock($('#pw').value); err.textContent = ''; }
  catch (x) { err.textContent = (location.protocol === 'file:') ? '老师专区需要放在网站上（https）才能使用，请参考部署说明。' : '密码不正确，请再试一次。'; }
});
if (PW) unlock(PW).catch(() => {});
}
