// src/middlewares/upload.js - CÓDIGO CORRIGIDO

const multer = require('multer');
const cloudinary = require('../config/cloudinary'); 
const streamifier = require('streamifier'); // 👈 Nova dependência para lidar com buffers

// 1. Configuração do Multer para armazenar em memória (Buffer)
// O armazenamento em memória é necessário para enviar o Buffer ao Cloudinary via stream.
const storage = multer.memoryStorage();

// 2. Configuração do Multer: Campo 'images' (até 3 arquivos)
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // Limite de 5MB por arquivo
}).array('images', 3); 

// 3. Função principal de upload que será chamada na rota
const uploadToCloudinary = (req, res, next) => {
    // 1. Processa o upload inicial com Multer
    upload(req, res, async function (err) {
        if (err) {
            // Lidar com erros do Multer (limite de tamanho/arquivos)
            return res.status(400).json({ message: `Erro no upload: ${err.message}` });
        }
        
        // Se não houver arquivos, não há o que fazer
        if (!req.files || req.files.length === 0) {
            // Pode ser que a rota não exija imagens, ou é um PUT sem novas imagens
            // Se for POST e exigir, a verificação deve ser feita no Controller
            return next(); 
        }

        const uploadPromises = req.files.map(file => {
            return new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: 'veiculos', // Sua pasta no Cloudinary
                        resource_type: 'image',
                        public_id: `veiculo-${Date.now()}-${file.originalname}`,
                    },
                    (error, result) => {
                        if (result) {
                            resolve(result.secure_url); // Retorna a URL segura
                        } else {
                            reject(error);
                        }
                    }
                );
                
                // Envia o buffer da imagem para o stream do Cloudinary
                streamifier.createReadStream(file.buffer).pipe(stream);
            });
        });

        try {
            // Espera todos os uploads terminarem
            const imageUrls = await Promise.all(uploadPromises);
            
            // Anexa a lista de URLs à requisição para o Controller
            req.imageUrls = imageUrls; 
            next();
        } catch (uploadError) {
            console.error("Erro ao fazer upload para o Cloudinary:", uploadError);
            res.status(500).json({ message: 'Erro ao salvar imagens no servidor externo.' });
        }
    });
};

module.exports = uploadToCloudinary;