document.documentElement.classList.add('js');

const menu = document.getElementById('menu');
const botaoMenu = document.getElementById('menu-botao');
const abrirMenu = (abrir) => {
  menu.classList.toggle('aberto', abrir);
  botaoMenu.setAttribute('aria-expanded', String(abrir));
  botaoMenu.textContent = abrir ? 'Fechar' : 'Menu';
};
botaoMenu.addEventListener('click', () => abrirMenu(!menu.classList.contains('aberto')));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) abrirMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('aberto')) { abrirMenu(false); botaoMenu.focus(); }
});

// Marca no menu a seção que está na tela.
const links = [...menu.querySelectorAll('a')];
const secoes = links.map((a) => document.querySelector(a.hash));
let pendente = false;
const marcar = () => {
  pendente = false;
  const linha = innerHeight * 0.35;
  let atual = 0;
  secoes.forEach((s, i) => { if (s.getBoundingClientRect().top <= linha) atual = i; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) atual = secoes.length - 1;
  links.forEach((a, i) => (i === atual ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
};
addEventListener('scroll', () => { if (!pendente) { pendente = true; requestAnimationFrame(marcar); } }, { passive: true });
marcar();

// Simulação: dois pedidos para o mesmo horário.
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const pistas = ['pista-a', 'pista-b'].map((id) => [...document.getElementById(id).children]);
const disparar = document.getElementById('disparar');
const veredito = document.getElementById('veredito');
const ROTULOS = ['Confere', 'Grava', 'Resposta'];
let rodada = 0;
const limpar = () => pistas.forEach((p) => p.forEach((li, i) => { li.className = ''; li.textContent = ROTULOS[i]; }));
const espera = (ms) => new Promise((r) => setTimeout(r, calmo.matches ? 0 : ms));
const escrever = (pista, passo, texto, classe) => { pistas[pista][passo].textContent = texto; pistas[pista][passo].className = classe; };

document.querySelectorAll('input[name=modo]').forEach((r) => r.addEventListener('change', () => {
  rodada++; limpar(); disparar.disabled = false;
  veredito.textContent = 'Envie os dois pedidos para ver o resultado.';
}));

disparar.addEventListener('click', async () => {
  const minha = ++rodada;
  const comBanco = document.querySelector('input[name=modo]:checked').value === 'banco';
  limpar();
  veredito.textContent = 'Os dois pedidos chegaram ao mesmo tempo.';
  const passos = [
    () => { escrever(0, 0, 'Livre', 'ok'); escrever(1, 0, 'Livre', 'ok'); },
    () => { escrever(0, 1, 'Gravou', 'ok'); comBanco ? escrever(1, 1, 'Banco recusou', 'nao') : escrever(1, 1, 'Gravou', 'ok'); },
    () => { escrever(0, 2, '201 criado', 'sim'); comBanco ? escrever(1, 2, '409 conflito', 'nao') : escrever(1, 2, '201 criado', 'sim'); }
  ];
  for (const passo of passos) {
    await espera(550);
    if (minha !== rodada) return;
    passo();
  }
  veredito.textContent = comBanco
    ? 'Ana fica com as 9h. Bruno recebe um aviso e escolhe outro horário.'
    : 'Dois pacientes marcados para as 9h com o mesmo dentista. Era isso que precisava ser evitado.';
});
