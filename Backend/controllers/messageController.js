const Message = require('../models/Message');
const HouseOwner = require('../models/HouseOwner');
const EnergyConsultant = require('../models/EnergyConsultant');
const { subscriptionLimits } = require('../models/Subscription');
const {
    sendMessage,
    isAllowedToSendMessage,
} = require('../services/chatService.js');
const cloudinary = require('../util/cloudinary.js');
const Role = require('../models/Role');
const {
    readMessageFromHouseOwner,
} = require('../services/analyticsService.js');

exports.getMessagesByHouseOwner = async (req, res) => {
    const energyConsultant = req.user;

    const houseOwnerId = req.params.houseOwnerId;
    const houseOwner = await HouseOwner.findById(houseOwnerId);

    if (!houseOwner) {
        return res.status(404);
    }

    if (
        houseOwner.energyConsultant.toString() !==
        energyConsultant._id.toString()
    ) {
        return res.status(403).json({ message: 'Forbidden' });
    }

    try {
        const messages = await Message.find({
            $or: [
                { sender: houseOwnerId, receiver: energyConsultant._id },
                { sender: energyConsultant._id, receiver: houseOwnerId },
            ],
        });

        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

exports.sendMessage = async (req, res) => {
    const user = req.user;
    const receiverId = req.params.receiverId;
    const messageJson = req.body.message;
    const message = JSON.parse(messageJson);
    const file = req.file;

    if (receiverId != message.receiver) {
        return res.status(400).json({
            error: 'Message receiver did not match with request parameter',
        });
    } else if (user._id.toString() != message.sender) {
        return res.status(400).json({
            error: 'Message sender did not match with logged in user',
        });
    }

    try {
        if (user.role == Role.HOUSE_OWNER) {
            const isAllowed = await isAllowedToSendMessage(
                user._id.toString(),
                message.receiver,
            );
            if (!isAllowed) {
                return res.status(403).send('Not allowed to send to user');
            }
        } else if (user.role == Role.ENERGY_CONSULTANT) {
            const isAllowed = await isAllowedToSendMessage(
                message.receiver,
                user._id.toString(),
            );
            if (!isAllowed) {
                return res.status(403).send('Not allowed to send to user');
            }
        }

        const savedMessage = await sendMessage(message, file);
        return res.status(200).json(savedMessage);
    } catch (error) {
        console.error('Error sending message:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

exports.getFileUrl = async (req, res) => {
    try {
        const message = await Message.findById(req.params.messageId).select(
            '+filePublicId',
        );

        if (!message) {
            return res.status(404).json({ error: 'Not Found' });
        }
        if (!message.isFile) {
            return res.status(400).json({ error: 'Message has no file' });
        }

        if (
            !message.receiver.equals(req.user._id) &&
            !message.sender.equals(req.user._id)
        ) {
            return res
                .status(403)
                .json({ error: 'Not allowed to access this file' });
        }

        const signedUrl = cloudinary.url(message.filePublicId, {
            sign_url: true,
            expires_at: Math.floor(Date.now() / 1000) + 60 * 10, // 10 minutes expiry
            resource_type: 'raw',
        });

        res.status(200).json({ url: signedUrl });
    } catch (error) {
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

exports.updateReadStatusMessage = async (req, res) => {
    const messageId = req.params.messageId;
    const userId = req.user._id;

    try {
        const message = await Message.findById(messageId);
        if (!message) {
            res.status(404).json({ error: 'Message not found' });
        }

        if (!message.receiver.equals(userId)) {
            res.status(403).json({ error: 'Forbidden' });
        }

        message.readAt = new Date();
        await message.save();

        const sender = await HouseOwner.findById(
            message.sender.toString(),
        ).select('role');

        if (sender && sender.role === 'HouseOwner') {
            readMessageFromHouseOwner(userId, message.sender.toString());
        }

        res.status(200).json({ message: 'Message read status updated' });
    } catch (error) {
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

exports.updateReadStatusBatch = async (req, res) => {
    const user = req.user;
    const senderId = req.params.senderId;

    try {
        await Message.updateMany(
            {
                receiver: user._id,
                sender: senderId,
                readAt: null,
            },
            { $set: { readAt: new Date() } },
        );

        const sender = await HouseOwner.findById(senderId).select('role');

        if (sender && sender.role === 'HouseOwner') {
            readMessageFromHouseOwner(user._id, senderId);
        }

        return res.status(200).json({
            message: 'All unread messages from this sender marked as read',
        });
    } catch (error) {
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

exports.getChatOverviews = async (req, res) => {
    try {
        const user = req.user;
        const userRole = req.user.role;

        let chatOverviews;

        if (userRole === Role.ENERGY_CONSULTANT) {
            // Get all house owners assigned to this consultant
            let houseOwners = req.user.houseOwner;
            const numberOfAllowedHouseOwners =
                subscriptionLimits[user.subscription.subscriptionModel]
                    .maxHouseOwners;
            houseOwners = houseOwners
                .sort((a, b) => {
                    return b.toString().localeCompare(a.toString());
                })
                .slice(0, numberOfAllowedHouseOwners);

            // all houseowner queries performed simultaneously due to promise.all
            chatOverviews = await Promise.all(
                houseOwners.map(async (houseOwner) => {
                    // Get last message
                    const lastMessage = await Message.findOne({
                        $or: [
                            { sender: user._id, receiver: houseOwner },
                            { sender: houseOwner, receiver: user._id },
                        ],
                    }).sort({ timestamp: -1 });

                    // Count unread messages from this house owner
                    const unreadCount = await Message.countDocuments({
                        sender: houseOwner,
                        receiver: user._id,
                        readAt: null,
                    });

                    const houseOwnerDetails = await HouseOwner.findById(
                        houseOwner,
                    ).select('firstname lastname');

                    return {
                        userId: houseOwner.toString(),
                        firstname: houseOwnerDetails.firstname,
                        lastname: houseOwnerDetails.lastname,
                        lastMessage,
                        unreadCount,
                    };
                }),
            );
        } else if (userRole === Role.HOUSE_OWNER) {
            // Get last message
            const consultant = await EnergyConsultant.findById(
                user.energyConsultant,
            );
            const lastMessage = await Message.findOne({
                $or: [
                    { sender: user._id, receiver: consultant._id },
                    { sender: consultant._id, receiver: user._id },
                ],
            }).sort({ timestamp: -1 });

            // Count unread messages from consultant
            const unreadCount = await Message.countDocuments({
                sender: consultant._id,
                receiver: user._id,
                readAt: null,
            });

            chatOverviews = [
                {
                    userId: consultant._id,
                    firstname: consultant.firstname,
                    lastname: consultant.lastname,
                    lastMessage,
                    unreadCount,
                    profilePicture: consultant.profile?.picture || null,
                },
            ];
        }

        res.json(chatOverviews);
    } catch (error) {
        console.error('Error fetching chat overviews:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
