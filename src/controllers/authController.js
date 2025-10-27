// src/controllers/authController.js

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma'); // Importa a instância única
const JWT_SECRET = process.env.JWT_SECRET;

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Busca o Administrador no Prisma
        const admin = await prisma.admin.findUnique({
            where: { email: email },
        });

        // 2. Verifica se o usuário existe
        if (!admin) {
            // 🚨 401 OCORRE AQUI se o email não for encontrado 🚨
            return res.status(401).json({ message: 'Credenciais inválidas.' });
        }
        
        // 3. Compara a senha (a senha no banco DEVE ser um hash Bcrypt)
        const isMatch = await bcrypt.compare(password, admin.password);
        
        if (!isMatch) {
            // 🚨 401 OCORRE AQUI se a senha não bater 🚨
            return res.status(401).json({ message: 'Credenciais inválidas.' });
        }

        // 4. Gera o Token JWT
        const token = jwt.sign(
            // Payload: Incluímos o ID e email do admin
            { id: admin.id, email: admin.email, role: 'admin' }, 
            JWT_SECRET, 
            { expiresIn: '1d' } // Expira em 1 dia
        );

        // 5. Retorna o Token
        res.status(200).json({ 
            message: 'Login realizado com sucesso!',
            token: token 
        });

    } catch (error) {
        console.error("Erro no processo de login:", error);
        res.status(500).json({ message: 'Erro interno do servidor.' });
    }
};

module.exports = {
    login,
};