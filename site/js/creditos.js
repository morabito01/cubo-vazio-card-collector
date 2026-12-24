/* Créditos dos sons, no fim da coleção. A lista fica em dados/creditos.js */
{
  const caixa = App.$('#creditos'), lista = window.CREDITOS || []; caixa.hidden = !lista.length;
  for (const c of lista) { const li = App.cria('li', '', caixa.querySelector('ul')), a = App.cria('a', '', li); a.textContent = c.titulo; a.href = c.url; a.target = '_blank'; a.rel = 'noopener'; const p = App.cria('span', '', li); p.textContent = `${c.autor}, `; const l = App.cria(c.licenca.startsWith('CC-BY') ? 'a' : 'span', 'licenca', p); l.textContent = c.licenca; if (l.href !== undefined) { l.href = 'https://creativecommons.org/licenses/by/4.0/'; l.target = '_blank'; l.rel = 'noopener'; } p.append(`. ${c.som}${c.alterado ? ' (sons cortados e misturados)' : ''}`); }
}
