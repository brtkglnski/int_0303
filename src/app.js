require('dotenv').config();
const express = require('express');
const session = require('express-session');
const layouts = require('express-ejs-layouts');
const path = require('path');
const { connectDB } = require('./data/db');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(layouts);
app.set('layout', 'layouts/layout');

app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

app.use((req, res, next) => {
    res.locals.session = req.session;
    next();
});

app.get('/', (req, res) => {
    res.redirect('/visits/game');
});

app.use('/visits', require('./routes/visitRoutes'));
app.use('/auth', require('./routes/authRoutes'));

connectDB().then(() => {
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
        console.log(`Server running on port ${port}`);
    });
}).catch((err) => {
    console.error('Failed to connect to the database', err);
    process.exit(1);
});
