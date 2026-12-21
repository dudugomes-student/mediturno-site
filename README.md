# MediTurno: site de apresentação

Site estático, sem build. Abra `index.html` ou publique a pasta como está (GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root).

- `index.html`: página, estilos e comportamento
- `relogio.js`: relógio 3D (WebGL2)
- `fundo.js`: fundo de cetim (WebGL2)
- `relogio.webp`: imagem do relógio para quem não tem WebGL
- `404.html`, `favicon.svg`, `apple-touch-icon.png`, `og.jpg`

## Antes de divulgar

- [ ] Contato: ligar o botão "Contato" a um WhatsApp ou e-mail (hoje mostra um aviso).
- [ ] Confirmar antecipação de plantão e pagamento à vista (seções "Um plantão" e "Para quem").
- [ ] Domínio: em Settings → Pages → Custom domain.
- [ ] Remover `<meta name="robots" content="noindex">` do `index.html` para o Google indexar.
- [ ] Trocar `og:image` por endereço completo (`https://seu-dominio/og.jpg`) para a imagem aparecer ao compartilhar.
