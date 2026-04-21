class Pedido {
  constructor(produccion, entrega, prioridad) {
    this.produccion = produccion;
    this.entrega = entrega;
    this.prioridad = prioridad;
  }
}

const COLORES = ['#378ADD','#1D9E75','#D85A30','#D4537E','#BA7517','#7F77DD','#639922','#5DCAA5'];

let pedidos = [];
let sorting = false;
let swapCount = 0;
let compCount = 0;

const ALGORITMOS = {
  bubble: 'Bubble Sort',
  insertion: 'Insertion Sort',
  selection: 'Selection Sort',
  shell: 'Shell Sort'
};

function actualizarBotonOrdenar() {
  const algoritmo = document.getElementById('algoritmo').value;
  const nombre = ALGORITMOS[algoritmo] || 'Ordenar';
  document.getElementById('btnOrdenar').textContent = `Ordenar con ${nombre}`;
}

function getAlgoritmo() {
  return document.getElementById('algoritmo').value;
}

function generarPedidos() {
  if (sorting) return;
  const n = parseInt(document.getElementById('cantidad').value);
  pedidos = [];
  for (let i = 0; i < n; i++) {
    pedidos.push(new Pedido(
      Math.floor(Math.random() * 95) + 5,
      Math.floor(Math.random() * 95) + 5,
      Math.floor(Math.random() * 5) + 1
    ));
  }
  swapCount = 0;
  compCount = 0;
  document.getElementById('s-swaps').textContent = '0';
  document.getElementById('s-comps').textContent = '0';
  document.getElementById('s-total').textContent = pedidos.length;
  document.getElementById('mejor-card').style.display = 'none';
  document.getElementById('btnOrdenar').disabled = false;
  renderTabla();
  renderBarras();
  setStatus('Pedidos generados. Presiona "Ordenar" para iniciar el ordenamiento.');
  actualizarBotonOrdenar();
}

