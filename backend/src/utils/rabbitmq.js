const amqp = require('amqplib');
const EventEmitter = require('events');

class RabbitMQService extends EventEmitter {
  constructor() {
    super();
    this.connection = null;
    this.channel = null;
    this.exchangeName = 'orders_exchange';
  }

  async connect(retryCount = 5) {
    try {
      const amqpUrl = process.env.RABBITMQ_URL || 'amqp://localhost';
      this.connection = await amqp.connect(amqpUrl);
      this.channel = await this.connection.createChannel();

      await this.channel.assertExchange(this.exchangeName, 'direct', { durable: true });

      // Assert queues for the 3 categories
      const queues = ['q_fastfood', 'q_drinks', 'q_snacks'];
      for (const q of queues) {
        await this.channel.assertQueue(q, { durable: true });
        // Bind the queue to the exchange with the queue name as the routing key
        await this.channel.bindQueue(q, this.exchangeName, q);
      }

      console.log('RabbitMQ Connected Successfully');

      // Setup consumers for internal SSE processing
      this.startConsuming('q_fastfood');
      this.startConsuming('q_drinks');
      this.startConsuming('q_snacks');

    } catch (error) {
      console.error('RabbitMQ Connection Error:', error);
      if (retryCount > 0) {
        console.log(`Retrying in 5 seconds... (${retryCount} attempts left)`);
        setTimeout(() => this.connect(retryCount - 1), 5000);
      }
    }
  }

  startConsuming(queueName) {
    if (!this.channel) return;
    this.channel.consume(queueName, (msg) => {
      if (msg !== null) {
        const orderData = JSON.parse(msg.content.toString());
        // Emit an event that the Admin SSE route can listen to
        this.emit('new_order', { queue: queueName, data: orderData });
        this.channel.ack(msg);
      }
    });
  }

  async publishOrder(adminCategory, orderData) {
    if (!this.channel) {
      console.error('No RabbitMQ channel established');
      return;
    }
    
    // Map the adminCategory enum to the routing key
    let routingKey = '';
    if (adminCategory === 'Fastfood') routingKey = 'q_fastfood';
    if (adminCategory === 'Drinks') routingKey = 'q_drinks';
    if (adminCategory === 'Snacks') routingKey = 'q_snacks';

    if (!routingKey) return;

    this.channel.publish(
      this.exchangeName,
      routingKey,
      Buffer.from(JSON.stringify(orderData)),
      { persistent: true }
    );
  }
}

const rabbitMQService = new RabbitMQService();
module.exports = rabbitMQService;
