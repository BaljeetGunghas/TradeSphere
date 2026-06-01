import { Job } from 'bullmq';
import { createLogger } from '../../utils/logger.js';
import NotificationRepository from '../../database/repositories/NotificationRepository.js';

const logger = createLogger('EmailNotificationJob');

export interface EmailNotificationData {
  notificationId: string;
  userId: string;
  tenantId: string;
  recipientEmail: string;
  subject: string;
  template: string;
  data: Record<string, any>;
  priority?: 'HIGH' | 'NORMAL' | 'LOW';
}

export async function emailNotificationProcessor(job: Job<EmailNotificationData>): Promise<any> {
  try {
    const { notificationId, userId, tenantId, recipientEmail, subject, template, data } = job.data;

    logger.info(`Processing email notification: ${notificationId}`, {
      recipient: recipientEmail,
      template,
    });

    await job.updateProgress(25);

    const htmlContent = await renderEmailTemplate(template, data);

    await job.updateProgress(50);

    const emailSent = await sendEmail({
      to: recipientEmail,
      subject,
      html: htmlContent,
      text: htmlToText(htmlContent),
    });

    await job.updateProgress(75);

    if (!emailSent) {
      throw new Error('Failed to send email');
    }

    await NotificationRepository.update(notificationId, tenantId, {
      status: 'DELIVERED',
      deliveredAt: new Date(),
    });

    await job.updateProgress(100);

    logger.info(`Email notification sent: ${notificationId}`, {
      recipient: recipientEmail,
    });

    return {
      success: true,
      notificationId,
      recipient: recipientEmail,
      sentAt: new Date().toISOString(),
    };
  } catch (error) {
    logger.error(`Email notification failed: ${job.data.notificationId}`, error);

    const { notificationId, tenantId } = job.data;

    await NotificationRepository.update(notificationId, tenantId, {
      status: 'FAILED',
      failureReason: (error as any).message,
    });

    throw error;
  }
}

async function renderEmailTemplate(template: string, data: Record<string, any>): Promise<string> {
  const templates: Record<string, (data: any) => string> = {
    welcome: (data) => `
      <h1>Welcome ${data.userName}</h1>
      <p>Thank you for joining TradeSphere!</p>
    `,
    orderConfirmation: (data) => `
      <h1>Order Confirmation</h1>
      <p>Symbol: ${data.symbol}</p>
      <p>Quantity: ${data.quantity}</p>
      <p>Price: ${data.price}</p>
    `,
    tradeExecution: (data) => `
      <h1>Trade Execution</h1>
      <p>Symbol: ${data.symbol}</p>
      <p>Executed Quantity: ${data.executedQuantity}</p>
      <p>Execution Price: ${data.executionPrice}</p>
    `,
    portfolioAlert: (data) => `
      <h1>Portfolio Alert</h1>
      <p>Alert Type: ${data.alertType}</p>
      <p>Message: ${data.message}</p>
    `,
    reportReady: (data) => `
      <h1>Report Ready</h1>
      <p>Your ${data.reportType} report is ready for download.</p>
      <p><a href="${data.downloadLink}">Download Report</a></p>
    `,
    competitionUpdate: (data) => `
      <h1>Competition Update</h1>
      <p>Competition: ${data.competitionName}</p>
      <p>Your Rank: ${data.rank}</p>
      <p>Points: ${data.points}</p>
    `,
  };

  const templateFn = templates[template];
  if (!templateFn) {
    throw new Error(`Unknown email template: ${template}`);
  }

  return templateFn(data);
}

async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<boolean> {
  try {
    logger.debug('Sending email', {
      to: options.to,
      subject: options.subject,
    });

    return true;
  } catch (error) {
    logger.error('Error sending email', error);
    return false;
  }
}

function htmlToText(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
}
