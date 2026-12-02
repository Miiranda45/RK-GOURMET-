# RK Gourmet · Cardápio de salão

Cardápio digital para o cliente que está **consumindo na casa**. Ele navega, toca no **+** para montar a sua seleção (com fotos, quantidades e total) e, quando o garçom vem à mesa, toca em **Mostrar ao garçom**: abre uma comanda grande e legível. Nada é enviado. A seleção fica só no celular do cliente, por 6 horas.

É um site estático (HTML + CSS + JS puro, sem build). Para publicar, basta subir a pasta em qualquer hospedagem estática (Vercel, Netlify, GitHub Pages, hospedagem comum) e apontar um QR Code único, colado nas mesas, para o endereço.

## Estrutura
```
index.html     estrutura, ícones e artes em SVG
css/app.css    visual (mobile-first, tema claro/escuro)
js/data.js     ⬅ itens, preços, fotos, horário e link de avaliação do Google
js/app.js      cardápio, seleção, comanda para o garçom e avaliação
img/           fotos
```

## Ajustes do dia a dia (só em `js/data.js`)
- **Itens e preços:** edite `RK_ITENS`. Os itens com `destaque: true` aparecem nos cartões grandes do topo. Funcionam melhor os que têm foto.
- **Fotos:** coloque em `img/` e use `foto: "img/arquivo.jpg"`. Use imagens quadradas de 800 px ou mais.
- **Itens com opções** (tamanho, sabor, leite): ao tocar no +, abre a tela do item para o cliente escolher.
- **`consulta: true`:** o item aparece no cardápio com "Consulte a equipe" e não entra na seleção. Serve para encomendas e eventos.
- **Avaliação:** cole o link do Google em `GOOGLE_REVIEW_URL`. Para pegar o link: Perfil da Empresa no Google > "Pedir avaliações".

## Avaliações e regras do Google
O Google proíbe oferecer brindes em troca de avaliação e proíbe filtrar quem é convidado a avaliar. Por isso, o link do Google aparece para todas as notas. Nas notas de 1 a 3, o cardápio também convida o cliente a chamar a equipe para resolver o problema ainda durante a visita.
