(() => {
  const wIn = document.getElementById('weightInput');
  const hIn = document.getElementById('heightInput');
  const btn = document.getElementById('calcBtn');
  const bmiD = document.getElementById('bmiDisplay');
  const catD = document.getElementById('categoryDisplay');
  const tBody = document.querySelector('#bmiTable tbody');
  const histC = document.getElementById('historyContainer');
  const clearB = document.getElementById('clearHistoryBtn');
  const KEY = 'bmi_history_json';

  let cats = [];
  if (typeof bmiData !== 'undefined' && bmiData.categories) cats = bmiData.categories;

  const getBMI = (w, h) => (w > 0 && h > 0) ? w / ((h / 100) ** 2) : null;

  const getCat = (bmi) => {
    if (bmi === null || isNaN(bmi)) return null;
    if (bmi < 18.5) return 'underweight';
    if (bmi <= 24.9) return 'normal';
    if (bmi <= 29.9) return 'overweight';
    if (bmi <= 34.9) return 'obese1';
    if (bmi <= 39.9) return 'obese2';
    return 'obese3';
  };

  const info = (key) => cats.find(c => c.key === key) || null;
  const name = (key) => { const i = info(key); return i ? i.name : ''; };
  const color = (key) => { const i = info(key); return i ? i.color : '#e2e8f0'; };

  function highlight(cat) {
    tBody.querySelectorAll('tr').forEach(row => {
      row.classList.remove('active-row');
      const dot = row.querySelector('.status-dot');
      if (dot) dot.classList.remove('green-mark');
    });
    if (!cat) return;
    const tr = tBody.querySelector(`tr[data-cat="${cat}"]`);
    if (tr) {
      tr.classList.add('active-row');
      const dot = tr.querySelector('.status-dot');
      if (dot) dot.classList.add('green-mark');
    }
  }

  function updUI(bmi, cat) {
    if (bmi !== null && !isNaN(bmi)) {
      bmiD.textContent = bmi.toFixed(1);
      catD.textContent = name(cat);
      catD.style.background = color(cat);
    } else {
      bmiD.textContent = '';
      catD.textContent = 'ожидание';
      catD.style.background = '#e2e8f0';
    }
    highlight(cat);
  }

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const save = (arr) => localStorage.setItem(KEY, JSON.stringify(arr));

  const add = (w, h, bmi, cat) => {
    const hist = load();
    hist.unshift({ weight: +w, height: +h, bmi: bmi ? +bmi.toFixed(1) : null, category: cat || 'unknown', date: new Date().toISOString() });
    if (hist.length > 10) hist.pop();
    save(hist);
    render();
  };

  const render = () => {
    const hist = load();
    histC.innerHTML = '';
    if (!hist.length) { histC.innerHTML = '<div class="empty-history">Нет записей</div>'; return; }
    hist.forEach(item => {
      const d = new Date(item.date);
      const t = d.toLocaleString('ru-RU', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' });
      const div = document.createElement('div');
      div.className = 'history-item';
      div.innerHTML = `<span><strong>${item.bmi ?? ''}</strong> ИМТ, ${item.weight}кг, ${item.height}см</span>
        <span style="display:flex;gap:8px;align-items:center;">
          <span class="history-badge" style="background:${color(item.category)}">${name(item.category)}</span>
          <span style="color:#64748b;font-size:0.75rem;">${t}</span></span>`;
      histC.appendChild(div);
    });
  };

  const clear = () => { localStorage.removeItem(KEY); render(); updUI(null, null); };

  const calc = () => {
    const w = parseFloat(wIn.value), h = parseFloat(hIn.value);
    if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) { alert('Введите положительные числа'); return; }
    const bmi = getBMI(w, h), cat = getCat(bmi);
    updUI(bmi, cat);
    add(w, h, bmi, cat);
  };

  const hist = load();
  if (hist.length) {
    const last = hist[0];
    wIn.value = last.weight;
    hIn.value = last.height;
    updUI(getBMI(last.weight, last.height), getCat(getBMI(last.weight, last.height)));
  } else updUI(null, null);
  render();

  btn.addEventListener('click', calc);
  [wIn, hIn].forEach(el => el.addEventListener('keypress', e => { if (e.key === 'Enter') { e.preventDefault(); calc(); } }));
  clearB.addEventListener('click', () => { if (confirm('Удалить всю историю?')) clear(); });
})();