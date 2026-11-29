const express = require('express');
const cors = require('cors');
const tasksRouter = require('./routes/tasks');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const PORT = 4000;

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/tasks', tasksRouter);


app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
