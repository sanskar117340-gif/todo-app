require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const taskRoutes = require('./routes/taskRoute');
const authRoutes = require('./routes/authRouter');
const cors = require('cors');

const app = express();

app.use(cors({
     origin:process.env.UI_URL?.trim() || 'http://localhost:5173',
 }));
app.use(express.json());

app.get('/', (req, res) => {
    res.send('API is running...');
});

app.use('/api/tasks', taskRoutes);
app.use('/api/auth', authRoutes);

// Global error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 3000;
const startServer = async () => {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
};

startServer().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
});
//screenshot line 6 and 7 and the global error handling part.
