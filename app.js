var express = require('express');
var bodyParser = require('body-parser');
var fetch = require('node-fetch');

var admin = require("firebase-admin");

var serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)
  : null;

admin.initializeApp({
  credential: serviceAccount
    ? admin.credential.cert(serviceAccount)
    : admin.credential.applicationDefault(),
  databaseURL: process.env.FIREBASE_DATABASE_URL || "https://spaceapps-717b2.firebaseio.com"
});

const db = admin.database();

//db.ref("debug").push("test")

var app = express();
app.use(bodyParser.urlencoded({
    extended: true
}));
app.use(bodyParser.json());

app.use(express.static(__dirname + '/felix/dist'));

app.get('/', function (req, res) {
  res.send('Hello World!');
});

// app.get('/cron', async (req, res) => {
//     //const launches = await (await fetch('https://launchlibrary.net/1.4/launch/next/20')).json().data
//     //console.log(launches[0]);
//     const launches = (await (await fetch('https://launchlibrary.net/1.4/launch/next/50')).json()).launches;
//     let launch = launches[getRandomInt(0, launches.length)];
//     let description = (launch.missions[0] || {description: ""}).description;
//     let text = `<b>Do not miss upcoming launch</b>\n
//     <a href="https://space-apps.herokuapp.com/#/launch/${launch.id}">${launch.name}</a>\n
//     <i>${description}</i>
//     ${launch.hashtag || ""}
//     <a href="${launch.rocket.imageURL}">photo</a>`
//     return bot.sendMessage("@felix_space", text, {parse_mode: "HTML", disable_web_page_preview: false});   

// })

app.get('/cronLaunching', async (req, res) => {
    //const launches = await (await fetch('https://launchlibrary.net/1.4/launch/next/20')).json().data
    //console.log(launches[0]);
    const launches = (await (await fetch('https://launchlibrary.net/1.4/launch/next/1')).json()).launches;
    let launch = launches[0];
    if (Math.abs(new Date(launch.windowstart) - new Date()) < 300000) {
        let description = (launch.missions[0] || {description: ""}).description;
        let text = `<b>Rocket launch right now!</b>\n
        <a href="https://space-apps.herokuapp.com/#/launch/${launch.id}">${launch.name}</a>\n
        <i>${description}</i>
        ${launch.hashtag || ""}
        <a href="${launch.rocket.imageURL}">photo</a>`
        return bot.sendMessage("@felix_space", text, {parse_mode: "HTML", disable_web_page_preview: false});  
    } 
    return;
})

app.get('/cronTodayLaunches', async (req, res) => {
    //const launches = await (await fetch('https://launchlibrary.net/1.4/launch/next/20')).json().data
    //console.log(launches[0]);
    let date = new Date();
    let stringDate = `${date.getFullYear()}-${('0' + date.getMonth() + 1).slice(-2)}-${('0' + date.getDate()).slice(-2)}`
    const launches = (await (await fetch(`https://launchlibrary.net/1.4/launch/${stringDate}/${stringDate}`)).json()).launches;
    if (launches.length > 0) {
        let text = "<b>Today launches:</b>\n";
        for(let i = 0; i < launches.length; i++) {
            let launch = launches[0];
            let description = (launch.missions[0] || {description: ""}).description;
            text += `<a href="https://space-apps.herokuapp.com/#/launch/${launch.id}">${launch.name}</a>`
        }
        // let launch = launches[0];
        // let description = (launch.missions[0] || {description: ""}).description;
        // let text = `<b>Do not miss upcoming launch</b>\n
        // <a href="https://space-apps.herokuapp.com/#/launch/${launch.id}">${launch.name}</a>\n
        // <i>${description}</i>
        // ${launch.hashtag || ""}
        // <a href="${launch.rocket.imageURL}">photo</a>`
        return bot.sendMessage("@felix_space", text, {parse_mode: "HTML", disable_web_page_preview: false});  
    }
    return; 
})

app.get('/cronRandomLaunch', async (req, res) => {
    //const launches = await (await fetch('https://launchlibrary.net/1.4/launch/next/20')).json().data
    //console.log(launches[0]);
    const launches = (await (await fetch('https://launchlibrary.net/1.4/launch/next/50')).json()).launches;
    let launch = launches[getRandomInt(0, launches.length)];
    let description = (launch.missions[0] || {description: ""}).description;
    let text = `<b>Do not miss upcoming launch</b>\n
    <a href="https://space-apps.herokuapp.com/#/launch/${launch.id}">${launch.name}</a>\n
    <i>${description}</i>
    ${launch.hashtag || ""}
    <a href="${launch.rocket.imageURL}">photo</a>`
    return bot.sendMessage("@felix_space", text, {parse_mode: "HTML", disable_web_page_preview: false});   
})

//<code>inline fixed-width code</code>
//<pre>pre-formatted fixed-width code block</pre>

// async function func() {
//     const launches = (await (await fetch('https://launchlibrary.net/1.4/launch/next/50')).json()).launches;
//     let launch = launches[getRandomInt(0, launches.length)];
//     let description = (launch.missions[0] || {description: ""}).description;
//     let text = `<b>Do not miss upcoming launch</b>\n
//     <a href="https://space-apps.herokuapp.com/#/launch/${launch.id}">${launch.name}</a>\n
//     <i>${description}</i>
//     ${launch.hashtag || ""}
//     <a href="${launch.rocket.imageURL}">photo</a>`
//     return bot.sendMessage("@felix_space", text, {parse_mode: "HTML", disable_web_page_preview: false});   
// }
// func();

app.listen(process.env.PORT || 3000, function () {
  console.log('Example app listening on port 3000!');
});

var TelegramBot = require('node-telegram-bot-api');

// Устанавливаем токен, который выдавал нам бот.
var token = process.env.TELEGRAM_BOT_TOKEN;
// Включить опрос сервера
var bot = new TelegramBot(token, {polling: true});

// Написать мне ... (/echo Hello World! - пришлет сообщение с этим приветствием.)
bot.onText(/\/echo (.+)/, function (msg, match) {
    console.log(msg);
    var fromId = msg.from.id;
    var resp = match[1];
    bot.sendMessage(fromId, resp);
});

//bot.sendMessage("@felix_space", "Кусь!");

//Простая команда без параметров.
bot.on('message', function (msg) {
    console.log(msg);
    var chatId = msg.chat.id;
    // Фотография может быть: путь к файлу, поток(stream) или параметр file_id
    // var photo = 'cats.png';
    // bot.sendPhoto(chatId, photo, {caption: 'Милые котята'});
    bot.sendMessage(chatId, chatId);
});

bot.on('channel_post', function (msg) {
    console.log(msg);
    var chatId = msg.chat.id;
    // Фотография может быть: путь к файлу, поток(stream) или параметр file_id
    // var photo = 'cats.png';
    // bot.sendPhoto(chatId, photo, {caption: 'Милые котята'});
    bot.sendMessage(chatId, chatId);
});

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}