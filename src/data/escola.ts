/* Tudo o que o site afirma sobre a escola. Só entram aqui informações já publicadas ou confirmadas pela Acquagyn. */
export const escola = {
  nome: 'Acquagyn',
  desde: 1994,
  telefone: '(34) 3217-1207',
  telefoneHref: 'tel:+553432171207',
  whatsapp: 'https://wa.me/553432171207',
  email: 'michelampk31@gmail.com',
  endereco: 'Rua Itabira, 783',
  bairro: 'Daniel Fonseca, Uberlândia, MG',
  instagram: 'https://www.instagram.com/acquagyn.natacao/',
  facebook: 'https://www.facebook.com/enacquagyn',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Acquagyn+Rua+Itabira+783+Uberlandia',
  mapaEmbutido: 'https://www.google.com/maps?q=Rua+Itabira,+783+-+Daniel+Fonseca,+Uberl%C3%A2ndia+-+MG&output=embed',
  horario: 'Segunda a quinta, das 6h30 às 20h',
};

const conversa = (texto: string) => `${escola.whatsapp}?text=${encodeURIComponent(texto)}`;
export const agendar = (aula?: string) => conversa(aula ? `Olá! Gostaria de agendar uma aula experimental de ${aula} na Acquagyn.` : 'Olá! Gostaria de agendar uma aula experimental na Acquagyn.');
export const agendarNivel = (nivel: string, idade: string) => conversa(`Olá! Gostaria de agendar uma aula experimental de natação infantil na Acquagyn. A criança tem ${idade} (nível ${nivel}).`);
export const falarSesi = conversa('Olá! Quero saber mais sobre as aulas no SESI Roosevelt.');

export const menu = [
  ['Aulas', '/aulas'],
  ['Metodologia', '/metodologia'],
  ['Mascotes', '/mascotes'],
  ['A escola', '/escola'],
  ['Contato', '/contato'],
] as const;

export const aulas = [
  {
    id: 'infantil', nome: 'Natação infantil', pedido: 'natação infantil', quem: 'Dos 6 meses aos 13 anos',
    texto: 'Começa no colo dos pais e chega aos quatro estilos. São 8 níveis, e cada criança avança no próprio tempo.',
    fatos: ['Duas aulas por semana', 'Avaliação para indicar o nível', 'Um mascote para cada fase'],
    link: ['Ver os 8 níveis', '#metodologia'],
  },
  {
    id: 'adultos', nome: 'Natação para adultos', pedido: 'natação para adultos', quem: 'Para começar, voltar ou melhorar',
    texto: 'Aprendizado, técnica e condicionamento, a partir de onde você está hoje.',
    fatos: ['Turmas na parceria com o SESI Roosevelt', 'A equipe confirma unidade e horários'],
    link: ['Ver todas as aulas', '/aulas'],
  },
  {
    id: 'hidro', nome: 'Hidroginástica', pedido: 'hidroginástica', quem: 'Adultos e melhor idade',
    texto: 'Uma atividade de baixo impacto para mobilidade, fortalecimento e condicionamento. Não precisa saber nadar.',
    fatos: ['Até 4 aulas por semana', 'Todo o material é da escola'],
    link: ['Ver todas as aulas', '/aulas'],
  },
] as const;

