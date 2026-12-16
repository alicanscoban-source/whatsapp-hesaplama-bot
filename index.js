
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('WhatsApp hesaplama botu çalışıyor.');
});

app.listen(PORT, () => {
    console.log(`Sunucu ${PORT} portunda çalışıyor.`);
});

console.log('WhatsApp istemcisi hazırlanıyor...');

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        executablePath: '/opt/render/project/src/.cache/puppeteer/chrome/linux-146.0.7680.31/chrome-linux64/chrome',
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage'
        ]
    },
    qrMaxRetries: 5,
    authTimeoutMs: 60000,
    takeoverOnConflict: true
});

client.on('loading_screen', (percent, message) => {
    console.log('WhatsApp yükleniyor:', percent, message);
});

client.on('qr', qr => {
    console.log('QR KODU OLUŞTU:');
    qrcode.generate(qr, { small: true });
});

client.on('authenticated', () => {
    console.log('WhatsApp kimlik doğrulaması başarılı.');
});

client.on('ready', () => {
    console.log('WhatsApp botu başarıyla bağlandı!');
});

client.on('auth_failure', msg => {
    console.log('WhatsApp giriş hatası:', msg);
});

client.on('disconnected', reason => {
    console.log('WhatsApp bağlantısı kesildi:', reason);
});

client.on('message', async message => {
    if (message.fromMe) return;

    const text = message.body
        .replace(/[₺TL\s.]/gi, '')
        .replace(',', '.');

    const amount = Number(text);

    if (!Number.isFinite(amount) || amount <= 0) return;

    const commission = amount * 0.04;
    const net = amount - commission;

    const format = number =>
        number.toLocaleString('tr-TR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    await message.reply(
        `Hesaplama sonucu:\n\n` +
        `Girilen tutar: ${format(amount)} TL\n` +
        `%4 komisyon: ${format(commission)} TL\n` +
        `Kalan tutar: ${format(net)} TL`
    );
});

console.log('WhatsApp bağlantısı başlatılıyor...');

client.initialize().catch(err => {
    console.error('WHATSAPP BAŞLATMA HATASI:', err);
});
