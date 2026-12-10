/* Dados dos projetos — fonte única para o rack 3D, a home e a galeria.
   status: live (no ar) · private (interno) · wip (em desenvolvimento) */
window.PROJECTS = [
  {
    slug: 'pulsodev',
    title: 'PulsoDev',
    subtitle: 'o pulso da programação brasileira',
    desc: 'Portal que reúne vagas, salários, vídeos dos criadores brasileiros, o que está em alta no TabNews, notícias e eventos num só lugar, e se atualiza sozinho. Uma API na Vercel coleta as fontes públicas, uma tarefa diária guarda o histórico de vagas no Supabase (Postgres) para mostrar tendências e salários, e toda segunda o Claude escreve o resumo da semana. Na capa, um mapa do Brasil em pontos acende nas cidades das vagas e dos devs ativos no GitHub.',
    tags: ['JavaScript', 'Vercel Functions', 'Supabase', 'Claude API', 'Canvas'],
    status: 'live', statusLabel: 'no ar',
    url: 'https://pulsodev.vercel.app/', host: 'pulsodev.vercel.app',
    thumb: 'assets/img/thumb-pulsodev.jpg',
    gallery: [
      { src: 'assets/img/gallery-pulsodev-1.jpg', caption: 'PulsoDev — capa com o mapa do Brasil' },
      { src: 'assets/img/gallery-pulsodev-2.jpg', caption: 'PulsoDev — vagas recentes da comunidade' },
      { src: 'assets/img/gallery-pulsodev-3.jpg', caption: 'PulsoDev — tendências e salários' }
    ]
  },
  {
    slug: 'central-de-operacoes',
    title: 'Central de Operações',
    subtitle: 'dashboard de suporte N2',
    desc: 'Minha rotina real de analista de suporte N2 em portaria remota, em forma de dashboard: mosaico de câmeras ao vivo, status de 12 dispositivos (pfSense, MikroTik, leitores faciais, biometria, CFTV), fila de chamados por SLA e o fluxo padrão de atendimento — abertura, diagnóstico, execução, validação e encerramento, do WhatsApp até o teste com o morador.',
    tags: ['HTML5', 'CSS3', 'JavaScript', 'Vercel'],
    status: 'live', statusLabel: 'no ar',
    url: 'https://centraldeoperacao.vercel.app/', host: 'centraldeoperacao.vercel.app',
    thumb: 'assets/img/thumb-centraldeoperacao.jpg',
    gallery: [
      { src: 'assets/img/gallery-centraldeoperacao-1.jpg', caption: 'Mosaico de câmeras e dispositivos' },
      { src: 'assets/img/gallery-centraldeoperacao-2.jpg', caption: 'SLA, log de atendimento e sistemas' }
    ]
  },
  {
    slug: 'confirmo',
    title: 'Confirmô',
    subtitle: 'RSVP via WhatsApp',
    desc: 'Landing page de um SaaS que dispara convites, cobra quem não respondeu e mostra as confirmações em tempo real num painel único, sem trocar mensagem uma por uma.',
    tags: ['React', 'Tailwind', 'Vercel'],
    status: 'live', statusLabel: 'no ar',
    url: 'https://confirm-indol.vercel.app/', host: 'confirm-indol.vercel.app',
    thumb: 'assets/img/thumb-confirmo.jpg',
    gallery: [{ src: 'assets/img/thumb-confirmo.jpg', caption: 'Confirmô — landing page' }]
  },
  {
    slug: 'devhub',
    title: 'devHub',
    subtitle: 'hub pessoal para devs',
    desc: 'Hub pra parar de espalhar anotações técnicas, snippets, erros resolvidos e ideias entre Notion, gists e a própria memória: tudo organizado por projeto, com Dashboard, Dev Brain e quatro vaults de conteúdo reutilizável (Code, Error, Idea, Tool). Tem perfil público com dados do GitHub ao vivo, Dev Feed de build-in-public e biblioteca pública de snippets. Pro via Stripe é mais apoio ao projeto do que paywall.',
    tags: ['Next.js', 'TypeScript', 'Supabase', 'Stripe'],
    status: 'wip', statusLabel: '80% pronto',
    host: 'devhub — build in public',
    thumb: 'assets/img/thumb-devhub.png',
    gallery: [
      { src: 'assets/img/gallery-devhub-1.png', caption: 'devHub — home' },
      { src: 'assets/img/gallery-devhub-2.png', caption: 'devHub — login' },
      { src: 'assets/img/gallery-devhub-3.png', caption: 'devHub — planos' },
      { src: 'assets/img/gallery-devhub-4.png', caption: 'devHub — biblioteca pública' }
    ]
  },
  {
    slug: 'searching',
    title: 'Searching',
    subtitle: 'garimpador de vagas de TI',
    desc: 'Painel pessoal pra parar de vasculhar vaga por vaga: busca vagas de TI por cargo, cidade e filtros avançados, calcula um score de compatibilidade com minhas habilidades e organiza cada candidatura num funil kanban (encontrada → enviada → em andamento → entrevista). Também garimpa empresas locais sem site como leads de freelance.',
    tags: ['HTML5', 'CSS3', 'JavaScript', 'Vercel API'],
    status: 'wip', statusLabel: 'front-end pronto',
    host: 'acesso restrito',
    thumb: 'assets/img/thumb-searching.jpg',
    gallery: [
      { src: 'assets/img/gallery-searching-1.jpg', caption: 'Tela de acesso restrito' },
      { src: 'assets/img/gallery-searching-2.jpg', caption: 'Busca de vagas com filtros avançados' },
      { src: 'assets/img/gallery-searching-3.jpg', caption: 'Funil kanban das candidaturas' },
      { src: 'assets/img/gallery-searching-4.jpg', caption: 'Score de compatibilidade com o perfil' },
      { src: 'assets/img/gallery-searching-5.jpg', caption: 'Garimpo de empresas locais sem site' },
      { src: 'assets/img/gallery-searching-6.jpg', caption: 'Aprovação de acessos' },
      { src: 'assets/img/gallery-searching-7.jpg', caption: 'Ajustes e chaves de API' }
    ]
  },
  {
    slug: 'youneed',
    title: 'YouNeed',
    subtitle: 'prospecção de negócios locais',
    desc: 'Ferramenta pra quem vende sites: escolhe um nicho e uma cidade, garimpa empresas reais no OpenStreetMap (sem site, sem avaliação = cliente ideal), gera uma landing page de demonstração pra cada uma e conduz tudo num funil Kanban. Rascunho de abordagem no WhatsApp gerado com IA (Claude, com a chave do próprio usuário). Protótipo 100% client-side.',
    tags: ['JavaScript', 'Overpass API', 'Anthropic API'],
    status: 'wip', statusLabel: 'protótipo',
    host: 'youneed — prospecção local',
    thumb: 'assets/img/thumb-youneed.png',
    gallery: [
      { src: 'assets/img/gallery-youneed-1.png', caption: 'YouNeed — login' },
      { src: 'assets/img/gallery-youneed-2.png', caption: 'YouNeed — funil com resultados' },
      { src: 'assets/img/gallery-youneed-3.png', caption: 'YouNeed — lead com LP gerada' },
      { src: 'assets/img/gallery-youneed-4.png', caption: 'YouNeed — administração e integrações' }
    ]
  },
  {
    slug: 'olie',
    title: 'Olie',
    subtitle: 'site institucional',
    desc: 'Site para produtora audiovisual especializada em cobrir experiências reais de marcas — mais de uma década de mercado, atendendo grandes empresas e agências. Construí a identidade visual e a estrutura do zero: hero, posicionamento e uma vitrine de cases com fotos de bastidores.',
    tags: ['HTML5', 'CSS3', 'Vercel', 'Identidade visual'],
    status: 'live', statusLabel: 'no ar',
    url: 'https://olie-pi.vercel.app', host: 'olie-pi.vercel.app',
    thumb: 'assets/img/thumb-olie.jpg',
    gallery: [{ src: 'assets/img/thumb-olie.jpg', caption: 'Olie — site institucional' }]
  },
  {
    slug: 'figpro',
    title: 'FigPro',
    subtitle: 'Figma para código',
    desc: 'Desafio de replicar um design do Figma em HTML e CSS puro, pixel a pixel: tipografia grande e ilustrada, seções com parallax, catálogo de produto e microinterações — sem framework, sem atalho. Projeto da trilha Codeboost, focado em fidelidade visual e organização de CSS.',
    tags: ['HTML5', 'CSS3', 'Figma to code'],
    status: 'live', statusLabel: 'no ar',
    url: 'https://projeto-figpro1.vercel.app/', host: 'projeto-figpro1.vercel.app',
    thumb: 'assets/img/thumb-figpro.jpg',
    gallery: [
      { src: 'assets/img/gallery-figpro-1.jpg', caption: 'FigPro — hero' },
      { src: 'assets/img/gallery-figpro-2.jpg', caption: 'FigPro — tipografia "Stories"' },
      { src: 'assets/img/gallery-figpro-3.jpg', caption: 'FigPro — catálogo de stickers' }
    ]
  },
  {
    slug: 'central-de-treinamento',
    title: 'Central de Treinamento',
    subtitle: 'manuais operacionais',
    desc: 'Plataforma de manuais operacionais com passo a passo guiado para configurar MikroTik e sistemas de monitoramento — front-end aplicado direto na minha rotina de redes. Projeto privado, de uso interno.',
    tags: ['HTML5', 'CSS3', 'Documentação técnica'],
    status: 'private', statusLabel: 'uso interno',
    host: 'projeto privado',
    thumb: 'assets/img/thumb-treinamento.jpg',
    gallery: [
      { src: 'assets/img/gallery-treinamento-1.jpg', caption: 'Categorias de dispositivos' },
      { src: 'assets/img/gallery-treinamento-2.jpg', caption: 'Visão geral' }
    ]
  }
];
