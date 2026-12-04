require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes: each member adds one line here for their use case
app.use('/api/health', require('./routes/healthRoutes'));
// app.use('/api/auth', require('./routes/authRoutes'));                 // Use case 1
// app.use('/api/shops', require('./routes/shopRoutes'));                // Use case 2
// app.use('/api/deals', require('./routes/dealRoutes'));                // Use case 3
// app.use('/api/reservations', require('./routes/reservationRoutes'));  // Use cases 4 and 5
// app.use('/api/reviews', require('./routes/reviewRoutes'));            // Use case 6

const PORT = process.env.PORT || 3000;

connectDB();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
