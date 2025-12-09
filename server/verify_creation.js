const fs = require('fs');
const axios = require('axios');
const API_URL = 'http://localhost:5000/api';

const log = (msg) => {
    console.log(msg);
    fs.appendFileSync('verify_output.txt', msg + '\n');
};

const run = async () => {
    try {
        fs.writeFileSync('verify_output.txt', 'Starting Verification\n');
        // 1. Login
        log('Logging in as Ram...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            username: 'Ram',
            password: 'password123'
        });
        const token = loginRes.data.token;
        log('Login successful.');

        const config = { headers: { Authorization: `Bearer ${token}` } };

        // 2. Create User
        log('Creating Test User...');
        try {
            await axios.post(`${API_URL}/admin/users`, {
                username: 'VerifyUser_' + Date.now(),
                password: 'password123',
                role: 'Viewer'
            }, config);
            log('User creation successful.');
        } catch (e) {
            log('User creation failed: ' + JSON.stringify(e.response?.data || e.message));
        }

        // 3. Create Invoice
        log('Creating Test Invoice...');
        try {
            await axios.post(`${API_URL}/invoices`, {
                amount: 1000,
                type: 'Payable',
                description: 'Test Invoice',
                project_id: null,
                entity_id: null
            }, config);
            log('Invoice creation successful.');
        } catch (e) {
            log('Invoice creation failed: ' + JSON.stringify(e.response?.data || e.message));
        }

        // 4. Create Project
        log('Creating Test Project...');
        try {
            await axios.post(`${API_URL}/projects`, {
                name: 'Verify Project ' + Date.now(),
                budget: 100000,
                status: 'Active',
                start_date: '2024-01-01',
                end_date: '2024-12-31'
            }, config);
            log('Project creation successful.');
        } catch (e) {
            log('Project creation failed: ' + JSON.stringify(e.response?.data || e.message));
        }

    } catch (error) {
        log('Login failed or server down: ' + error.message);
    }
};

run();
