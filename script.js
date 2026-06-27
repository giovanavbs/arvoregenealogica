let pessoas = {};
let rels = [];
let proxId = 1;
let proxRelId = 1;
let selId = null;
let pivoId = null;
let fotoId = null;
let arrasto = null;
let autoCentro = true;

const LARG_CARD = 178;
const ALT_CARD = 184;

const areaArv = document.getElementById('areaArv');
const palco = document.getElementById('palco');
const linhas = document.getElementById('linhas');
const cartoes = document.getElementById('cartoes');
const rotRel = document.getElementById('rotRel');
const nomeSel = document.getElementById('nomeSel');
const nomePivo = document.getElementById('nomePivo');
const inpFoto = document.getElementById('inpFoto');
const fundoPop = document.getElementById('fundoPop');
const titPop = document.getElementById('titPop');
const corpoPop = document.getElementById('corpoPop');
const okPop = document.getElementById('okPop');

function criaPes(nome = 'Nova pessoa', nasc = '', x = 0, y = 0, foto = '', obs = '', ocup = '', sexo = '') {
  const id = 'p' + proxId++;
  pessoas[id] = {
    id,
    nome,
    nasc,
    ocup,
    sexo,
    foto,
    obs,
    x,
    y,
    pais: [],
    filhos: [],
    rels: []
  };
  if (!pivoId) pivoId = id;
  return id;
}

function criaRel(a, b, type = 'marriage', ano = '') {
  if (!pessoas[a] || !pessoas[b]) return null;
  const id = 'r' + proxRelId++;
  rels.push({ id, a, b, type, ano, filhos: [] });
  pessoas[a].rels.push(id);
  pessoas[b].rels.push(id);
  return id;
}

function relFilho(idRel, idFilho) {
  const r = rels.find(item => item.id === idRel);
  if (!r || !pessoas[idFilho]) return;

  r.filhos.push(idFilho);
  pessoas[idFilho].pais = [r.a, r.b];
  pessoas[r.a].filhos.push(idFilho);
  pessoas[r.b].filhos.push(idFilho);
}

function fechaPop() {
  fundoPop.hidden = true;
  okPop.onclick = null;
  corpoPop.innerHTML = '';
}

function popInfo(tipoInfo, aoEnviar, htmlExtra = '') {
  titPop.textContent = `Informações de ${tipoInfo}`;
  corpoPop.innerHTML = `
    ${htmlExtra}
    <label>Nome
      <input id="popNome" type="text" autocomplete="off" />
    </label>
    <label>Ocupação
      <input id="popOcup" type="text" autocomplete="off" />
    </label>
    <label>Ano de nascimento
      <input id="popNasc" type="text" autocomplete="off" />
    </label>
  `;
  fundoPop.hidden = false;
  document.getElementById('popNome').focus();

  okPop.onclick = () => {
    const nome = document.getElementById('popNome').value.trim();
    if (!nome) {
      document.getElementById('popNome').focus();
      return;
    }

    const dados = {
      nome,
      ocup: document.getElementById('popOcup').value.trim(),
      nasc: document.getElementById('popNasc').value.trim()
    };

    const selRel = document.getElementById('popRel');
    if (selRel) dados.idRel = selRel.value;

    fechaPop();
    aoEnviar(dados);
  };
}

function popTextoFn(titulo, rotulo, atual, aoEnviar, umaLinha = false) {
  titPop.textContent = titulo;
  corpoPop.innerHTML = `
    <label>${rotulo}
      ${umaLinha ? '<input id="popTexto" type="text" autocomplete="off" />' : '<textarea id="popTexto"></textarea>'}
    </label>
  `;
  const campo = document.getElementById('popTexto');
  campo.value = atual || '';
  fundoPop.hidden = false;
  campo.focus();

  okPop.onclick = () => {
    const valor = campo.value.trim();
    fechaPop();
    aoEnviar(valor);
  };
}

