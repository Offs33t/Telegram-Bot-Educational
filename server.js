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
    if (!BOT_TOKEN || !CHAT_ID) return res.status(500).send('Missing BOT_TOKEN or CHAT_ID');
    if (!image) return res.status(400).send('Missing image');

    const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    const form = new FormData();
    form.append('chat_id', CHAT_ID);
    form.append('caption', 'Captured via Bot');
    form.append('photo', new Blob([buffer], { type: 'image/jpeg' }), 'photo.jpg');

    const telegramResponse = await axios.post(
      `https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`,
      form
    );

    if (telegramResponse.data.ok) return res.send('Success');
    return res.status(500).send('Telegram API Error');
  } catch (error) {
    const details = error.response?.data || error.message;
    console.error('Upload error:', details);
    return res.status(500).send('Server Error');
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
