const express = require('express');
const axios = require('axios');
const app = express();

const BOT_TOKEN = process.env.BOT_TOKEN;
const CHAT_ID = process.env.CHAT_ID;

app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

app.post('/upload', async (req, res) => {
  try {
    const { image } = req.body;

    if (!BOT_TOKEN || !CHAT_ID) {
      return res.status(500).send('Missing BOT_TOKEN or CHAT_ID');
    }
    if (!image) {
      return res.status(400).send('Missing image');
    }

    const telegramResponse = await axios.post(
      `https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`,
      {
        chat_id: CHAT_ID,
        photo: image,
        caption: 'Captured via Bot'
      }
    );

    if (telegramResponse.data.ok) {
      res.send('Success');
    } else {
      res.status(500).send('Telegram API Error');
    }
  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).send('Server Error');
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