function popAviso(msg) {
  titPop.textContent = 'Aviso';
  corpoPop.innerHTML = `<p>${esc(msg)}</p>`;
  fundoPop.hidden = false;
  okPop.onclick = fechaPop;
}

function addPessoa() {
  popInfo('pessoa', dados => {
    const id = criaPes(dados.nome, dados.nasc, areaArv.scrollLeft + 420, areaArv.scrollTop + 140, '', '', dados.ocup);
    selId = id;
    autoCentro = false;
    renderizar();
  });
}

function addPar() {
  if (!selId) return popAviso('Selecione uma pessoa primeiro.');

  popInfo('parceiro', dados => {
    const type = document.getElementById('tipoRel').value;
    const mode = document.getElementById('modoPar').value;

    if (mode === 'single') tiraPar(selId);

    const basePes = pessoas[selId];
    const id = criaPes(dados.nome, dados.nasc, basePes.x + 300, basePes.y, '', '', dados.ocup);
    criaRel(selId, id, type);

    autoCentro = false;
    renderizar();
  });
}

function addFilho() {
  if (!selId) return popAviso('Selecione uma pessoa primeiro.');

  const listaRel = rels.filter(r => r.a === selId || r.b === selId);
  if (!listaRel.length) return popAviso('Essa pessoa precisa ter um parceiro para adicionar filho.');

  const htmlExtra = listaRel.length > 1 ? `
    <label>Relação
      <select id="popRel">
        ${listaRel.map(r => {
          const outro = r.a === selId ? r.b : r.a;
          return `<option value="${r.id}">${esc(pessoas[outro].nome)}</option>`;
        }).join('')}
      </select>
    </label>
  ` : `<input id="popRel" type="hidden" value="${listaRel[0].id}">`;

  popInfo('filho', dados => {
    const rel = listaRel.find(r => r.id === dados.idRel);
    if (!rel) return;

    const mid = meioRel(rel);
    const id = criaPes(dados.nome, dados.nasc, mid.x - LARG_CARD / 2, mid.y + 165, '', '', dados.ocup);

    relFilho(rel.id, id);
    selId = id;
    autoCentro = false;
    renderizar();
  }, htmlExtra);
}

function tiraPar(id) {
  const pessoa = pessoas[id];
  if (!pessoa) return;

  rels = rels.filter(r => {
    if (r.a === id || r.b === id) {
      const outro = r.a === id ? r.b : r.a;
      if (pessoas[outro]) {
        pessoas[outro].rels = pessoas[outro].rels.filter(idRel => idRel !== r.id);
      }
      r.filhos.forEach(idFilho => {
        if (pessoas[idFilho]) pessoas[idFilho].pais = [];
      });
      return false;
    }
    return true;
  });

  pessoa.rels = [];
}

function edObs() {
  if (!selId) return popAviso('Selecione uma pessoa primeiro.');

  const atual = pessoas[selId].obs || '';
  popTextoFn('Observação', 'Observação dessa pessoa', atual, obs => {
    pessoas[selId].obs = obs;
    renderizar();
  });
}

function edAnoRel(event, idRel) {
  event.preventDefault();
  event.stopPropagation();

  const r = rels.find(item => item.id === idRel);
  if (!r) return;

  popTextoFn('Ano da relação/casamento', 'Ano da relação/casamento. Deixe vazio para remover', r.ano || '', ano => {
    r.ano = ano;
    redesenha();
  }, true);
}


function focoAnoRel(event, el) {
  event.stopPropagation();
  if (event.button !== 0) return;
  el.focus();
}

function teclaAnoRel(event, el) {
  event.stopPropagation();
  if (event.key === 'Enter') {
    event.preventDefault();
    el.blur();
  }
}

function atualAnoRel(idRel, valor) {
  const r = rels.find(item => item.id === idRel);
  if (!r) return;
  const clean = valor.trim();
  r.ano = clean === '?' ? '' : clean;
  redesenha();
}