function renderTabla(ci = -1, cj = -1) {
  const tbody = document.getElementById('tbody');
  tbody.innerHTML = '';
  pedidos.forEach((p, i) => {
    const tr = document.createElement('tr');
    if (i === ci || i === cj) tr.classList.add('hl');
    tr.innerHTML = `
      <td>${i + 1}</td>
      <td>${p.produccion}</td>
      <td>${p.entrega}</td>
      <td><span class="prio-badge p${p.prioridad}">${p.prioridad}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function renderBarras(ci = -1, cj = -1, sortedFrom = 999) {
  const criterio = document.getElementById('criterio').value;
  const viz = document.getElementById('viz-area');
  viz.innerHTML = '';
  const maxVal = Math.max(...pedidos.map(p => p[criterio]));
  pedidos.forEach((p, i) => {
    const val = p[criterio];
    const h = Math.max(20, Math.round((val / maxVal) * 175));
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = h + 'px';
    if (i === ci || i === cj) {
      bar.style.background = '#E24B4A';
    } else if (i >= sortedFrom) {
      bar.style.background = '#1D9E75';
    } else {
      bar.style.background = COLORES[i % COLORES.length];
    }
    bar.textContent = val;
    const lbl = document.createElement('span');
    lbl.className = 'bar-idx';
    lbl.textContent = i + 1;
    bar.appendChild(lbl);
    viz.appendChild(bar);
  });
}

function setStatus(txt) {
  document.getElementById('status-bar').textContent = txt;
}

async function ordenarPedidos() {
  if (sorting) return;
  sorting = true;
  document.getElementById('btnOrdenar').disabled = true;
  document.getElementById('btnGenerar').disabled = true;
  swapCount = 0;
  compCount = 0;

  const criterio = document.getElementById('criterio').value;
  const orden = document.getElementById('orden').value;
  const algoritmo = getAlgoritmo();
  const delay = parseInt(document.getElementById('velocidad').value);
  const nombreAlg = ALGORITMOS[algoritmo] || 'ordenamiento';

  document.getElementById('s-swaps').textContent = '0';
  document.getElementById('s-comps').textContent = '0';
  setStatus(`Ordenando con ${nombreAlg}...`);

  if (algoritmo === 'insertion') {
    await insertionSort(criterio, orden, delay);
  } else if (algoritmo === 'selection') {
    await selectionSort(criterio, orden, delay);
  } else if (algoritmo === 'shell') {
    await shellSort(criterio, orden, delay);
  } else {
    await bubbleSort(criterio, orden, delay);
  }

  renderBarras(-1, -1, 0);
  renderTabla();
  mostrarPrioritario();
  setStatus(`Ordenamiento completado con ${nombreAlg}. ${compCount} comparaciones, ${swapCount} intercambios.`);
  sorting = false;
  document.getElementById('btnGenerar').disabled = false;
}

async function bubbleSort(criterio, orden, delay) {
  const n = pedidos.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      const a = pedidos[j][criterio];
      const b = pedidos[j + 1][criterio];
      compCount++;
      document.getElementById('s-comps').textContent = compCount;

      const cond = orden === 'asc' ? a > b : a < b;
      renderBarras(j, j + 1, n - i);
      renderTabla(j, j + 1);
      setStatus(`Bubble Sort: comparando ${j + 1} (${a}) con ${j + 2} (${b})${cond ? ' → intercambio' : ''}`);
      if (delay > 0) await new Promise(r => setTimeout(r, delay));

      if (cond) {
        [pedidos[j], pedidos[j + 1]] = [pedidos[j + 1], pedidos[j]];
        swapCount++;
        document.getElementById('s-swaps').textContent = swapCount;
        renderBarras(j, j + 1, n - i);
        renderTabla(j, j + 1);
        if (delay > 0) await new Promise(r => setTimeout(r, delay / 2));
      }
    }
  }
}

async function insertionSort(criterio, orden, delay) {
  const n = pedidos.length;
  for (let i = 1; i < n; i++) {
    const key = pedidos[i];
    let j = i - 1;
    while (j >= 0) {
      const a = pedidos[j][criterio];
      const b = key[criterio];
      compCount++;
      document.getElementById('s-comps').textContent = compCount;
      renderBarras(j, i, n);
      renderTabla(j, i);
      setStatus(`Insertion Sort: comparando ${j + 1} (${a}) con clave ${b}${orden === 'asc' ? (a > b ? ' → movimiento' : '') : (a < b ? ' → movimiento' : '')}`);
      if (delay > 0) await new Promise(r => setTimeout(r, delay));

      const cond = orden === 'asc' ? a > b : a < b;
      if (!cond) break;
      pedidos[j + 1] = pedidos[j];
      swapCount++;
      document.getElementById('s-swaps').textContent = swapCount;
      renderBarras(j, j + 1, n);
      renderTabla(j, j + 1);
      if (delay > 0) await new Promise(r => setTimeout(r, delay / 2));
      j -= 1;
    }
    pedidos[j + 1] = key;
  }
}

async function selectionSort(criterio, orden, delay) {
  const n = pedidos.length;
  for (let i = 0; i < n - 1; i++) {
    let idx = i;
    for (let j = i + 1; j < n; j++) {
      const a = pedidos[j][criterio];
      const b = pedidos[idx][criterio];
      compCount++;
      document.getElementById('s-comps').textContent = compCount;
      renderBarras(idx, j, n);
      renderTabla(idx, j);
      setStatus(`Selection Sort: buscando el mejor para pos. ${i + 1}, comparando ${j + 1} (${a}) con ${idx + 1} (${b})`);
      if (delay > 0) await new Promise(r => setTimeout(r, delay));

      const cond = orden === 'asc' ? a < b : a > b;
      if (cond) idx = j;
    }
    if (idx !== i) {
      [pedidos[i], pedidos[idx]] = [pedidos[idx], pedidos[i]];
      swapCount++;
      document.getElementById('s-swaps').textContent = swapCount;
      renderBarras(i, idx, n);
      renderTabla(i, idx);
      if (delay > 0) await new Promise(r => setTimeout(r, delay / 2));
    }
  }
}

async function shellSort(criterio, orden, delay) {
  const n = pedidos.length;
  let gap = Math.floor(n / 2);
  while (gap > 0) {
    for (let i = gap; i < n; i++) {
      const temp = pedidos[i];
      let j = i;
      while (j >= gap) {
        const a = pedidos[j - gap][criterio];
        const b = temp[criterio];
        compCount++;
        document.getElementById('s-comps').textContent = compCount;
        renderBarras(j, j - gap, n);
        renderTabla(j, j - gap);
        setStatus(`Shell Sort: gap ${gap}, comparando ${j - gap + 1} (${a}) con clave ${b}`);
        if (delay > 0) await new Promise(r => setTimeout(r, delay));

        const cond = orden === 'asc' ? a > b : a < b;
        if (!cond) break;
        pedidos[j] = pedidos[j - gap];
        swapCount++;
        document.getElementById('s-swaps').textContent = swapCount;
        renderBarras(j, j - gap, n);
        renderTabla(j, j - gap);
        if (delay > 0) await new Promise(r => setTimeout(r, delay / 2));
        j -= gap;
      }
      pedidos[j] = temp;
    }
    gap = Math.floor(gap / 2);
  }
}

function mostrarPrioritario() {
  const mejor = pedidos.reduce((a, b) => {
    if (a.prioridad !== b.prioridad) return a.prioridad < b.prioridad ? a : b;
    if (a.produccion !== b.produccion) return a.produccion < b.produccion ? a : b;
    return a.entrega < b.entrega ? a : b;
  });
  document.getElementById('mejor-txt').textContent =
    `Prod: ${mejor.produccion} min  ·  Entrega: ${mejor.entrega} min  ·  Prioridad: ${mejor.prioridad}`;
  document.getElementById('mejor-card').style.display = 'block';
}

// Iniciar al cargar la página
window.onload = () => {
  generarPedidos();
  document.getElementById('algoritmo').addEventListener('change', actualizarBotonOrdenar);
};