/**
 * User service - small abstraction over the user model
 * Keeps controller logic thin and centralizes data access
 */
const userModel = require('../models/userModel');

module.exports = {
    // Return all users (lean objects)
    getAll: async () => userModel.findAll(),
    // Return a single user by id
    getById: async (id) => userModel.findById(id),
    // Update a user by id (used for profile updates)
    updateById: async (id, data) => userModel.updateById(id, data),
};