function delSel() {
  if (!selId) return;

  const id = selId;

  rels = rels.filter(r => {
    const isPersonRelation = r.a === id || r.b === id;

    if (isPersonRelation) {
      const outro = r.a === id ? r.b : r.a;
      if (pessoas[outro]) {
        pessoas[outro].rels = pessoas[outro].rels.filter(idRel => idRel !== r.id);
      }
      r.filhos.forEach(idFilho => {
        if (pessoas[idFilho]) pessoas[idFilho].pais = [];
      });
    } else {
      r.filhos = r.filhos.filter(idFilho => idFilho !== id);
    }

    return !isPersonRelation;
  });

  Object.values(pessoas).forEach(p => {
    p.filhos = p.filhos.filter(idFilho => idFilho !== id);
    p.pais = p.pais.filter(idPai => idPai !== id);
    p.rels = p.rels.filter(idRel => rels.some(r => r.id === idRel));
  });

  delete pessoas[id];

  if (pivoId === id) pivoId = Object.keys(pessoas)[0] || null;
  selId = null;
  autoCentro = false;
  renderizar();
}

function limpaArv() {
  titPop.textContent = 'Limpar árvore';
  corpoPop.innerHTML = '<p>Tem certeza que quer limpar toda a árvore e começar do zero?</p>';
  fundoPop.hidden = false;
  okPop.onclick = () => {
    fechaPop();
    pessoas = {};
    rels = [];
    proxId = 1;
    proxRelId = 1;
    selId = null;
    pivoId = null;
    autoCentro = true;
    renderizar();
  };
}

function selPes(id) {
  selId = id;
  atualNomeSel();
  cartoes.querySelectorAll('.pessoa').forEach(card => card.classList.toggle('sel', card.dataset.id === id));
}

function setPivo() {
  if (!selId) return popAviso('Selecione uma pessoa primeiro.');
  pivoId = selId;
  renderizar();
}

function atualPes(id, field, valor) {
  if (!pessoas[id]) return;
  pessoas[id][field] = valor.trim();
  atualNomeSel();
  atualRodRel();
}

function atualNomeSel() {
  nomeSel.textContent = selId && pessoas[selId] ? pessoas[selId].nome : 'Nenhuma';
  nomePivo.textContent = pivoId && pessoas[pivoId] ? pessoas[pivoId].nome : 'Nenhum';
}

function abreFoto(event, id) {
  event.preventDefault();
  event.stopPropagation();
  fotoId = id;
  inpFoto.click();
}

inpFoto.addEventListener('change', function () {
  const arq = this.files[0];
  if (!arq || !fotoId) return;

  const leitor = new FileReader();
  leitor.onload = event => {
    pessoas[fotoId].foto = event.target.result;
    renderizar();
  };
  leitor.readAsDataURL(arq);
  this.value = '';
});

function cardPes(p) {
  const rodRelCard = document.getElementById('rodRel').value === 'show'
    ? `<div class="rodape-rel">${esc(relAoPivo(p.id))}</div>`
    : '';

  return `
    <div
      class="pessoa ${selId === p.id ? 'sel' : ''} ${p.obs ? 'tem-obs' : ''}"
      data-id="${p.id}"
      data-obs="${atrib(p.obs || '')}"
      style="left:${p.x}px;top:${p.y}px"
      onclick="selPes('${p.id}')"
      onpointerdown="iniArr(event, '${p.id}')"
    >
      <div class="foto" oncontextmenu="abreFoto(event, '${p.id}')">
        ${p.foto ? `<img src="${p.foto}" alt="">` : '?'}
      </div>

      <div class="editavel nome" contenteditable="true" onclick="event.stopPropagation()" onpointerdown="event.stopPropagation()" onblur="atualPes('${p.id}', 'nome', this.textContent)">${esc(p.nome)}</div>
      <div class="editavel ocup" contenteditable="true" onclick="event.stopPropagation()" onpointerdown="event.stopPropagation()" onblur="atualPes('${p.id}', 'ocup', this.textContent)">${esc(p.ocup || 'Ocupação')}</div>
      <div class="editavel nasc" contenteditable="true" onclick="event.stopPropagation()" onpointerdown="event.stopPropagation()" onblur="atualPes('${p.id}', 'nasc', this.textContent)">${esc(p.nasc || 'Ano de nascimento')}</div>

      ${rodRelCard}
    </div>
  `;
}

