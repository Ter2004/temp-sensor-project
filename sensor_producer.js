const amqp = require('amqplib/callback_api');

// Connection URL: user=client, pass=1234, vhost=demo01
const CONN_URL = 'amqp://client:1234@localhost:5672/demo01';
const EXCHANGE_NAME = 'notifications';

amqp.connect(CONN_URL, (error0, connection) => {
    if (error0) {
        throw error0;
    }

    connection.createChannel((error1, channel) => {
        if (error1) {
            throw error1;
        }

        // 1. สร้าง Exchange แบบ Fanout เพื่อกระจายข้อมูล
        channel.assertExchange(EXCHANGE_NAME, 'fanout', {
            durable: false
        });

        console.log(" [*] Sensor Producer started. Press CTRL+C to exit.");

        // 2. ส่งข้อมูลทุกๆ 3 วินาที
        setInterval(() => {
            const data = {
                sensor_id: "501",
                temperature: (Math.random() * 10 + 30).toFixed(2), // สุ่ม 30.00 - 40.00
                timestamp: new Date().toISOString()
            };

            const msg = JSON.stringify(data);

            // 3. Publish ไปยัง Exchange โดยตรง (ไม่ต้องระบุ Queue)
            channel.publish(EXCHANGE_NAME, '', Buffer.from(msg));
            console.log(` [x] Sent: ${msg}`);

        }, 3000);
    });
});