const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const prisma = require('../../utils/prisma'); // Instância única do Prisma
const z = require('zod'); // Para validação de dados

// Chave Secreta do JWT (obtida das variáveis de ambiente)
const JWT_SECRET = process.env.JWT_SECRET; 

if (!JWT_SECRET) {
    throw new Error("A chave secreta JWT_SECRET não está definida!");
}

// Esquema de Validação do Zod para o Login
const loginSchema = z.object({
    email: z.string().email("Formato de email inválido."),
    password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres."),
});

const loginAdmin = async (req, res) => {
    const { email, password } = req.body;

    try {
        // 1. Validação de Dados de Entrada com Zod
        loginSchema.parse({ email, password });

        // 2. Encontra o Admin no Neon
        const adminUser = await prisma.admin.findUnique({
            where: { email },
        });

        if (!adminUser) {
            return res.status(401).json({ message: 'Credenciais inválidas.' });
        }

        // 3. Compara a senha com o hash criptografado (bcrypt)
        // Usamos bcrypt.compare para comparar a senha fornecida com o hash salvo no DB
        const isPasswordValid = await bcrypt.compare(password, adminUser.password);

        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Credenciais inválidas.' });
        }

        // 4. Gera o Token JWT
        const token = jwt.sign(
            { 
                userId: adminUser.id, 
                email: adminUser.email 
            },
            JWT_SECRET,
            { expiresIn: '1d' } // Token expira em 1 dia
        );

        // 5. Sucesso: Retorna o token
        return res.status(200).json({
            token,
            message: 'Login realizado com sucesso!',
        });

    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ message: 'Erro de validação.', errors: error.errors });
        }
        console.error('Erro no login:', error);
        return res.status(500).json({ message: 'Erro interno do servidor.' }); 
    }
};

module.exports = { loginAdmin };
