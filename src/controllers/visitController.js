const User = require('../models/userModel');

function clickUpgradeCost(clickValue) {
    return clickValue * 10;
}

function autoUpgradeCost(autoClickPerSecond) {
    return (autoClickPerSecond + 1) * 25;
}

function toGameState(user) {
    return {
        points: user.points,
        clickValue: user.clickValue,
        autoClickPerSecond: user.autoClickPerSecond,
        clickUpgradeCost: clickUpgradeCost(user.clickValue),
        autoUpgradeCost: autoUpgradeCost(user.autoClickPerSecond)
    };
}

async function getCurrentUserAfterPassiveIncome(userId) {
    await User.initializeGameState(userId);
    return User.applyPassiveIncome(userId);
}

async function tryBuyUpgrade(userId, user, cost, setPatch) {
    if (user.points < cost) {
        return;
    }

    await User.updateGameState(userId, setPatch, { points: -cost });
}

exports.newForm = (req, res) => {
    res.redirect('/visits/game');
};

exports.game = async (req, res) => {
    const userId = req.session.user.id;
    const user = await getCurrentUserAfterPassiveIncome(userId);

    if (!user) {
        return res.redirect('/auth/login');
    }

    res.render('pages/visits/new', {
        game: toGameState(user)
    });
};

exports.state = async (req, res) => {
    const userId = req.session.user.id;
    const user = await getCurrentUserAfterPassiveIncome(userId);

    if (!user) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    res.json(toGameState(user));
};

exports.click = async (req, res) => {
    const userId = req.session.user.id;
    await getCurrentUserAfterPassiveIncome(userId);
    await User.incrementPointsByClick(userId);
    res.redirect('/visits/game');
};

exports.upgradeClickValue = async (req, res) => {
    const userId = req.session.user.id;
    const user = await getCurrentUserAfterPassiveIncome(userId);

    if (!user) {
        return res.redirect('/auth/login');
    }

    const cost = clickUpgradeCost(user.clickValue);
    await tryBuyUpgrade(userId, user, cost, { clickValue: user.clickValue + 1 });

    res.redirect('/visits/game');
};

exports.upgradeAutoClick = async (req, res) => {
    const userId = req.session.user.id;
    const user = await getCurrentUserAfterPassiveIncome(userId);

    if (!user) {
        return res.redirect('/auth/login');
    }

    const cost = autoUpgradeCost(user.autoClickPerSecond);
    await tryBuyUpgrade(userId, user, cost, { autoClickPerSecond: user.autoClickPerSecond + 1 });

    res.redirect('/visits/game');
};
