// Painéis do Power BI incorporados (lista vinda da tabela bi_relatorios).
const SUPABASE_URL = 'https://cowbpaaaguylhlvnlaac.supabase.co';
const SUPABASE_KEY = 'sb_publishable_8IV6XloDeBJEn8UfAe5Tfg_nuGkZ7n5';

const lista = document.getElementById('lista');
const visor = document.getElementById('visor');
const frame = document.getElementById('visor-frame');
const visorTitulo = document.getElementById('visor-titulo');
const visorLink = document.getElementById('visor-link');

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

function abrir(item) {
  visorTitulo.textContent = item.titulo;
  visorLink.href = item.url;
  frame.src = item.url;
  visor.classList.remove('oculto');
  visor.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

document.getElementById('visor-fechar').addEventListener('click', () => {
  frame.src = 'about:blank';
  visor.classList.add('oculto');
});

async function carregar() {
  try {
    const url = `${SUPABASE_URL}/rest/v1/bi_relatorios`
      + '?select=titulo,descricao,url,ordem&ativo=eq.true&order=ordem.asc,titulo.asc';

    const resposta = await fetch(url, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    });

    if (!resposta.ok) throw new Error(`Supabase ${resposta.status}`);
    const dados = await resposta.json();

    if (!dados.length) {
      lista.innerHTML = `
        <div class="cartao">
          <h3 style="margin:0 0 6px">Nenhum painel cadastrado ainda</h3>
          <p class="sub" style="margin:0 0 10px">
            Para exibir um relatório aqui, publique-o no Power BI com
            <b>Arquivo → Inserir relatório → Publicar na web</b> e cadastre o link
            na tabela <code>bi_relatorios</code>.
          </p>
          <p class="sub" style="margin:0">
            Também é possível incorporar o link de <i>Inserir relatório</i>
            (app.powerbi.com/reportEmbed) se o acesso for liberado para convidados.
          </p>
        </div>`;
      return;
    }

    lista.innerHTML = `<div class="grade-cards">${dados.map((item, i) => `
      <button type="button" class="card-bi" data-i="${i}">
        <span class="card-bi-icone">▦</span>
        <span class="card-bi-titulo">${esc(item.titulo)}</span>
        <span class="card-bi-desc">${esc(item.descricao || 'Abrir painel')}</span>
      </button>`).join('')}</div>`;

    for (const botao of lista.querySelectorAll('.card-bi')) {
      botao.addEventListener('click', () => abrir(dados[Number(botao.dataset.i)]));
    }
  } catch (erro) {
    lista.innerHTML = `<div class="cartao"><h3>Não foi possível carregar</h3>
      <p class="sub">${esc(erro.message)}</p></div>`;
  }
}

carregar();