export const niveis = [
  { nome: 'Baby 1', idade: '6 a 12 meses', marca: '6', unidade: 'meses', mascote: 'Stellinha', arquivo: 'stellinha', jeito: 'Carinhosa e acolhedora', ela: true, bicho: 'estrela-do-mar', cor: '#ffc93f', fundo: '#cfb6f7',
    texto: 'O primeiro contato com a água, no colo de quem a criança ama.', aprende: ['Familiarização com a água', 'Estímulos sensoriais', 'Brincadeiras aquáticas', 'Vínculo entre pais e bebê'],
    conquistas: ['Primeiro Mergulho', 'Bolhas Felizes', 'Perninha Alegre', 'Estrelinha d’Água'], sobre: 'Acolhe os bebês e as crianças pequenas com muito amor e ternura.', gosta: 'Brincar com os bebês na água', boletim: 'BabySplash.pdf' },
  { nome: 'Baby 2', idade: '1 a 2 anos', marca: '1', unidade: 'ano', mascote: 'Bibi', arquivo: 'bibi', jeito: 'Rápido e corajoso', ela: false, bicho: 'peixinho', cor: '#ff9f1c', fundo: '#7fdcec',
    texto: 'A confiança cresce brincando, com o corpo todo dentro da água.', aprende: ['Imersão básica', 'Coordenação inicial', 'Movimentos exploratórios', 'Autonomia crescente'],
    conquistas: ['Soprador de Bolhas', 'Flutuador Estrela', 'Peixinho Corajoso', 'Amigo da Água'], sobre: 'Mostra que, com coragem e prática, qualquer desafio na água pode ser superado.', gosta: 'Nadar borboleta em alta velocidade', boletim: 'Peixinhos.pdf' },
  { nome: 'Baby 3', idade: '2 a 3 anos', marca: '2', unidade: 'anos', mascote: 'Acquinha', arquivo: 'acquinha', jeito: 'Líder e animado', ela: false, bicho: 'gotinha', cor: '#4cc9f0', fundo: '#ffcb05',
    texto: 'Jogos e desafios preparam para se virar na água sem o colo.', aprende: ['Flutuação assistida', 'Propulsão inicial', 'Mergulhos simples', 'Primeiros deslocamentos'],
    conquistas: ['Tartaruga Segura', 'Respiração Campeã', 'Flutuador Mestre', 'Guardião da Borda'], sobre: 'A gotinha mais animada da piscina, sempre pronta para ensinar e motivar todos os alunos.', gosta: 'Ensinar novos estilos de natação', boletim: 'Ondas.pdf' },
  { nome: 'Adaptação', idade: '3 a 5 anos', marca: '3', unidade: 'anos', mascote: 'Tuquinha', arquivo: 'tuquinha', jeito: 'Paciente e sábio', ela: false, bicho: 'tartaruguinha', cor: '#7ac943', fundo: '#ff9d7a',
    texto: 'Segurança e confiança para se mover sem ajuda.', aprende: ['Flutuação independente', 'Respiração básica', 'Propulsão de pernas', 'Deslocamentos curtos'],
    conquistas: ['Golfinho Veloz', 'Virada Turbo', 'Resistência Bronze', 'Técnica Afiada'], sobre: 'Ensina que, na natação, a paciência e a técnica são fundamentais.', gosta: 'Nadar crawl com perfeição', boletim: 'Mares.pdf' },
  { nome: 'Iniciação', idade: '5 a 7 anos', marca: '5', unidade: 'anos', mascote: 'Delfi', arquivo: 'delfi', jeito: 'Veloz e inteligente', ela: false, bicho: 'golfinho', cor: '#3d9fdc', fundo: '#a9dd70',
    texto: 'A brincadeira vira nado: começam os movimentos da natação.', aprende: ['Crawl básico', 'Costas inicial', 'Coordenação de pernas e braços', 'Respiração lateral'],
    conquistas: ['Borboleta Iniciante', '4 Estilos', 'Virada Olímpica', 'Resistência Prata'], sobre: 'Inspira os alunos a nadarem com velocidade e técnica apurada.', gosta: 'Fazer viradas rápidas na piscina', boletim: 'Correnteza.pdf' },
  { nome: 'Aperfeiçoamento 1', idade: '7 a 9 anos', marca: '7', unidade: 'anos', mascote: 'Luminha', arquivo: 'luminha', jeito: 'Criativa e divertida', ela: true, bicho: 'polvinho', cor: '#b266e8', fundo: '#ffcb05',
    texto: 'Crawl e costas ganham técnica, e as distâncias aumentam.', aprende: ['Crawl refinado', 'Costas técnico', 'Distâncias médias', 'Viradas básicas'],
    conquistas: ['Medley Master', 'Técnica Ouro', 'Resistência Ouro', 'Pronto para Competir'], sobre: 'Usa os oito tentáculos para demonstrar os movimentos e deixar tudo mais divertido.', gosta: 'Fazer movimentos sincronizados', boletim: 'RitmoTecnica.pdf' },
  { nome: 'Aperfeiçoamento 2', idade: '9 a 12 anos', marca: '9', unidade: 'anos', mascote: 'Pitoco', arquivo: 'pitoco', jeito: 'Determinado e forte', ela: false, bicho: 'caranguejo', cor: '#ff5a36', fundo: '#7fdcec',
    texto: 'Entram o nado de peito e o borboleta.', aprende: ['Peito completo', 'Borboleta inicial', 'Resistência aumentada', 'Técnica apurada'],
    conquistas: ['Superação Aquática', 'Condicionamento Top', 'Crawl Fluente', 'Natação Master'], sobre: 'Com suas garras fortes, mostra que a perseverança leva ao sucesso.', gosta: 'Treinos de resistência', boletim: '' },
  { nome: 'Aperfeiçoamento 3', idade: '12 anos ou mais', marca: '12', unidade: 'anos', mascote: 'Hipinho', arquivo: 'hipinho', jeito: 'Elegante e técnico', ela: false, bicho: 'cavalo-marinho', cor: '#3fc1b0', fundo: '#cfb6f7',
    texto: 'Os quatro estilos dominados, com ritmo e condicionamento.', aprende: ['4 estilos completos', 'Viradas e saídas', 'Velocidade e resistência', 'Treino específico'],
    conquistas: ['Mestre Aquático', 'Resistência Diamante', 'Técnica Platina', 'Campeão Completo'], sobre: 'Demonstra os movimentos com graça e perfeição técnica.', gosta: 'Movimentos técnicos refinados', boletim: '' },
];

