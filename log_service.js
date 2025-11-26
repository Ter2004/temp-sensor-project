const amqp = require('amqplib/callback_api');
const fs = require('fs');

const CONN_URL = 'amqp://client:1234@localhost:5672/demo01';
const EXCHANGE_NAME = 'notifications';

amqp.connect(CONN_URL, (error0, connection) => {
    if (error0) throw error0;

    connection.createChannel((error1, channel) => {
        if (error1) throw error1;

        channel.assertExchange(EXCHANGE_NAME, 'fanout', { durable: false });

        channel.assertQueue('', { exclusive: true }, (error2, q) => {
            if (error2) throw error2;

            console.log(" [*] LogService waiting for messages.");
            
            // ผูก Queue เข้ากับ Exchange
            channel.bindQueue(q.queue, EXCHANGE_NAME, '');

            channel.consume(q.queue, (msg) => {
                if(msg.content) {
                    const dataStr = msg.content.toString();
                    console.log(` [Log] Processing: ${dataStr}`);
                    
                    // เขียนลงไฟล์ temperature.log
                    fs.appendFile('temperature.log', dataStr + '\n', (err) => {
                        if (err) console.error("Error writing to file:", err);
                    });
                }
            }, { noAck: true });
        });
    });
});