function iniArr(event, id) {
  if (event.button !== 0) return;
  event.preventDefault();
  selPes(id);

  arrasto = {
    id,
    iniX: event.clientX,
    iniY: event.clientY,
    origX: pessoas[id].x,
    origY: pessoas[id].y
  };

  window.addEventListener('pointermove', movArr);
  window.addEventListener('pointerup', fimArr);
}

function movArr(event) {
  if (!arrasto) return;

  const p = pessoas[arrasto.id];
  p.x = arrasto.origX + (event.clientX - arrasto.iniX);
  p.y = arrasto.origY + (event.clientY - arrasto.iniY);
  autoCentro = false;
  redesenha();
}

function fimArr() {
  arrasto = null;
  window.removeEventListener('pointermove', movArr);
  window.removeEventListener('pointerup', fimArr);
}

function centro(id) {
  const p = pessoas[id];
  return { x: p.x + LARG_CARD / 2, y: p.y + ALT_CARD / 2 };
}

function topo(id) {
  const p = pessoas[id];
  return { x: p.x + LARG_CARD / 2, y: p.y };
}

function ptsLado(a, b) {
  const pa = pessoas[a];
  const pb = pessoas[b];

  if (pa.x < pb.x) {
    return {
      a: { x: pa.x + LARG_CARD, y: pa.y + ALT_CARD / 2 },
      b: { x: pb.x, y: pb.y + ALT_CARD / 2 }
    };
  }

  return {
    a: { x: pa.x, y: pa.y + ALT_CARD / 2 },
    b: { x: pb.x + LARG_CARD, y: pb.y + ALT_CARD / 2 }
  };
}

function meioRel(r) {
  const c1 = centro(r.a);
  const c2 = centro(r.b);
  return { x: (c1.x + c2.x) / 2, y: (c1.y + c2.y) / 2 };
}

