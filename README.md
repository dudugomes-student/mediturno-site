# MediTurno: site de apresentação

Site estático, sem build. Abra `index.html` ou publique a pasta como está (GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root).

- `index.html`: página, estilos e comportamento
- `relogio.js`: relógio 3D (WebGL2)
- `fundo.js`: fundo de seda (WebGL2): uma dobra clara com fio de luz laranja; com mouse, o pano vai atrás do cursor
- `relogio.webp`: imagem do relógio para quem não tem WebGL
- `dm-sans.woff2` (com `dm-sans.woff` de reserva): a fonte
- `404.html`, `favicon.svg`, `apple-touch-icon.png`, `og.jpg`

## Antes de divulgar

- [x] Contato: WhatsApp (11) 93758-5360 no botão "Conversar no WhatsApp", no telefone abaixo dele e no rodapé.
- [ ] Confirmar antecipação de plantão e pagamento à vista (seções "Um plantão" e "Para quem").
- [ ] Domínio: em Settings → Pages → Custom domain.
- [ ] Remover `<meta name="robots" content="noindex">` do `index.html` para o Google indexar.
- [ ] `og:image` aponta para o endereço do GitHub Pages; ao ligar o domínio, trocar por `https://seu-dominio/og.jpg`.

## Desempenho

O fundo ajusta a própria qualidade pelo ritmo de quadros medido durante a rolagem, comparado ao ritmo da tela do aparelho. Não depende do modelo do aparelho nem do modo de economia: um celular forte em modo de economia é tratado pelo que entrega de fato. Durante a rolagem, o fundo é desenhado em resolução menor e volta ao normal quando a página para. Com movimento reduzido no sistema, o fundo fica parado, mas inteiro, e os textos aparecem só com um esmaecer.

Sem WebGL2 (navegador antigo ou aceleração desligada), a seda vira uma imagem parada (`cetim.webp`, `cetim-m.webp` no celular em pé; os nomes ficaram do fundo anterior) e os relógios viram foto (`relogio.webp`).

Para ver o modo em que um aparelho está, abra o site com `?diag=1` no fim do endereço: aparece um quadrinho no canto com o tipo de fundo, o nível de qualidade e o ritmo medido da tela.
