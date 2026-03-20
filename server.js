import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import songRouter from './src/routes/songRoute.js';
import albumRouter from './src/routes/albumRoute.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cors());

//initializing routes
app.use("/api/song",songRouter);
app.use("/api/album", albumRouter);

app.get('/', (req, res) => {
  res.send('Welcome to the SoulPlay API!');
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});