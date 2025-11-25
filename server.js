const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;

// --- Lógica da Simulação ---

const FIELD_WIDTH = 105; // Largura do campo em metros
const FIELD_HEIGHT = 68;  // Altura do campo em metros
const UPDATE_INTERVAL_MS = 2000; // Intervalo de atualização em milissegundos

class Player {
    constructor(playerId, name, startX, startY) {
        this.playerId = playerId;
        this.name = name;
        
        // Atributos de Posição
        this.x = startX;
        this.y = startY;
        this.targetX = this.x;
        this.targetY = this.y;

        // Atributos de Sensor
        this.heart_rate = Math.floor(Math.random() * (100 - 80 + 1)) + 80;
        this.velocity = 0.0; // m/s
        this.activity_state = 'RESTING';
    }

    // Define um novo alvo aleatório dentro do campo
    setNewTarget() {
        this.targetX = Math.random() * FIELD_WIDTH;
        this.targetY = Math.random() * FIELD_HEIGHT;
    }

    update_data() {
        // 1. Atualiza o estado de atividade (RESTING, JOGGING, SPRINTING)
        const stateProbabilities = {
            'RESTING': { states: ['RESTING', 'JOGGING'], weights: [0.8, 0.2] },
            'JOGGING': { states: ['RESTING', 'JOGGING', 'SPRINTING'], weights: [0.2, 0.7, 0.1] },
            'SPRINTING': { states: ['JOGGING', 'SPRINTING'], weights: [0.6, 0.4] }
        };
        const { states, weights } = stateProbabilities[this.activity_state];
        this.activity_state = this.getWeightedRandom(states, weights);

        // 2. Atualiza os valores dos sensores com base no estado
        if (this.activity_state === 'RESTING') {
            this.heart_rate = this.getRandomValue(80, 110, 3);
            this.velocity = Math.random() * 1.5;
        } else if (this.activity_state === 'JOGGING') {
            this.heart_rate = this.getRandomValue(110, 150, 5);
            this.velocity = 1.5 + Math.random() * 3.0;
        } else if (this.activity_state === 'SPRINTING') {
            this.heart_rate = this.getRandomValue(150, 190, 5);
            this.velocity = 4.5 + Math.random() * 8.5; // Velocidade de sprint pode ser maior
        }
        
        // 3. Lógica de movimento
        const distanceToTarget = Math.hypot(this.targetX - this.x, this.targetY - this.y);

        // Se o jogador está perto do alvo, ou aleatoriamente, define um novo alvo
        if (distanceToTarget < 5 || Math.random() < 0.05) {
            this.setNewTarget();
        }
        
        // Move o jogador em direção ao alvo
        const angleToTarget = Math.atan2(this.targetY - this.y, this.targetX - this.x);
        const distanceToMove = this.velocity * (UPDATE_INTERVAL_MS / 1000);

        this.x += Math.cos(angleToTarget) * distanceToMove;
        this.y += Math.sin(angleToTarget) * distanceToMove;

        // 4. Garante que os valores permaneçam dentro dos limites
        this.heart_rate = Math.max(60, Math.min(200, this.heart_rate));
        this.velocity = Math.max(0.0, this.velocity);
        this.x = Math.max(0, Math.min(FIELD_WIDTH, this.x));
        this.y = Math.max(0, Math.min(FIELD_HEIGHT, this.y));
    }
    
    getWeightedRandom(items, weights) {
        let i, sum = 0;
        const r = Math.random();
        for (i in weights) {
            sum += weights[i];
            if (r <= sum) return items[i];
        }
    }

    getRandomValue(baseMin, baseMax, fluctuation) {
        return Math.floor(Math.random() * (baseMax - baseMin + 1)) + baseMin + (Math.random() * fluctuation * 2) - fluctuation;
    }

    getData() {
        return {
            playerId: this.playerId,
            name: this.name,
            activity_state: this.activity_state,
            heart_rate: Math.round(this.heart_rate),
            velocity: parseFloat(this.velocity.toFixed(2)),
            x: this.x,
            y: this.y
        };
    }
}

const players = [
    new Player(1, "Jogador A", 52.5, 34), // Center
    new Player(2, "Jogador B", 20, 15),   // Defense
    new Player(3, "Jogador C", 80, 50),   // Forward
    new Player(4, "Jogador D", 50, 60)    // Midfield
];

// --- Configuração do Servidor ---

// Servir o arquivo index.html na rota raiz
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

io.on('connection', (socket) => {
    console.log('Um usuário se conectou.');
    socket.on('disconnect', () => {
        console.log('Usuário desconectado.');
    });
});

// Inicia a simulação e a emissão de dados
setInterval(() => {
    const playersData = players.map(player => {
        player.update_data();
        return player.getData();
    });
    io.emit('player-data', playersData);
}, UPDATE_INTERVAL_MS);

server.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}. Abra http://localhost:${PORT} em seu navegador.`);
});
