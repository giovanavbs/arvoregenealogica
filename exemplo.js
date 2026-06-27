function carregaExMoretti() {
  pessoas = {};
  rels = [];
  proxId = 1;
  proxRelId = 1;
  selId = null;
  pivoId = null;
  autoCentro = true;

  const constantino = criaPes('Constantino Moretti', '', 0, 40, '', '', 'Pintor', 'M');
  const noralma = criaPes('Noralma Moretti', '1929', 440, 40, '', '', 'Historiadora', 'F');

  const filho = criaPes(
    'Elias Moretti',
    '1944',
    170,
    250,
    '',
    'enlouqueceu após sumiço do pai; obcecado por admirar o quadro deixado pelo pai para ele; começou a pintar como Constantino;',
    'Pintor',
    'M'
  );

  const esposaFilho = criaPes('Desconhecido', '', 470, 250, '', '', '', 'F');

  const paiCatherine = criaPes('Leonardo Moretti', '1980', 220, 520, '', '', '', 'M');
  const livia = criaPes('Lívia Lima', '1971', -90, 520, '', '', 'Jardineira', 'F');
  const catherine = criaPes('Catherine Lima Moretti', '1998', 220, 770, '', '', 'Cientista', 'F');

  const esposaNeto = criaPes('Hellen Moretti', '', 560, 520, '', '', '', 'F');
  const agatha = criaPes('Agatha Moretti', '2002', 560, 770, '', '', 'Escritora', 'F');

  const homemDesconhecido = criaPes('Desconhecido', '', -410, 520, '', '', '', 'M');
  const barbara = criaPes('Barbara Lima', '2000', -260, 770, '', '', 'Jardineira', 'F');

  const r1 = criaRel(constantino, noralma, 'marriage');
  relFilho(r1, filho);

  const r2 = criaRel(filho, esposaFilho, 'marriage', '1971');
  relFilho(r2, paiCatherine);

  const r3 = criaRel(paiCatherine, livia, 'noMarriage', '1998');
  relFilho(r3, catherine);

  const r4 = criaRel(paiCatherine, esposaNeto, 'marriage', '2002');
  relFilho(r4, agatha);

  const r5 = criaRel(livia, homemDesconhecido, 'noMarriage', '2000');
  relFilho(r5, barbara);

  pivoId = constantino;
  selId = paiCatherine;

  renderizar();
}

carregaExMoretti();
