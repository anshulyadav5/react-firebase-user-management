/**
 * Webhook Handlers
 * Handles external webhooks and integrations
 */

const { onRequest } = require('firebase-functions/v2/https');
const { getFirestore } = require('firebase-admin/firestore');
const { logger } = require('firebase-functions');
const crypto = require('crypto');
const { logRequest, logResponse } = require('../utils/logger');

const db = getFirestore();

/**
 * Verify webhook signature
 */
const verifyWebhookSignature = (payload, signature, secret) => {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expectedSignature, 'hex')
  );
};

/**
 * Generic webhook handler
 */
exports.webhooks = onRequest({ cors: true }, async (req, res) => {
  try {
    const path = req.path.replace('/webhooks', '').split('/').filter(p => p);
    const method = req.method.toLowerCase();
    
    logRequest(`WEBHOOK ${method.toUpperCase()} /${path.join('/')}`, {
      headers: req.headers,
      body: req.body
    });

    let result;

    // Route to specific webhook handlers
    switch (path[0]) {
      case 'stripe':
        result = await handleStripeWebhook(req);
        break;
      case 'sendgrid':
        result = await handleSendGridWebhook(req);
        break;
      case 'github':
        result = await handleGitHubWebhook(req);
        break;
      case 'slack':
        result = await handleSlackWebhook(req);
        break;
      case 'twilio':
        result = await handleTwilioWebhook(req);
        break;
      case 'custom':
        result = await handleCustomWebhook(req, path[1]);
        break;
      default:
        throw new Error('Webhook endpoint not found');
    }

    logResponse(`WEBHOOK ${method.toUpperCase()} /${path.join('/')}`, result);
    
    res.status(200).json({
      success: true,
      message: 'Webhook processed successfully',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('Webhook error:', error);
    res.status(400).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Stripe webhook handler
 */
const handleStripeWebhook = async (req) => {
  const signature = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
  
  if (!verifyWebhookSignature(JSON.stringify(req.body), signature, endpointSecret)) {
    throw new Error('Invalid Stripe webhook signature');
  }

  const event = req.body;
  
  switch (event.type) {
    case 'payment_intent.succeeded':
      await handlePaymentSuccess(event.data.object);
      break;
    case 'payment_intent.payment_failed':
      await handlePaymentFailure(event.data.object);
      break;
    case 'customer.subscription.created':
      await handleSubscriptionCreated(event.data.object);
      break;
    case 'customer.subscription.updated':
      await handleSubscriptionUpdated(event.data.object);
      break;
    case 'customer.subscription.deleted':
      await handleSubscriptionCanceled(event.data.object);
      break;
    case 'invoice.payment_succeeded':
      await handleInvoicePaymentSucceeded(event.data.object);
      break;
    case 'invoice.payment_failed':
      await handleInvoicePaymentFailed(event.data.object);
      break;
    default:
      logger.info(`Unhandled Stripe event type: ${event.type}`);
  }

  // Log webhook event
  await db.collection('webhookEvents').add({
    provider: 'stripe',
    eventType: event.type,
    eventId: event.id,
    data: event.data.object,
    processedAt: new Date(),
    status: 'processed'
  });

  return { processed: true, eventType: event.type };
};

/**
 * SendGrid webhook handler
 */
const handleSendGridWebhook = async (req) => {
  const events = req.body;
  
  for (const event of events) {
    switch (event.event) {
      case 'delivered':
        await handleEmailDelivered(event);
        break;
      case 'opened':
        await handleEmailOpened(event);
        break;
      case 'clicked':
        await handleEmailClicked(event);
        break;
      case 'bounce':
        await handleEmailBounced(event);
        break;
      case 'dropped':
        await handleEmailDropped(event);
        break;
      case 'spam_report':
        await handleEmailSpamReport(event);
        break;
      case 'unsubscribe':
        await handleEmailUnsubscribe(event);
        break;
      default:
        logger.info(`Unhandled SendGrid event: ${event.event}`);
    }

    // Update email status in database
    if (event.sg_message_id) {
      await db.collection('emailLogs').doc(event.sg_message_id).update({
        status: event.event,
        timestamp: new Date(event.timestamp * 1000),
        reason: event.reason || null,
        updatedAt: new Date()
      });
    }
  }

  return { processed: events.length };
};

/**
 * GitHub webhook handler
 */
const handleGitHubWebhook = async (req) => {
  const signature = req.headers['x-hub-signature-256'];
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  
  if (!verifyWebhookSignature(JSON.stringify(req.body), signature.replace('sha256=', ''), secret)) {
    throw new Error('Invalid GitHub webhook signature');
  }

  const event = req.headers['x-github-event'];
  const payload = req.body;

  switch (event) {
    case 'push':
      await handleGitHubPush(payload);
      break;
    case 'pull_request':
      await handleGitHubPullRequest(payload);
      break;
    case 'issues':
      await handleGitHubIssue(payload);
      break;
    case 'release':
      await handleGitHubRelease(payload);
      break;
    default:
      logger.info(`Unhandled GitHub event: ${event}`);
  }

  // Log GitHub event
  await db.collection('githubEvents').add({
    eventType: event,
    repository: payload.repository?.full_name,
    sender: payload.sender?.login,
    action: payload.action,
    data: payload,
    processedAt: new Date()
  });

  return { processed: true, eventType: event };
};

/**
 * Slack webhook handler
 */
const handleSlackWebhook = async (req) => {
  const payload = req.body;

  // Handle Slack slash commands
  if (payload.command) {
    return await handleSlackCommand(payload);
  }

  // Handle Slack interactive components
  if (payload.payload) {
    const data = JSON.parse(payload.payload);
    return await handleSlackInteraction(data);
  }

  // Handle Slack events API
  if (payload.event) {
    return await handleSlackEvent(payload);
  }

  throw new Error('Unknown Slack webhook format');
};

/**
 * Twilio webhook handler
 */
const handleTwilioWebhook = async (req) => {
  const event = req.body;

  switch (event.MessageStatus || event.CallStatus) {
    case 'delivered':
      await handleSMSDelivered(event);
      break;
    case 'failed':
      await handleSMSFailed(event);
      break;
    case 'completed':
      await handleCallCompleted(event);
      break;
    case 'busy':
    case 'no-answer':
      await handleCallFailed(event);
      break;
    default:
      logger.info(`Unhandled Twilio event: ${event.MessageStatus || event.CallStatus}`);
  }

  // Log Twilio event
  await db.collection('twilioEvents').add({
    messageId: event.MessageSid || event.CallSid,
    status: event.MessageStatus || event.CallStatus,
    to: event.To,
    from: event.From,
    data: event,
    processedAt: new Date()
  });

  return { processed: true };
};

/**
 * Custom webhook handler
 */
const handleCustomWebhook = async (req, webhookId) => {
  // Get webhook configuration
  const webhookDoc = await db.collection('webhookConfigs').doc(webhookId).get();
  
  if (!webhookDoc.exists) {
    throw new Error('Webhook configuration not found');
  }

  const config = webhookDoc.data();
  
  // Verify signature if configured
  if (config.secret) {
    const signature = req.headers[config.signatureHeader || 'x-signature'];
    if (!verifyWebhookSignature(JSON.stringify(req.body), signature, config.secret)) {
      throw new Error('Invalid webhook signature');
    }
  }

  // Process webhook based on configuration
  const result = await processCustomWebhook(req.body, config);

  // Log custom webhook event
  await db.collection('customWebhookEvents').add({
    webhookId,
    data: req.body,
    config: config.name,
    result,
    processedAt: new Date()
  });

  return result;
};

// Stripe event handlers
const handlePaymentSuccess = async (paymentIntent) => {
  const userId = paymentIntent.metadata?.userId;
  if (userId) {
    await db.collection('users').doc(userId).update({
      lastPaymentAt: new Date(),
      paymentStatus: 'active'
    });
  }
};

const handlePaymentFailure = async (paymentIntent) => {
  const userId = paymentIntent.metadata?.userId;
  if (userId) {
    await db.collection('users').doc(userId).update({
      paymentStatus: 'failed',
      lastPaymentFailure: new Date()
    });
  }
};

const handleSubscriptionCreated = async (subscription) => {
  const userId = subscription.metadata?.userId;
  if (userId) {
    await db.collection('subscriptions').doc(subscription.id).set({
      userId,
      stripeSubscriptionId: subscription.id,
      status: subscription.status,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
};

const handleSubscriptionUpdated = async (subscription) => {
  await db.collection('subscriptions').doc(subscription.id).update({
    status: subscription.status,
    currentPeriodStart: new Date(subscription.current_period_start * 1000),
    currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    updatedAt: new Date()
  });
};

const handleSubscriptionCanceled = async (subscription) => {
  await db.collection('subscriptions').doc(subscription.id).update({
    status: 'canceled',
    canceledAt: new Date(),
    updatedAt: new Date()
  });
};

const handleInvoicePaymentSucceeded = async (invoice) => {
  // Update subscription payment status
  if (invoice.subscription) {
    await db.collection('subscriptions').doc(invoice.subscription).update({
      lastPaymentAt: new Date(),
      paymentStatus: 'paid'
    });
  }
};

const handleInvoicePaymentFailed = async (invoice) => {
  // Update subscription payment status
  if (invoice.subscription) {
    await db.collection('subscriptions').doc(invoice.subscription).update({
      paymentStatus: 'failed',
      lastPaymentFailure: new Date()
    });
  }
};

// SendGrid event handlers
const handleEmailDelivered = async (event) => {
  // Track email delivery analytics
  await db.collection('emailAnalytics').add({
    event: 'delivered',
    email: event.email,
    timestamp: new Date(event.timestamp * 1000),
    messageId: event.sg_message_id
  });
};

const handleEmailOpened = async (event) => {
  // Track email open analytics
  await db.collection('emailAnalytics').add({
    event: 'opened',
    email: event.email,
    timestamp: new Date(event.timestamp * 1000),
    messageId: event.sg_message_id,
    userAgent: event.useragent,
    ip: event.ip
  });
};

const handleEmailClicked = async (event) => {
  // Track email click analytics
  await db.collection('emailAnalytics').add({
    event: 'clicked',
    email: event.email,
    timestamp: new Date(event.timestamp * 1000),
    messageId: event.sg_message_id,
    url: event.url
  });
};

const handleEmailBounced = async (event) => {
  // Mark email as bounced and potentially disable future emails
  await db.collection('emailBounces').add({
    email: event.email,
    reason: event.reason,
    type: event.type,
    timestamp: new Date(event.timestamp * 1000)
  });
};

const handleEmailDropped = async (event) => {
  // Log dropped emails
  await db.collection('emailDropped').add({
    email: event.email,
    reason: event.reason,
    timestamp: new Date(event.timestamp * 1000)
  });
};

const handleEmailSpamReport = async (event) => {
  // Handle spam reports
  await db.collection('emailSpamReports').add({
    email: event.email,
    timestamp: new Date(event.timestamp * 1000)
  });
};

const handleEmailUnsubscribe = async (event) => {
  // Handle unsubscribes
  await db.collection('emailUnsubscribes').add({
    email: event.email,
    timestamp: new Date(event.timestamp * 1000)
  });
};

// GitHub event handlers
const handleGitHubPush = async (payload) => {
  // Handle code push events
  logger.info(`Push to ${payload.repository.full_name} by ${payload.pusher.name}`);
};

const handleGitHubPullRequest = async (payload) => {
  // Handle pull request events
  logger.info(`PR ${payload.action} in ${payload.repository.full_name}`);
};

const handleGitHubIssue = async (payload) => {
  // Handle issue events
  logger.info(`Issue ${payload.action} in ${payload.repository.full_name}`);
};

const handleGitHubRelease = async (payload) => {
  // Handle release events
  logger.info(`Release ${payload.action} in ${payload.repository.full_name}`);
};

// Slack event handlers
const handleSlackCommand = async (payload) => {
  // Handle Slack slash commands
  return {
    response_type: 'ephemeral',
    text: `Command ${payload.command} received`
  };
};

const handleSlackInteraction = async (data) => {
  // Handle Slack interactive components
  return { success: true };
};

const handleSlackEvent = async (payload) => {
  // Handle Slack Events API
  if (payload.challenge) {
    return { challenge: payload.challenge };
  }
  return { success: true };
};

// Twilio event handlers
const handleSMSDelivered = async (event) => {
  // Update SMS status
  await db.collection('smsLogs').doc(event.MessageSid).update({
    status: 'delivered',
    deliveredAt: new Date()
  });
};

const handleSMSFailed = async (event) => {
  // Update SMS status
  await db.collection('smsLogs').doc(event.MessageSid).update({
    status: 'failed',
    errorCode: event.ErrorCode,
    errorMessage: event.ErrorMessage,
    failedAt: new Date()
  });
};

const handleCallCompleted = async (event) => {
  // Update call status
  await db.collection('callLogs').doc(event.CallSid).update({
    status: 'completed',
    duration: event.CallDuration,
    completedAt: new Date()
  });
};

const handleCallFailed = async (event) => {
  // Update call status
  await db.collection('callLogs').doc(event.CallSid).update({
    status: event.CallStatus,
    failedAt: new Date()
  });
};

// Custom webhook processor
const processCustomWebhook = async (data, config) => {
  // Process based on configuration
  switch (config.type) {
    case 'user_event':
      return await processUserEvent(data, config);
    case 'payment_event':
      return await processPaymentEvent(data, config);
    case 'notification_event':
      return await processNotificationEvent(data, config);
    default:
      return { processed: true, type: 'unknown' };
  }
};

const processUserEvent = async (data, config) => {
  // Process user-related events
  return { processed: true, type: 'user_event' };
};

const processPaymentEvent = async (data, config) => {
  // Process payment-related events
  return { processed: true, type: 'payment_event' };
};

const processNotificationEvent = async (data, config) => {
  // Process notification-related events
  return { processed: true, type: 'notification_event' };
};

module.exports = exports;