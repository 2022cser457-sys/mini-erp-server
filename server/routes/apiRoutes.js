const express = require('express');
const router = express.Router();

const financeController = require('../controllers/financeController');
const insightController = require('../controllers/insightController');
const adminController = require('../controllers/adminController');
const projectController = require('../controllers/projectController');
const authMiddleware = require('../middleware/authMiddleware');
const authController = require('../controllers/authController');

// Auth Routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.put('/auth/profile', authMiddleware, authController.updateProfile);

// Finance Routes
router.get('/accounts', authMiddleware, financeController.getAccounts);
router.post('/invoices', authMiddleware, financeController.createInvoice);

// Project Routes
router.get('/projects', authMiddleware, projectController.getProjects);
router.post('/projects', authMiddleware, projectController.createProject);

// Insight Routes
router.get('/insights/risk/:projectId', authMiddleware, insightController.getProjectRisk);
router.get('/insights/cashflow', authMiddleware, insightController.getCashFlowForecast);

// Admin Routes
router.get('/admin/users', authMiddleware, adminController.getUsers);
router.post('/admin/users', authMiddleware, adminController.createUser);
router.delete('/admin/users/:id', authMiddleware, adminController.deleteUser);


module.exports = router;
