const { ObjectId } = require('mongodb');
const { getDB } = require('../data/db');

const DEFAULT_GAME_STATE = {
    points: 0,
    clickValue: 1,
    autoClickPerSecond: 0,
    lastTickAt: new Date().toISOString()
};

function usersCollection() {
    return getDB().collection('users');
}

function toObjectId(userId) {
    return new ObjectId(userId);
}

function normalizeNumber(value, fallback) {
    return typeof value === 'number' ? value : fallback;
}

function normalizeGameState(user) {
    return {
        points: normalizeNumber(user.points, DEFAULT_GAME_STATE.points),
        clickValue: normalizeNumber(user.clickValue, DEFAULT_GAME_STATE.clickValue),
        autoClickPerSecond: normalizeNumber(user.autoClickPerSecond, DEFAULT_GAME_STATE.autoClickPerSecond),
        lastTickAt: user.lastTickAt || DEFAULT_GAME_STATE.lastTickAt
    };
}

function findUserByEmail(email) {
    return usersCollection().findOne({ email: email });
}

function createUser(user) {
    return usersCollection().insertOne(user);
}

function findUserById(userId) {
    return usersCollection().findOne({ _id: toObjectId(userId) });
}

async function initializeGameState(userId) {
    const user = await findUserById(userId);
    if (!user) {
        return null;
    }

    await usersCollection().updateOne(
        { _id: toObjectId(userId) },
        { $set: normalizeGameState(user) }
    );

    return findUserById(userId);
}

async function applyPassiveIncome(userId) {
    const user = await findUserById(userId);
    if (!user) {
        return null;
    }

    const lastTick = new Date(user.lastTickAt || new Date().toISOString());
    const now = new Date();
    const elapsedSeconds = Math.floor((now.getTime() - lastTick.getTime()) / 1000);

    if (elapsedSeconds <= 0) {
        return user;
    }

    const update = {
        $set: { lastTickAt: now.toISOString() }
    };

    if (user.autoClickPerSecond > 0) {
        update.$inc = { points: elapsedSeconds * user.autoClickPerSecond };
    }

    await usersCollection().updateOne({ _id: toObjectId(userId) }, update);

    return findUserById(userId);
}

async function incrementPointsByClick(userId) {
    const user = await findUserById(userId);
    if (!user) {
        return null;
    }

    await usersCollection().updateOne(
        { _id: toObjectId(userId) },
        { $inc: { points: user.clickValue } }
    );

    return findUserById(userId);
}

function updateGameState(userId, setPatch = {}, incPatch = {}) {
    const update = {};

    if (Object.keys(setPatch).length > 0) {
        update.$set = setPatch;
    }

    if (Object.keys(incPatch).length > 0) {
        update.$inc = incPatch;
    }

    if (Object.keys(update).length > 0) {
        return usersCollection().updateOne({ _id: toObjectId(userId) }, update);
    }

    return Promise.resolve(null);
}

module.exports = {
    findUserByEmail,
    createUser,
    findUserById,
    initializeGameState,
    applyPassiveIncome,
    incrementPointsByClick,
    updateGameState,
    DEFAULT_GAME_STATE
};