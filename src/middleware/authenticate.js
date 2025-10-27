

const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET;
const dotenv = require('dotenv');

dotenv.config();

const authenticateToken = (req, res, next) => {
    // 1. cabeçalho Authorization
    const authHeader = req.headers.authorization;
    // 2. Extrai o token, esperando o formato "Bearer <token>"
    const token = authHeader && authHeader.startsWith('Bearer ') 
        ? authHeader.split(" ")[1]?.trim() 
        : null;

    if (!token) {
        // Retorna 401 se o token não foi fornecido
        return res.status(401).json({ 
            message: "acesso negado. token não fornecido (401)" 
        });
    }

    // 3. Verifica o token
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            // Retorna 403 se o token for inválido ou expirado
            return res.status(403).json({ 
                message: "Token inválido ou expirado (403)." 
            });
        }
        
        // 4. Se for válido, anexa o payload do usuário à requisição
        req.user = user; 
        next();
    });
};

module.exports = authenticateToken;