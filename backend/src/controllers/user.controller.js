const User = require('../models/User.model');
const MenuItem = require('../models/MenuItem.model');
const { success, error } = require('../utils/response');

// POST /api/user/favorites/:itemId
exports.toggleFavorite = async (req, res) => {
    try {
        const { itemId } = req.params;
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) return error(res, 'User not found', 404);

        const index = user.favorites.indexOf(itemId);
        if (index === -1) {
            user.favorites.push(itemId);
            await user.save();
            return success(res, { isFavorite: true, message: 'Added to favorites' }, 200);
        } else {
            user.favorites.splice(index, 1);
            await user.save();
            return success(res, { isFavorite: false, message: 'Removed from favorites' }, 200);
        }
    } catch (err) {
        console.error('toggleFavorite error', err);
        return error(res, 'Failed to toggle favorite', 500);
    }
};

// GET /api/user/favorites
exports.getFavorites = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId).populate('favorites');
        if (!user) return error(res, 'User not found', 404);

        return success(res, { favorites: user.favorites }, 200);
    } catch (err) {
        console.error('getFavorites error', err);
        return error(res, 'Failed to fetch favorites', 500);
    }
};
