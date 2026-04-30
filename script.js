// Elementos do DOM
const form = document.getElementById('entryForm');
const titleInput = document.getElementById('title');
const descInput = document.getElementById('desc');
const dateInput = document.getElementById('date');
const entriesList = document.getElementById('entriesList');
const installBtn = document.getElementById('installBtn');

// Chave do localStorage
const STORAGE_KEY = 'diario_entries';

// Variável para o evento de instalação
let deferredPrompt = null;

// Carrega entradas ao iniciar
let entries = [];

function loadEntries() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    entries = JSON.parse(stored);
  } else {
    entries = [];
  }
  renderEntries();
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  renderEntries();
}

function renderEntries() {
  if (!entriesList) return;
  if (entries.length === 0) {
    entriesList.innerHTML = '<li style="text-align:center; color:#7f8c8d;">Nenhuma anotação ainda. Crie a primeira! ✨</li>';
    return;
  }

  entriesList.innerHTML = '';
  // Ordenar da mais recente para a mais antiga
  const sorted = [...entries].sort((a,b) => new Date(b.date) - new Date(a.date));
  sorted.forEach((entry, idx) => {
    const li = document.createElement('li');
    li.className = 'entry-item';
    li.innerHTML = `
      <div class="entry-content">
        <div class="entry-title">${escapeHtml(entry.title)}</div>
        <div class="entry-date">📅 ${formatDate(entry.date)}</div>
        <div class="entry-desc">${escapeHtml(entry.desc)}</div>
      </div>
      <button class="delete-btn" data-idx="${entry.id}">🗑️ Remover</button>
    `;
    entriesList.appendChild(li);
  });

  // Adicionar eventos de delete
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = btn.getAttribute('data-idx');
      deleteEntry(id);
    });
  });
}

function deleteEntry(id) {
  entries = entries.filter(entry => entry.id !== id);
  saveEntries();
}

function addEntry(title, desc, date) {
  const newEntry = {
    id: Date.now().toString(),
    title: title.trim(),
    desc: desc.trim(),
    date: date
  };
  entries.push(newEntry);
  saveEntries();
}

function formatDate(dateStr) {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateStr).toLocaleDateString('pt-BR', options);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Evento do formulário
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = titleInput.value;
  const desc = descInput.value;
  const date = dateInput.value;
  if (!title || !desc || !date) return;
  addEntry(title, desc, date);
  form.reset();
  // definir data atual como padrão para próxima
  dateInput.value = new Date().toISOString().split('T')[0];
});

// Preencher data atual por padrão
if (dateInput) {
  const today = new Date().toISOString().split('T')[0];
  dateInput.value = today;
}

// Instalação PWA
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.classList.remove('hidden');
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  if (outcome === 'accepted') {
    installBtn.classList.add('hidden');
  }
  deferredPrompt = null;
});

// Inicializa
loadEntries();
