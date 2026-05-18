const { Queue } = require('bullmq');

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  // password: process.env.REDIS_PASSWORD || '',
};

// Define queues
const notificationQueue = new Queue('notifications', { connection });
const pdfGenerationQueue = new Queue('pdf-generation', { connection });
const efrisReceiptQueue = new Queue('efris-receipts', { connection });

/**
 * Enqueue an EFRIS receipt processing job
 */
const enqueueEfrisReceipt = async (paymentData) => {
  return efrisReceiptQueue.add('process-efris', paymentData, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
  });
};

/**
 * Enqueue a notification job
 */
const enqueueNotification = async (notificationData) => {
  return notificationQueue.add('send-notification', notificationData, {
    attempts: 5,
    backoff: {
      type: 'exponential',
      delay: 2000,
    }
  });
};

/**
 * Enqueue a PDF generation job
 */
const enqueuePdfGeneration = async (pdfData) => {
  return pdfGenerationQueue.add('generate-pdf', pdfData, {
    attempts: 2,
    backoff: {
      type: 'fixed',
      delay: 1000,
    }
  });
};

module.exports = {
  connection,
  notificationQueue,
  pdfGenerationQueue,
  efrisReceiptQueue,
  enqueueEfrisReceipt,
  enqueueNotification,
  enqueuePdfGeneration,
};
