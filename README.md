# Acquagyn: site da escola

Site em Astro com uma Home 3D (three.js) dentro de uma piscina e as páginas Aulas, Metodologia, Mascotes, A escola e Contato, com publicação pela integração GitHub → Vercel. Conteúdo institucional e fotos recuperados da Acquagyn; logo oficial fornecida pelo responsável pela escola.

## Executar

Requer Node.js 22.x (22.12 ou superior) e npm.

```sh
npm ci
npm run dev
```

Prévia de desenvolvimento: http://127.0.0.1:4321/ . O Astro 7 mantém o servidor em segundo plano; `npx astro dev stop` encerra esse servidor.

```sh
npm run check
npm run build
npm run preview
```

A prévia da versão compilada fica em http://127.0.0.1:4322/ . Os arquivos publicáveis ficam em `dist/`.

Os testes automáticos da página anterior foram retirados junto com ela; ainda não há testes escritos para a versão nova.

## Organização

- `src/pages/`: Home, Aulas, Metodologia, Mascotes, A escola, Contato, 404 e os endereços antigos (`[legacy].astro`).
- `src/cena/`: a piscina 3D (água, raias, mascotes boiando, câmera e roteiro do scroll).
- `src/componentes/`: topo, rodapé, logo, botões, passaporte, perguntas e abertura das páginas.
- `src/data/escola.ts`: contatos, aulas, níveis, mascotes, dúvidas e mensagens do WhatsApp.
- `src/scripts/`: menu, Home, foto com água animada e páginas internas.
- `src/styles/`: `site.css` (geral e Home) e `paginas.css` (páginas internas).
- `public/cena/` e `public/images/`: imagens da piscina, mascotes, fotos e marca.
- `public/boletins/`: sete PDFs do site original, nos mesmos caminhos.
- `assets/original/` e `docs/`: materiais originais e registros da versão anterior.

Sem WebGL 2, com movimento reduzido no sistema ou pelo botão do rodapé, o site mostra uma versão parada com o mesmo conteúdo.

## Conteúdo que ainda precisa ser fornecido

1. O repositório anterior descreve oito etapas do bebê ao adolescente, que são as etapas publicadas. A menção anterior a nove níveis, sem detalhamento do nono, fica registrada apenas na auditoria. Uma nova etapa pode ser adicionada após confirmação da escola.
2. Fotos reais de natação infantil e de adulto em aula, preferencialmente em alta resolução. Atualmente essas cenas usam materiais e piscina da escola, com legendas fiéis.
3. Depoimentos reais, com fonte e autorização de uso. O array `testimonials` está vazio; nenhum relato foi inventado.
4. Revisão pedagógica dos PDFs: o site anterior associava `Adulto.pdf` a dois níveis diferentes. O arquivo foi mantido como recurso independente.
5. Horários dos demais dias, grade de turmas e endereço completo da parceria SESI, se desejado. Nada foi inferido.

O vídeo de 18 segundos da versão anterior continua em `public/videos/`, mas não aparece no site.

## Publicação e Google

Repositório: https://github.com/zKaminise/acquagyn-teste . A branch `main` aciona a integração existente da Vercel. `vercel.json` fixa Astro, `npm ci`, `npm run build` e a saída `dist`, além dos redirecionamentos permanentes de `/sobre`, `/servicos` e `/niveis`. Somente `dist/` é servido; originais e documentos internos não entram no site.

O domínio principal confirmado pelo usuário é `https://www.acquagyn.com.br/`. A página inclui título, descrição, canonical, dados LocalBusiness, imagem social própria, `robots.txt` e `sitemap.xml`. O conteúdo está no HTML inicial. Pré-visualizações da Vercel e a página 404 recebem `noindex`.

Para o Google Search Console, verificar a propriedade do domínio e enviar `https://www.acquagyn.com.br/sitemap.xml`. Se a verificação for por meta tag, configurar o token fornecido pelo Google em `PUBLIC_GOOGLE_SITE_VERIFICATION` e recompilar. Não há token inventado nem garantia de prazo de indexação. Não há formulário, CRM, analytics ou cookies de marketing na implementação.

## Trocar imagens e vídeo

- Preserve a logo oficial em `assets/original/logo-official.png`; execute `npm run images` e `node scripts/brand-assets.mjs` para regenerar suas aplicações.
- Substitua as fotos de origem e gere as versões WebP com `npm run images`. Atualize legendas e descrições se a cena mudar.
- Rode `npm run check` e `npm run build` antes de publicar alterações.

## Referências

[Site original](https://www.acquagyn.com.br/) · [Astro](https://docs.astro.build/) · [three.js](https://threejs.org/docs/) · [Lenis](https://github.com/darkroomengineering/lenis)

Detalhes em `docs/AUDIT.md`, `docs/LINKS.md`, `IMAGE_ASSETS.md` e `docs/DELIVERY.md`.
