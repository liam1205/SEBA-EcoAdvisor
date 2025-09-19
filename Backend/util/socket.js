const { Server } = require('socket.io');
const http = require('http');
const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: ['http://localhost:5173'],
    },
    maxHttpBufferSize: 1e7, //10MB
});

io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
        return next(new Error('Authentication error'));
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return next(new Error('Authentication error'));
        }
        socket.user = decoded;
    });

    next();
});

io.on('connection', (socket) => {
    const user = socket.user;
    if (!user) {
        socket.disconnect();
    } else {
        socket.join(`user:${user.userId}`);

        socket.on('disconnect', () => {
            //rooms are left automatically upon disconnection
        });
    }
});

module.exports = { io, app, server };
