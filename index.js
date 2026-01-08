const express = require('express');
const bodyParser = require('body-parser');
const morgan = require('morgan');
const path = require('path');
const cors = require('cors');

const apiRoutes = require('./src/presentation/routes/api');
require('./src/config/db'); // Initialize DB

/**
 * Express application instance.
 */
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Static Files (Client Layer)
app.use(express.static(path.join(__dirname, 'src/public')));

// API Routes (Presentation Layer)
app.use('/api', apiRoutes);

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Strict 3-Layer Architecture: Client -> Presentation -> Business -> Data');
});
