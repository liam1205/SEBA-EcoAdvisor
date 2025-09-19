const mongoose = require('mongoose');
const { Address } = require('./Address');
const options = { discriminatorKey: 'role', collection: 'users' };

const UserSchema = new mongoose.Schema(
    {
        firstname: { type: String },
        lastname: { type: String },
        email: { type: String, required: true, unique: true },
        phone: { type: String },
    },
    options,
).add({
    address: Address,
});

module.exports = mongoose.model('User', UserSchema);
