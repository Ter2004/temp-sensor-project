const amqp = require('amqplib/callback_api');

const CONN_URL = 'amqp://client:1234@localhost:5672/demo01';
const EXCHANGE_NAME = 'notifications';

amqp.connect(CONN_URL, (error0, connection) => {
    if (error0) throw error0;

    connection.createChannel((error1, channel) => {
        if (error1) throw error1;

        channel.assertExchange(EXCHANGE_NAME, 'fanout', { durable: false });

        // สร้าง Queue ชั่วคราว (Exclusive) เพื่อรับข้อความจาก Fanout
        channel.assertQueue('', { exclusive: true }, (error2, q) => {
            if (error2) throw error2;

            console.log(" [*] DisplayService waiting for messages.");

            // ผูก Queue เข้ากับ Exchange
            channel.bindQueue(q.queue, EXCHANGE_NAME, '');

            channel.consume(q.queue, (msg) => {
                if(msg.content) {
                    // แสดงผล JSON ที่ได้รับ
                    console.log(` [Display] Received: ${msg.content.toString()}`);
                }
            }, { noAck: true });
        });
    });
});