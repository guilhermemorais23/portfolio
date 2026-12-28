# Demo do PAR.

A demo usa as telas de verdade do app. Só o login e o servidor são de mentira, e tudo roda no navegador, com dados fictícios.

- `servidor-falso.ts`: os dados e as respostas que o app espera. Se uma tela nova pedir algo que falta aqui, o console mostra "demo: pedido sem resposta".
- `firebase-falso.ts`: o login.
- `demo.css` e `main.tsx`: a faixa "Demonstração com dados fictícios".

Para atualizar depois de uma versão nova do PAR:

```bash
node scripts/demo-par/montar.mjs <pasta do PAR>
```

A pasta do PAR precisa do frontend instalado (`npm ci` dentro de `frontend/`).