function desLinha(x1, y1, x2, y2) {
  return `<line class="line" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
}

function desCaminho(points) {
  return `<polyline class="line" points="${points.map(p => `${p.x},${p.y}`).join(' ')}"/>`;
}

function redesenha() {
  cartoes.querySelectorAll('.pessoa').forEach(card => {
    const p = pessoas[card.dataset.id];
    if (!p) return;
    card.style.left = p.x + 'px';
    card.style.top = p.y + 'px';
  });

  ajustaPalco();
  linhas.innerHTML = svgLinhas();
  desAnoRel();
  ligaAnoRel();
}

function svgLinhas() {
  let html = '';

  rels.forEach(r => {
    if (!pessoas[r.a] || !pessoas[r.b]) return;

    const pts = ptsLado(r.a, r.b);
    const mid = meioRel(r);
    const icon = r.type === 'marriage' ? '💜' : '💔';

    html += desLinha(pts.a.x, pts.a.y, pts.b.x, pts.b.y);

    html += `<line class="area-clique-rel" data-rel-id="${r.id}" x1="${pts.a.x}" y1="${pts.a.y}" x2="${pts.b.x}" y2="${pts.b.y}"/>`;

    html += `<circle class="area-coracao" data-rel-id="${r.id}" cx="${mid.x}" cy="${mid.y - 18}" r="32"></circle>`;
    html += `<text class="coracao" data-rel-id="${r.id}" x="${mid.x}" y="${mid.y - 18}">${icon}</text>`;

    r.filhos.forEach(idFilho => {
      if (!pessoas[idFilho]) return;
      const topoFilho = topo(idFilho);
      html += desCaminho([
        { x: mid.x, y: mid.y },
        { x: mid.x, y: topoFilho.y - 35 },
        { x: topoFilho.x, y: topoFilho.y - 35 },
        { x: topoFilho.x, y: topoFilho.y }
      ]);
    });
  });

  return html;
}



function htmlAnoRel() {
  return rels.map(r => {
    if (!pessoas[r.a] || !pessoas[r.b]) return '';
    const mid = meioRel(r);
    return `<div class="ed-ano-rel editavel" contenteditable="true" data-rel-id="${r.id}"
      style="left:${mid.x - 55}px;top:${mid.y - 64}px"
      onclick="event.stopPropagation()"
      onmousedown="focoAnoRel(event, this)"
      onpointerdown="event.stopPropagation()"
      onkeydown="teclaAnoRel(event, this)"
      oncontextmenu="edAnoRel(event, '${r.id}')"
      onfocus="selTextoAno(this)"
      onblur="atualAnoRel('${r.id}', this.textContent)">${esc(r.ano || '?')}</div>`;
  }).join('');
}

function desAnoRel() {
  if (!rotRel) return;
  rotRel.innerHTML = htmlAnoRel();
}

function ligaAnoRel() {
  linhas.oncontextmenu = menuRel;

  linhas.querySelectorAll('.coracao, .area-coracao, .area-clique-rel, .ed-ano-rel').forEach(el => {
    el.oncontextmenu = event => edAnoRel(event, el.dataset.relId);
  });
}

function menuRel(event) {
  const target = event.target.closest?.('[data-rel-id]');
  if (target?.dataset?.relId) {
    edAnoRel(event, target.dataset.relId);
    return;
  }

  const idRel = achaRelPerto(event);
  if (!idRel) return;

  edAnoRel(event, idRel);
}

function achaRelPerto(event) {
  const rect = linhas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  let best = null;
  let melhorDist = Infinity;

  rels.forEach(r => {
    if (!pessoas[r.a] || !pessoas[r.b]) return;
    const pts = ptsLado(r.a, r.b);
    const d = distSeg(x, y, pts.a.x, pts.a.y, pts.b.x, pts.b.y);
    if (d < melhorDist) {
      melhorDist = d;
      best = r.id;
    }
  });

  return melhorDist <= 26 ? best : null;
}

function distSeg(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;

  if (dx === 0 && dy === 0) {
    return Math.hypot(px - x1, py - y1);
  }

  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;

  return Math.hypot(px - projX, py - projY);
}

function centraArv() {
  const arr = Object.values(pessoas);
  if (!arr.length) return;

  const minX = Math.min(...arr.map(p => p.x));
  const maxX = Math.max(...arr.map(p => p.x + LARG_CARD));
  const largArv = maxX - minX;
  const esqAlvo = Math.max(40, (areaArv.clientWidth - largArv) / 2);
  const dx = esqAlvo - minX;

  arr.forEach(p => p.x += dx);
}

function ajustaPalco() {
  const arr = Object.values(pessoas);
  if (!arr.length) return;

  const maxX = Math.max(...arr.map(p => p.x + LARG_CARD)) + 360;
  const maxY = Math.max(...arr.map(p => p.y + ALT_CARD)) + 260;
  const width = Math.max(areaArv.clientWidth, maxX);
  const height = Math.max(areaArv.clientHeight, maxY);

  palco.style.width = width + 'px';
  palco.style.height = height + 'px';
  linhas.setAttribute('width', width);
  linhas.setAttribute('height', height);
}

function renderizar() {
  atualNomeSel();

  if (autoCentro) centraArv();
  ajustaPalco();

  const arr = Object.values(pessoas);
  if (!arr.length) {
    cartoes.innerHTML = `<p class="empty">Nenhuma pessoa criada.</p>`;
    linhas.innerHTML = '';
    if (rotRel) rotRel.innerHTML = '';
    return;
  }

  cartoes.innerHTML = arr.map(cardPes).join('');
  linhas.innerHTML = svgLinhas();
  desAnoRel();
  ligaAnoRel();
}

function atualRodRel() {
  if (document.getElementById('rodRel').value !== 'show') return;

  cartoes.querySelectorAll('.pessoa').forEach(card => {
    const footer = card.querySelector('.rodape-rel');
    if (footer) footer.textContent = relAoPivo(card.dataset.id);
  });
}


function relAoPivo(idPes) {
  if (!pivoId || !pessoas[pivoId] || !pessoas[idPes]) return 'sem relação';
  if (idPes === pivoId) return 'pivô';

  const txtPivo = pessoas[pivoId].nome;

  const distDescVal = distDesc(pivoId, idPes);
  if (distDescVal !== null) return rotDesc(distDescVal, txtPivo, idPes);

  const distAncVal = distAnc(pivoId, idPes);
  if (distAncVal !== null) return rotAnc(distAncVal, txtPivo, idPes);

  const sibling = relIrmao(pivoId, idPes);
  if (sibling) return sibling;

  const infoConjVal = infoConj(idPes);
  if (infoConjVal) return rotConj(infoConjVal, txtPivo, idPes);

  return 'sem relação';
}

function distDesc(idIni, idAlvo) {
  const queue = [{ id: idIni, distance: 0 }];
  const visited = new Set([idIni]);

  while (queue.length) {
    const atual = queue.shift();
    if (atual.id === idAlvo) return atual.distance;

    const filhos = pessoas[atual.id]?.filhos || [];
    for (const idFilho of filhos) {
      if (!visited.has(idFilho)) {
        visited.add(idFilho);
        queue.push({ id: idFilho, distance: atual.distance + 1 });
      }
    }
  }

  return null;
}

function distAnc(idIni, idAlvo) {
  const queue = [{ id: idIni, distance: 0 }];
  const visited = new Set([idIni]);

  while (queue.length) {
    const atual = queue.shift();
    if (atual.id === idAlvo) return atual.distance;

    const pais = pessoas[atual.id]?.pais || [];
    for (const idPai of pais) {
      if (!visited.has(idPai)) {
        visited.add(idPai);
        queue.push({ id: idPai, distance: atual.distance + 1 });
      }
    }
  }

  return null;
}

function relIrmao(idPivo, idAlvo) {
  const paisPivo = pessoas[idPivo]?.pais || [];
  const paisAlvo = pessoas[idAlvo]?.pais || [];
  const compart = paisPivo.filter(id => paisAlvo.includes(id));
  if (!compart.length) return null;

  const mesmosPais = paisPivo.length === paisAlvo.length && compart.length === paisPivo.length;
  return mesmosPais ? palIrmao(idAlvo) : palMeioIrmao(idAlvo);
}

function infoConj(idPes) {
  for (const r of rels) {
    if (r.type !== 'marriage') continue;
    if (r.a !== idPes && r.b !== idPes) continue;

    const outro = r.a === idPes ? r.b : r.a;

    const distDescVal = distDesc(pivoId, outro);
    if (distDescVal !== null) {
      return { spouseOf: outro, distance: distDescVal };
    }
  }

  return null;
}

function rotDesc(distance, txtPivo, idPes) {
  if (distance === 0) return 'pivô';
  if (distance === 1) return `${genero(idPes, 'filho', 'filha', 'filho(a)')} de ${txtPivo}`;
  if (distance === 2) return `${genero(idPes, 'neto', 'neta', 'neto(a)')} de ${txtPivo}`;
  if (distance === 3) return `${genero(idPes, 'bisneto', 'bisneta', 'bisneto(a)')} de ${txtPivo}`;
  return `descendente de ${distance}ª geração de ${txtPivo}`;
}

function rotAnc(distance, txtPivo, idPes) {
  if (distance === 1) return `${genero(idPes, 'pai', 'mãe', 'pai/mãe')} de ${txtPivo}`;
  if (distance === 2) return `${genero(idPes, 'avô', 'avó', 'avô/avó')} de ${txtPivo}`;
  if (distance === 3) return `${genero(idPes, 'bisavô', 'bisavó', 'bisavô/bisavó')} de ${txtPivo}`;
  return `ancestral de ${txtPivo}`;
}

function palIrmao(idPes) {
  return genero(idPes, 'irmão', 'irmã', 'irmão/irmã');
}

function palMeioIrmao(idPes) {
  return genero(idPes, 'meio-irmão', 'meia-irmã', 'meio-irmão/meia-irmã');
}

function rotConj(info, txtPivo, idPes) {
  const distance = info.distance;

  if (distance === 0) {
    return `${genero(idPes, 'esposo', 'esposa', 'cônjuge')} de ${txtPivo}`;
  }

  return `${genero(idPes, 'genro', 'nora', 'nora/genro')} de ${txtPivo}`;
}

function genero(idPes, male, female, neutral) {
  const g = (pessoas[idPes]?.sexo || '').toLowerCase();
  if (g === 'm' || g === 'male' || g === 'masculino') return male;
  if (g === 'f' || g === 'female' || g === 'feminino') return female;
  return neutral;
}

function esc(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function atrib(text) {
  return esc(text)
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}


function escondeDica() {
  const dica = document.getElementById('cxDica');
  const bubble = document.getElementById('bolDica');
  const template = document.getElementById('bolModelo');
  if (dica) dica.hidden = true;
  if (bubble) bubble.hidden = false;
  if (template) template.hidden = false;
}

function mostraDica() {
  const dica = document.getElementById('cxDica');
  const bubble = document.getElementById('bolDica');
  const template = document.getElementById('bolModelo');
  if (dica) dica.hidden = false;
  if (bubble) bubble.hidden = true;
  if (template) template.hidden = true;
}


function selTextoAno(el) {
  if (el.textContent.trim() === '?') el.textContent = '';
  setTimeout(() => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }, 0);
}

function abreModelo() {
  titPop.textContent = 'Carregar árvore base';
  corpoPop.innerHTML = `
    <p>Escolha quantas gerações quer criar para a árvore pré-pronta..</p>
    <label>Modelo
      <select id="niveisMod">
        <option value="2">2 gerações</option>
        <option value="3" selected>3 gerações</option>
        <option value="4">4 gerações</option>
      </select>
    </label>
    <p class="aviso-pop">Isso substitui a árvore atual.</p>
  `;
  fundoPop.hidden = false;
  okPop.onclick = () => {
    const niveis = Number(document.getElementById('niveisMod').value);
    fechaPop();
    carregaModelo(niveis);
  };
}

function carregaModelo(niveis) {
  pessoas = {};
  rels = [];
  proxId = 1;
  proxRelId = 1;
  selId = null;
  pivoId = null;
  autoCentro = true;

  const iniX = 520;
  const topoY = 50;
  const espY = 260;

  const a1 = criaPes('?', '', iniX - 220, topoY, '', '', '');
  const a2 = criaPes('?', '', iniX + 220, topoY, '', '', '');
  const r1 = criaRel(a1, a2, 'marriage');
  let filhoAtual = criaPes('?', '', iniX, topoY + espY, '', '', '');
  relFilho(r1, filhoAtual);

  if (niveis >= 3) {
    const parTemp = criaPes('?', '', iniX + 340, topoY + espY, '', '', '');
    const r2 = criaRel(filhoAtual, parTemp, 'marriage');
    filhoAtual = criaPes('?', '', iniX + 150, topoY + espY * 2, '', '', '');
    relFilho(r2, filhoAtual);
  }

  if (niveis >= 4) {
    const parTemp = criaPes('?', '', iniX - 190, topoY + espY * 2, '', '', '');
    const r3 = criaRel(filhoAtual, parTemp, 'marriage');
    filhoAtual = criaPes('?', '', iniX - 20, topoY + espY * 3, '', '', '');
    relFilho(r3, filhoAtual);
  }

  pivoId = a1;
  selId = a1;
  renderizar();
}

function recarEx() {
  if (typeof carregaExMoretti !== 'function') {
    popAviso('Arquivo exemplo.js não encontrado.');
    return;
  }

  carregaExMoretti();
}

document.getElementById('rodRel').addEventListener('change', renderizar);
window.addEventListener('resize', () => {
  autoCentro = true;
  renderizar();
});

