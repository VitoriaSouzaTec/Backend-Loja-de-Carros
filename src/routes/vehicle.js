
const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');
const authenticateToken = require('../middleware/authenticate'); // O middleware de proteção
const uploadMiddleware = require('../middleware/upload'); // O novo middleware de upload

// Rota para criar um novo veículo (PROTEGIDA)
// 1. authenticateToken: Verifica se o usuário está logado
// 2. uploadMiddleware: Processa as 3 imagens e anexa as URLs à requisição
// 3. createVehicle: Salva os dados e as URLs no Prisma

router.post(
    '/', 
    authenticateToken, 
    uploadMiddleware, 
    vehicleController.createVehicle
);

// 2. READ ALL (GET /api/vehicles)
router.get(
    '/', 
    authenticateToken, 
    vehicleController.getAllVehicles
);

// 3. READ BY ID (GET /api/vehicles/:id)
router.get(
    '/:id', 
    authenticateToken, 
    vehicleController.getVehicleById
);

// 4. UPDATE (PUT /api/vehicles/:id)
// Nota: Não usamos o uploadMiddleware aqui para simplificar a atualização 
// de campos de texto e URLs.
router.put(
    '/:id', 
    authenticateToken, 
    vehicleController.updateVehicle
);

// 5. DELETE (DELETE /api/vehicles/:id)
router.delete(
    '/:id', 
    authenticateToken, 
    vehicleController.deleteVehicle
);

// Adicionar rotas para GET, PUT, DELETE aqui...

module.exports = router;