export const pilares = [
  ['Segurança em primeiro lugar', 'Protocolos rigorosos de segurança aquática e supervisão constante em todas as aulas.'],
  ['Progressão estruturada', 'Níveis do bebê ao adolescente, com competências claras para passar de um para o outro.'],
  ['Técnica de excelência', 'Ensino dos quatro estilos: crawl, costas, peito e borboleta.'],
  ['Ludicidade e motivação', 'Brincadeira, desafios e conquistas fazem a criança querer voltar.'],
] as const;

export const diferenciais = [
  ['Passaporte do nadador', 'Selos, passaporte e desafios mensais marcam cada conquista.'],
  ['Inclusão e acessibilidade', 'Adaptações específicas para TEA, TDAH, mobilidade reduzida e fobias aquáticas.'],
  ['Competências mensuráveis', 'Objetivos claros e critérios de progressão definidos para cada nível.'],
  ['Aulas planejadas', 'Aquecimento, técnica, exercícios, jogos e retorno ao aluno, em toda aula.'],
  ['Boletim para a família', 'Boletins, vídeos por QR code e guias para os responsáveis acompanharem.'],
  ['Mascotes que ensinam', 'Os oito personagens aparecem nas aulas, no material e nos certificados.'],
] as const;

export const ano = [
  ['Janeiro', 'Início das aulas e semana de integração'], ['Fevereiro', 'Avaliação diagnóstica e desafio aos pais'], ['Março', 'Respiração'], ['Abril', 'Flutuação'],
  ['Maio', 'Festival aquático e propulsão'], ['Junho', 'Avaliação semestral e braçadas'], ['Julho', 'Recesso'], ['Agosto', 'Pernadas'],
  ['Setembro', 'Estilos'], ['Outubro', 'Festival e viradas'], ['Novembro', 'Segurança aquática e resistência'], ['Dezembro', 'Avaliação final e confraternização'],
] as const;

export const duvidas = [
  ['A piscina é aquecida?', 'Sim. A piscina é coberta e tem temperatura controlada, para garantir conforto e segurança durante as aulas.'],
  ['Posso fazer uma aula antes de me matricular?', 'Sim. A aula experimental é gratuita. Chame no WhatsApp, diga a modalidade e a equipe confirma o horário e o local.'],
  ['A partir de qual idade começam as aulas?', 'A natação infantil começa aos 6 meses, no Baby 1. A equipe avalia cada criança para indicar o nível certo.'],
  ['O que preciso levar?', 'Maiô ou sunga, touca, óculos de natação, toalha e chinelo. Pranchas, flutuadores e todo o material de aula são da escola.'],
  ['Preciso saber nadar para fazer hidroginástica?', 'Não. A profundidade é segura e há sempre um profissional qualificado acompanhando.'],
  ['Onde são as aulas de natação para adultos?', 'Na parceria com o SESI Roosevelt. A equipe confirma unidade, turmas e horários no atendimento.'],
] as const;

export const valores = [
  ['Excelência', 'Compromisso com a qualidade no ensino e nos resultados.'],
  ['Cuidado', 'Atenção individualizada e carinhosa a cada aluno.'],
  ['Resultados', 'Desenvolvimento real e evolução contínua.'],
  ['Comunidade', 'Um ambiente familiar, que une pessoas pela paixão pela água.'],
] as const;
