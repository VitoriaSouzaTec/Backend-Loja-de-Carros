// src/controllers/vehicleController.js

const prisma = require('../config/prisma'); 
const cloudinary = require('../config/cloudinary'); 

// --- FUNÇÃO AUXILIAR: Extrai o Public ID do Cloudinary ---
// É crucial para deletar a imagem. O Cloudinary usa o nome da pasta + o nome do arquivo.
const getPublicIdFromUrl = (url) => {
    // Busca o índice da pasta 'veiculos/' na URL
    const folderName = 'veiculos/';
    const folderIndex = url.indexOf(folderName);

    if (folderIndex !== -1) {
        // Pega a string a partir do nome da pasta (ex: 'veiculos/veiculo-123')
        let publicIdWithExtension = url.substring(folderIndex);
        
        // Remove a extensão do arquivo (ex: .jpg)
        const lastDot = publicIdWithExtension.lastIndexOf('.');
        if (lastDot !== -1) {
             publicIdWithExtension = publicIdWithExtension.substring(0, lastDot);
        }
        return publicIdWithExtension;
    }
    return null;
};
// -----------------------------------------------------------------


// 1. CREATE (POST /)
const createVehicle = async (req, res) => {
    try {
        const imageUrls = req.imageUrls; 
        
        if (!imageUrls || imageUrls.length === 0) {
            return res.status(400).json({ message: 'Pelo menos uma imagem é obrigatória.' });
        }

        const { 
            name, price, year, category, fuel, 
            transmission, direction, km, options 
        } = req.body;
        
        const parsedOptions = Array.isArray(options) 
            ? options 
            : (options ? options.split(',').map(item => item.trim()) : []);
        
        const newVehicle = await prisma.vehicle.create({
            data: {
                name: name,
                price: parseFloat(price),
                year: parseInt(year), 
                category: category,
                fuel: fuel,
                transmission: transmission,
                direction: direction, 
                km: parseInt(km),
                imageUrls: imageUrls,
                options: parsedOptions,
            },
        });

        res.status(201).json({ 
            message: 'Veículo criado com sucesso!', 
            vehicle: newVehicle 
        });

    } catch (error) {
        console.error("Erro ao criar veículo:", error);
        res.status(500).json({ message: 'Erro interno ao salvar o veículo.' });
    }
};


// 2. READ ALL (GET /)
const getAllVehicles = async (req, res) => {
    try {
        const vehicles = await prisma.vehicle.findMany({
            orderBy: { createdAt: 'desc' }
        });
        
        res.status(200).json(vehicles);
    } catch (error) {
        console.error("Erro ao buscar todos os veículos:", error);
        res.status(500).json({ message: 'Erro interno ao buscar veículos.' });
    }
};


// 3. READ BY ID (GET /:id)
const getVehicleById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const vehicle = await prisma.vehicle.findUnique({
            where: { id: parseInt(id) },
        });

        if (!vehicle) {
            return res.status(404).json({ message: 'Veículo não encontrado.' });
        }
        
        res.status(200).json(vehicle);
    } catch (error) {
        console.error("Erro ao buscar veículo por ID:", error);
        res.status(500).json({ message: 'Erro interno ao buscar veículo.' });
    }
};


// 4. UPDATE (PUT /:id)
const updateVehicle = async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            name, price, year, category, fuel, 
            transmission, direction, km, imageUrls, options
        } = req.body;

        // Prepara os dados de atualização e faz a conversão de tipo se o campo existir
        const updateData = {
            name,
            price: price !== undefined ? parseFloat(price) : undefined,
            year: year !== undefined ? parseInt(year) : undefined,
            category,
            fuel,
            transmission,
            direction,
            km: km !== undefined ? parseInt(km) : undefined,
            // Assume que o cliente envia a lista COMPLETA de URLs se houver alteração
            imageUrls: imageUrls !== undefined 
                ? (Array.isArray(imageUrls) ? imageUrls : imageUrls.split(',')) 
                : undefined,
            options: options !== undefined 
                ? (Array.isArray(options) ? options : options.split(',').map(item => item.trim())) 
                : undefined,
        };
        
        // Remove campos 'undefined' para que o Prisma não tente atualizar campos que não foram enviados
        Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);
        
        const updatedVehicle = await prisma.vehicle.update({
            where: { id: parseInt(id) },
            data: updateData,
        });

        res.status(200).json({ 
            message: 'Veículo atualizado com sucesso!', 
            vehicle: updatedVehicle 
        });

    } catch (error) {
        if (error.code === 'P2025') { // Erro do Prisma: Registro não encontrado
            return res.status(404).json({ message: 'Veículo não encontrado para atualização.' });
        }
        console.error("Erro ao atualizar veículo:", error);
        res.status(500).json({ message: 'Erro interno ao atualizar veículo.' });
    }
};


// 5. DELETE (DELETE /:id)
const deleteVehicle = async (req, res) => {
    try {
        const { id } = req.params;
        const vehicleId = parseInt(id);

        // 1. Busca o veículo para obter as URLs das imagens
        const vehicleToDelete = await prisma.vehicle.findUnique({
            where: { id: vehicleId },
            select: { imageUrls: true } // Seleciona apenas as URLs
        });

        if (!vehicleToDelete) {
            return res.status(404).json({ message: 'Veículo não encontrado para exclusão.' });
        }
        
        // 2. Tenta excluir as imagens do Cloudinary
        const deletePromises = vehicleToDelete.imageUrls.map(url => {
            const publicId = getPublicIdFromUrl(url); 
            if (publicId) {
                // A função destroy do Cloudinary usa o public ID completo (incluindo a pasta)
                return cloudinary.uploader.destroy(publicId);
            }
            return Promise.resolve({ result: 'skipped' }); // Ignora URLs inválidas
        });

        await Promise.all(deletePromises);

        // 3. Exclui o veículo do banco de dados (Prisma)
        await prisma.vehicle.delete({
            where: { id: vehicleId }
        });

        res.status(200).json({ 
            message: 'Veículo e imagens associadas excluídos com sucesso!' 
        });

    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Veículo não encontrado para exclusão.' });
        }
        console.error("Erro ao excluir veículo:", error);
        res.status(500).json({ message: 'Erro interno ao excluir veículo.' });
    }
};


module.exports = {
    createVehicle,
    getAllVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle,
};