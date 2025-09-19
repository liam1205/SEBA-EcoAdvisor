const HouseOwner = require('../models/HouseOwner');
const User = require('../models/User');
const Message = require('../models/Message');
const { io, app, server } = require('../util/socket');
const Role  = require('../models/Role');
const cloudinary = require('../util/cloudinary.js');
const { addMessageFromHouseOwner } = require('./analyticsService.js');
const fs = require('fs');

exports.isAllowedToSendMessage = async (houseownerId, energyConsultantId) => {
    if (!houseownerId || !energyConsultantId) {
        return false;
    }

    try {
        const houseowners = await HouseOwner.find({
            _id: houseownerId,
            energyConsultant: energyConsultantId,
        });
        return houseowners.length > 0;
    } catch (error) {
        return false;
    }
};

exports.sendMessage = async (message, file) => {
    try {
        const newMessage = new Message({
            sender: message.sender,
            receiver: message.receiver,
            content: message.content,
        });

        if (file) {
            const result = await cloudinary.uploader.upload(file.path, {
                access_mode: 'public',
                public_id: file.filename,
                resource_type: 'raw',
            });
            newMessage.filePublicId = result.public_id;
            newMessage.filename = file.originalname;
            newMessage.isFile = true;
        }

        const savedMessage = await newMessage.save();
        const sender = await User.findById(
            savedMessage.sender.toString(),
        ).select('role');

        if (sender.role === Role.HOUSE_OWNER) {
            await addMessageFromHouseOwner(
                savedMessage.receiver.toString(),
                savedMessage.sender.toString(),
            );
        }
        io.to(`user:${message.receiver}`).emit('newMessage', savedMessage);
        return savedMessage;
    } catch (error) {
        throw new Error('Unable to send message');
    } finally {
        if (file && file.path) {
            fs.unlinkSync(file.path);
        }
    }
};
