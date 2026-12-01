import { firebaseConfig } from './firebase-config.js';

const $ = id => document.getElementById(id);
const msg = (t, err) => { const m = $('lgMsg'); m.textContent = t; m.classList.toggle('err', !!err); };
const entrar = conta => {
  $('whoNome').textContent = conta.nome;
  document.body.classList.add('in');
  window.iniciarTrilha(conta);
};

if (!firebaseConfig.apiKey) {
  $('lgForm').hidden = true;
  $('lgMsg').insertAdjacentHTML('beforebegin',
    '<p class="note cfg">Login ainda não configurado: preencha <b>firebase-config.js</b> (veja o README). Por enquanto, dá para usar sem login, salvando só neste navegador.</p><button class="pri" id="lgLocal" type="button">Usar sem login</button>');
  $('lgLocal').onclick = () => entrar({ uid: 'local', nome: 'Modo local (sem login)' });
  $('sair').style.display = 'none';
} else {
  const V = 'https://www.gstatic.com/firebasejs/10.12.2/';
  let initializeApp, A, F;
  try {
    ({ initializeApp } = await import(V + 'firebase-app.js'));
    [A, F] = await Promise.all([import(V + 'firebase-auth.js'), import(V + 'firebase-firestore.js')]);
  } catch (e) {
    msg('Não foi possível carregar o login. Verifique a internet e recarregue a página.', true);
    throw e;
  }
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app), db = F.getFirestore(app);
  auth.languageCode = 'pt';

  const ERR = {
    'auth/invalid-credential': 'E-mail ou senha incorretos.',
    'auth/wrong-password': 'E-mail ou senha incorretos.',
    'auth/user-not-found': 'Não há conta com esse e-mail. Toque em “Criar conta”.',
    'auth/email-already-in-use': 'Esse e-mail já tem conta. Toque em “Já tenho conta” e entre.',
    'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
    'auth/invalid-email': 'E-mail inválido.',
    'auth/popup-closed-by-user': 'Login cancelado.',
    'auth/too-many-requests': 'Muitas tentativas. Espere um pouco e tente de novo.',
    'auth/unauthorized-domain': 'Este endereço não está autorizado no Firebase (Authentication → Settings → Authorized domains).'
  };
  const falha = e => msg(ERR[e.code] || 'Não foi possível entrar (' + (e.code || e.message) + ').', true);

  let criar = false, iniciado = false;
  $('lgModo').onclick = () => {
    criar = !criar;
    $('lgBtn').textContent = criar ? 'Criar conta' : 'Entrar';
    $('lgModo').textContent = criar ? 'Já tenho conta' : 'Criar conta';
    $('lgS').autocomplete = criar ? 'new-password' : 'current-password';
    msg('');
  };
  $('lgGoogle').onclick = () => A.signInWithPopup(auth, new A.GoogleAuthProvider()).catch(falha);
  $('lgEmail').onsubmit = e => {
    e.preventDefault(); msg('Aguarde…');
    const f = criar ? A.createUserWithEmailAndPassword : A.signInWithEmailAndPassword;
    f(auth, $('lgE').value.trim(), $('lgS').value).catch(falha);
  };
  $('lgReset').onclick = () => {
    const em = $('lgE').value.trim();
    if (!em) return msg('Digite seu e-mail acima e toque de novo em “Esqueci a senha”.', true);
    A.sendPasswordResetEmail(auth, em).then(() => msg('Enviamos um link para redefinir a senha.')).catch(falha);
  };
  $('sair').onclick = () => A.signOut(auth).then(() => location.reload());

  A.onAuthStateChanged(auth, u => {
    if (!u || iniciado) return;
    iniciado = true;
    const ref = F.doc(db, 'usuarios', u.uid);
    entrar({
      uid: u.uid,
      nome: u.displayName || u.email,
      carregar: async () => { const d = await F.getDoc(ref); return d.exists() ? d.data() : null; },
      salvar: d => F.setDoc(ref, d)
    });
  });
}
