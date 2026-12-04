const express = require('express');
const session = require('express-session');
const rota_usuario = require('./routes/usuarios');
const rota_categoria = require('./routes/categorias');
const rota_produto = require('./routes/produtos');
const rota_movimentacao = require('./routes/movimentacoes');
const rota_painel = require('./routes/painel');
const expressLayouts = require('express-ejs-layouts');
//--------------------------------------------------//
const session = require('express-session');
const PgStore = require('connect-pg-simple')(session);
const bd = require('../conexao');
//
app.set('trust proxy', 1);
app.use(session({
store: new PgStore({ pool: bd, tableName: 'session',
pruneSessionInterval: false }),
secret: process.env.SESSION_KEY,
resave: false,
saveUninitialized: false,
cookie: {
maxAge: 900000,
httpOnly: true,
sameSite: 'lax',
secure: process.env.VERCEL === '1'
}
}));
//--------------------------------------------------------//
const app = express();
const port = 3000;

app.use(expressLayouts);
app.set('layout', 'layouts/principal');

app.set('view engine', 'ejs');
app.use(express.static('public'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sessão para verificação de usuário logado
app.use(session({
    secret: 'chave-secreta-sesi',
    resave: false,
    saveUninitialized: false
}));

// Disponibiliza o usuário logado para o principal.ejs
app.use((req, res, next) => {
    res.locals.usuarioLogado = req.session.usuario || null;
    next();
});

app.use('/usuarios', rota_usuario);
app.use('/categorias', rota_categoria);
app.use('/produtos', rota_produto);
app.use('/movimentacoes', rota_movimentacao);
app.use('/painel', rota_painel);

// 1. Abre primeiro na tela de boas-vindas
app.get('/', (req, res) => {
    res.render('home');
});

// Página institucional da empresa desenvolvedora (ORYZON)
app.get('/oryzon', (req, res) => {
    res.render('oryzon', { layout: false });
});

// 2. Rota do Menu (index.ejs) com verificação de usuário
app.get('/index', (req, res) => {
    if (!req.session.usuario) {
        return res.render('login', { mensagem: 'Faça login para acessar o sistema!' });
    }
    res.render('index', { mensagem: '' });
});

//app.listen(port, () => {
  //  console.log(`Servidor executando em: http://localhost:${port}`);
//});

if (!process.env.VERCEL) {
    app.listen(port, () => {
        console.log(`Servidor executando em: http://localhost:${port}` );
    });
}