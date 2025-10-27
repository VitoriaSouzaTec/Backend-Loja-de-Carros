// app.js (ou index.js)

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');

dotenv.config(); 

const authRoutes = require('./src/routes/auth'); 
const vehicleRoutes = require('./src/routes/vehicle'); 

const app = express();
const PORT = process.env.PORT || 3000;

// Configuração do CORS (Ajuste o allowedOrigins com a URL da Vercel)
const allowedOrigins = [
    'http://localhost:3000', 
    'http://localhost:5173', 
    'https://loja-de-carros-one.vercel.app/',
    'http://localhost:8080'
];

app.use(cors({ 
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

app.use(helmet()); 
app.use(express.json()); // Middleware para ler JSON
app.use(express.urlencoded({ extended: true })); // Middleware para ler URL-encoded

// --- Configuração das Rotas ---
app.use('/api/auth', authRoutes); // PÚBLICA: /api/auth/login
app.use('/api/vehicles', vehicleRoutes); // PROTEGIDA: /api/vehicles

app.get('/', (req, res) => {
    res.status(200).send('✅ API Ativa!');
});

// --- Inicia o Servidor ---
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});