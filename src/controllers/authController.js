const User = require('../models/userModel');
const { hashPassword, verifyPassword } = require('../crypto/hash');

exports.loginForm = (req, res) => {
    res.render('pages/auth/login');
};

exports.login = async (req, res) => {
    const email = String(req.body.email || '').trim();
    const password = String(req.body.password || '');

    const user = await User.findUserByEmail(email);
    if (!user) {
        return res.redirect('/auth/login');
    }

    const passwordOk = verifyPassword(password, user.passwordHash);
    if (!passwordOk) {
        return res.redirect('/auth/login');
    }

    req.session.user = {
        id: user._id.toString(),
        role: user.role
    };

    res.redirect('/visits/game');
};

exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/auth/login');
    });
};

exports.registerForm = (req, res) => {
    res.render('pages/auth/register');
};

exports.register = async (req, res) => {
    const email = String(req.body.email || '').trim();
    const password = String(req.body.password || '');

    const existing = await User.findUserByEmail(email);
    if (existing) {
        return res.redirect('/auth/register');
    }

    const createdUser = await User.createUser({
        email,
        passwordHash: hashPassword(password),
        role: 'player',
        points: User.DEFAULT_GAME_STATE.points,
        clickValue: User.DEFAULT_GAME_STATE.clickValue,
        autoClickPerSecond: User.DEFAULT_GAME_STATE.autoClickPerSecond,
        lastTickAt: User.DEFAULT_GAME_STATE.lastTickAt
    });

    await User.initializeGameState(createdUser.insertedId.toString());
    res.redirect('/auth/login');
};
