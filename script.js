import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// Config Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBr1gOBWBSrRNDGh4Q_itKwYzJqvVRt8vQ",
  authDomain: "cadastro-1c1969.firebaseapp.com",
  databaseURL: "https://cadastro-1c1969-default-rtdb.firebaseio.com",
  projectId: "cadastro-1c1969",
  storageBucket: "cadastro-1c1969.firebasestorage.app",
  messagingSenderId: "488636602025",
  appId: "1:488636602025:web:c1a38df48b2e31a3b43bb8",
  measurementId: "G-S732SWBL44"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const cadastrosCol = collection(db, "cadastros");

// Elementos
const openFormBtn = document.getElementById('openFormBtn');
const formArea = document.getElementById('formArea');
const sendBtn = document.getElementById('sendBtn');
const cancelBtn = document.getElementById('cancelBtn');
const listaEl = document.getElementById('lista');

const inputNome = document.getElementById('nome');
const inputIdade = document.getElementById('idade');
const inputRaca = document.getElementById('raca');
const inputProf = document.getElementById('profissao');
const inputAvaliacao = document.getElementById('avaliacao');

const adminToggle = document.getElementById('adminToggle');
const adminPanel = document.getElementById('adminPanel');
const adminPassInput = document.getElementById('adminPass');
const adminUnlockBtn = document.getElementById('adminUnlock');
const deleteAllBtn = document.getElementById('deleteAll');
const adminStatus = document.getElementById('adminStatus');
const ADMIN_PASSWORD = "admin123";

// Identificador do usuário
let clientId = localStorage.getItem('clientId');
if (!clientId) {
  clientId = 'client-' + Math.random().toString(36).substring(2, 10);
  localStorage.setItem('clientId', clientId);
}

// Mostrar/Ocultar formulário
openFormBtn.addEventListener('click', () => {
  formArea.style.display = formArea.style.display === 'block' ? 'none' : 'block';
});
cancelBtn.addEventListener('click', () => formArea.style.display = 'none');

// Enviar cadastro
sendBtn.addEventListener('click', async () => {
  const nome = inputNome.value.trim();
  const idade = inputIdade.value;
  const raca = inputRaca.value;
  const profissao = inputProf.value.trim();
  const avaliacao = inputAvaliacao.value;

  if (!nome) return alert("Informe seu nome.");

  await addDoc(cadastrosCol, { nome, idade, raca, profissao, avaliacao, clientId });

  inputNome.value = '';
  inputIdade.value = '';
  inputProf.value = '';
  inputAvaliacao.value = 'Excelente';
  formArea.style.display = 'none';
  renderCadastros();
});

// Renderizar cadastros
async function renderCadastros() {
  listaEl.innerHTML = '';
  const snapshot = await getDocs(cadastrosCol);
  if (snapshot.empty) {
    listaEl.innerHTML = `<p class="muted">Nenhum cadastro realizado ainda.</p>`;
    return;
  }

  snapshot.forEach(docSnap => {
    const item = { id: docSnap.id, ...docSnap.data() };
    const div = document.createElement('div');
    div.className = 'cadastro-item';
    div.innerHTML = `
      <div>
        <strong>${item.nome}</strong><br>
        <span class="muted">${item.idade || '?'} anos • ${item.raca} • ${item.profissao}</span><br>
        <span>🗣️ Avaliação: <strong>${item.avaliacao || '—'}</strong></span>
      </div>
    `;

    const btnBox = document.createElement('div');
    if (item.clientId === clientId || isAdmin()) {
      const delBtn = document.createElement('button');
      delBtn.className = 'danger';
      delBtn.textContent = 'Excluir';
      delBtn.onclick = async () => {
        await deleteDoc(doc(db, "cadastros", item.id));
        renderCadastros();
      };
      btnBox.appendChild(delBtn);
    }

    div.appendChild(btnBox);
    listaEl.appendChild(div);
  });
}

// Admin
adminToggle.addEventListener('click', () => adminPanel.classList.toggle('hidden'));
adminUnlockBtn.addEventListener('click', () => {
  if (adminPassInput.value === ADMIN_PASSWORD) {
    sessionStorage.setItem('admin', 'true');
    adminStatus.textContent = 'Admin conectado';
    deleteAllBtn.disabled = false;
    renderCadastros();
  } else alert('Senha incorreta.');
});

deleteAllBtn.addEventListener('click', async () => {
  if (!isAdmin()) return;
  if (confirm('Apagar todos os cadastros?')) {
    const snapshot = await getDocs(cadastrosCol);
    for (let docSnap of snapshot.docs) {
      await deleteDoc(doc(db, "cadastros", docSnap.id));
    }
    renderCadastros();
  }
});

function isAdmin() {
  return sessionStorage.getItem('admin') === 'true';
}

renderCadastros();
