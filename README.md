# E-commerce (backend)

API REST em Node.js e Express para uma loja virtual: produtos, categorias, cupons, pedidos com pagamento via Pix, frete pelo Melhor Envio e painel administrativo.

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express 4](https://img.shields.io/badge/Express-4-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-47a248?logo=mongodb&logoColor=white)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)](LICENSE)

[Ver outros projetos no hub](https://skti-dev.github.io/portfolio-vue-3/)

## Sobre

Backend do [ecommerce-frontend](https://github.com/skti-dev/ecommerce-frontend). Precisa de um cluster MongoDB, uma conta Gmail para os e-mails e um token do Melhor Envio para o frete. Projeto incompleto: o fluxo principal funciona, mas várias partes ficaram pela metade.

| Facilidade de uso | Status |
|---|---|
| Código pra estudo | Incompleto |

## Funcionalidades

- CRUD de produtos (com busca, paginação e avaliações), categorias, cupons, banners, novidades e dados da loja.
- Pedidos com número de acompanhamento, consulta por número e CPF, e atualização de status pelo admin.
- Pix "copia e cola" e QR code gerados no pedido, e e-mail com os dados do pagamento.
- Cálculo de frete pela API do Melhor Envio.
- Upload e remoção de imagens por um serviço de galeria externo.
- Login do admin com JWT e sessão anônima para clientes da loja.
- Logs com Winston e build minificado com Gulp.

## Como usar

### Rodar localmente

Requisitos: [Node.js](https://nodejs.org/) 18+, npm e um cluster [MongoDB Atlas](https://www.mongodb.com/atlas).

```bash
git clone https://github.com/skti-dev/ecommerce-backend.git
cd ecommerce-backend
npm install
cp .env.example .env
npm run serve
```

A API responde em http://localhost:8005/api.

| Comando | O que faz |
|---|---|
| `npm run serve` | Inicia a API (`node index.js`) |
| `npm run dev` | Inicia com recarga automática (nodemon) |
| `npm run build` | Gera a versão minificada em `dist/` (Gulp + Babel) |

Para produção com PM2, copie `ecosystem.config.example.js` para `ecosystem.config.js`.

## Configuração

```bash
cp .env.example .env
```

| Variável | Obrigatória | Para que serve |
|---|---|---|
| `PORT` | Sim | Porta da API (o frontend espera 8005) |
| `NODE_ENV` | Não | `development` ou `production` |
| `DB_USER`, `DB_PASSWORD`, `DB_HOST` | Sim | Usuário, senha e host do cluster do MongoDB Atlas |
| `JWT_SECRET` | Sim | Token do painel admin |
| `JWT_SECRET_USER` | Sim | Token dos clientes da loja |
| `GMAIL_USER`, `GMAIL_PASS` | Sim | Conta e senha de app para os e-mails de pedido |
| `MELHORENVIO_SECRET` | Para frete | Token da API do Melhor Envio |
| `MELHORENVIO_CONTACT_EMAIL` | Para frete | E-mail de contato que o Melhor Envio exige no `User-Agent` |
| `PIX_NAME`, `PIX_CITY`, `PIX_KEY` | Para Pix | Recebedor do Pix gerado nos pedidos |
| `PIX_KEY_TYPE` | Não | Tipo da chave Pix (padrão `cpf`) |
| `GALLERY_ENDPOINT` | Para imagens | Serviço externo de upload de imagens |
| `FRONTEND_LOCAL` | Sim | Origem do frontend liberada no CORS em desenvolvimento |

## Stack

- Node.js, Express 4 e Mongoose 8 (MongoDB)
- jsonwebtoken e bcryptjs
- pixjs e faz-um-pix para o Pix
- Nodemailer, Formidable, Winston
- Gulp + Babel para o build

## Estrutura

```
index.js          # carrega o .env e sobe o app
src/
├── app.js        # Express, CORS e conexão com o banco
├── db.js         # conexão com o MongoDB
├── routes/       # uma rota por recurso (produtos, pedidos, pix, frete...)
├── models/       # schemas do Mongoose
├── middleware/   # autenticação do admin e do cliente
├── services/     # envio de e-mail
└── utils/        # constantes e logger
```

## Créditos e avisos

- Frete calculado pela API do [Melhor Envio](https://melhorenvio.com.br/).

## Licença

Código sob a licença MIT. Veja [`LICENSE`](LICENSE).

---

Feito por [Augusto Seabra](https://github.com/skti-dev) · parte do [hub de projetos](https://skti-dev.github.io/portfolio-vue-3/)
