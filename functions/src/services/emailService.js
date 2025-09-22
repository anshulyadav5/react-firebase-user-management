/**
 * Email Service
 * Handles email sending and template management
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getFirestore } = require('firebase-admin/firestore');
const { logger } = require('firebase-functions');
const { requireAuth, logRequest } = require('../middleware/authMiddleware');
const { validateAndSanitize, EMAIL_SCHEMAS } = require('../utils/validators');

const db = getFirestore();

/**
 * Email templates
 */
const EMAIL_TEMPLATES = {
  welcome: {
    subject: 'Welcome to {{appName}}!',
    body: `
      <h1>Welcome {{displayName}}!</h1>
      <p>Thank you for joining {{appName}}. We're excited to have you on board!</p>
      <p>Your account has been successfully created with the email: {{email}}</p>
      <p>Get started by exploring our features and customizing your profile.</p>
      <p>Best regards,<br>The {{appName}} Team</p>
    `
  },
  
  passwordReset: {
    subject: 'Password Reset Request',
    body: `
      <h1>Password Reset Request</h1>
      <p>Hi {{displayName}},</p>
      <p>We received a request to reset your password for your {{appName}} account.</p>
      <p>If you requested this, please click the link below to reset your password:</p>
      <p><a href="{{resetLink}}" style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a></p>
      <p>This link will expire in 1 hour for security reasons.</p>
      <p>If you didn't request this password reset, please ignore this email.</p>
      <p>Best regards,<br>The {{appName}} Team</p>
    `
  },
  
  emailVerification: {
    subject: 'Verify Your Email Address',
    body: `
      <h1>Verify Your Email</h1>
      <p>Hi {{displayName}},</p>
      <p>Please verify your email address to complete your {{appName}} account setup.</p>
      <p><a href="{{verificationLink}}" style="background: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Verify Email</a></p>
      <p>This link will expire in 24 hours.</p>
      <p>If you didn't create this account, please ignore this email.</p>
      <p>Best regards,<br>The {{appName}} Team</p>
    `
  },
  
  notification: {
    subject: '{{subject}}',
    body: `
      <h1>{{title}}</h1>
      <p>Hi {{displayName}},</p>
      <div>{{content}}</div>
      <p>Best regards,<br>The {{appName}} Team</p>
    `
  }
};

/**
 * Replace template variables
 */
const processTemplate = (template, variables) => {
  let processed = template;
  
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    processed = processed.replace(regex, value || '');
  }
  
  return processed;
};

/**
 * Send email function
 */
exports.sendEmail = onCall(async (request) => {
  try {
    logRequest('sendEmail', request);
    const auth = requireAuth(request);
    
    const validatedData = validateAndSanitize(request.data, EMAIL_SCHEMAS.send);
    const { to, subject, body, template, variables = {} } = validatedData;
    
    // Check if user has permission to send emails
    const userDoc = await db.collection('users').doc(auth.uid).get();
    if (!userDoc.exists) {
      throw new HttpsError('not-found', 'User profile not found');
    }
    
    const userData = userDoc.data();
    if (userData.role !== 'admin' && userData.role !== 'moderator') {
      throw new HttpsError('permission-denied', 'Insufficient permissions to send emails');
    }
    
    let emailSubject = subject;
    let emailBody = body;
    
    // Use template if specified
    if (template && EMAIL_TEMPLATES[template]) {
      const templateData = EMAIL_TEMPLATES[template];
      emailSubject = processTemplate(templateData.subject, variables);
      emailBody = processTemplate(templateData.body, variables);
    }
    
    // In a real implementation, you would integrate with an email service like SendGrid, Mailgun, etc.
    // For now, we'll log the email and store it in Firestore
    
    const emailRecord = {
      to,
      subject: emailSubject,
      body: emailBody,
      template: template || null,
      variables: variables || {},
      sentBy: auth.uid,
      sentAt: new Date(),
      status: 'sent' // In real implementation: 'pending', 'sent', 'failed'
    };
    
    await db.collection('emails').add(emailRecord);
    
    logger.info(`Email sent to ${to} by ${auth.uid}`);
    
    return {
      success: true,
      message: 'Email sent successfully',
      emailId: emailRecord.id
    };
    
  } catch (error) {
    logger.error('Error sending email:', error);
    throw new HttpsError('internal', 'Failed to send email');
  }
});

/**
 * Send bulk emails (admin only)
 */
exports.sendBulkEmail = onCall(async (request) => {
  try {
    logRequest('sendBulkEmail', request);
    const auth = requireAuth(request);
    
    const { recipients, subject, body, template, variables = {} } = request.data;
    
    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      throw new HttpsError('invalid-argument', 'Recipients array is required');
    }
    
    if (recipients.length > 100) {
      throw new HttpsError('invalid-argument', 'Maximum 100 recipients allowed per batch');
    }
    
    // Check admin permission
    const userDoc = await db.collection('users').doc(auth.uid).get();
    if (!userDoc.exists || userDoc.data().role !== 'admin') {
      throw new HttpsError('permission-denied', 'Admin access required');
    }
    
    const emailPromises = recipients.map(async (recipient) => {
      try {
        const emailData = {
          to: recipient.email,
          subject,
          body,
          template,
          variables: { ...variables, ...recipient.variables }
        };
        
        // Validate each email
        validateAndSanitize(emailData, EMAIL_SCHEMAS.send);
        
        let emailSubject = subject;
        let emailBody = body;
        
        if (template && EMAIL_TEMPLATES[template]) {
          const templateData = EMAIL_TEMPLATES[template];
          emailSubject = processTemplate(templateData.subject, emailData.variables);
          emailBody = processTemplate(templateData.body, emailData.variables);
        }
        
        const emailRecord = {
          to: recipient.email,
          subject: emailSubject,
          body: emailBody,
          template: template || null,
          variables: emailData.variables,
          sentBy: auth.uid,
          sentAt: new Date(),
          status: 'sent',
          batchId: `batch_${Date.now()}_${auth.uid}`
        };
        
        await db.collection('emails').add(emailRecord);
        return { email: recipient.email, status: 'sent' };
        
      } catch (error) {
        logger.error(`Error sending email to ${recipient.email}:`, error);
        return { email: recipient.email, status: 'failed', error: error.message };
      }
    });
    
    const results = await Promise.all(emailPromises);
    const successful = results.filter(r => r.status === 'sent').length;
    const failed = results.filter(r => r.status === 'failed').length;
    
    logger.info(`Bulk email completed: ${successful} sent, ${failed} failed`);
    
    return {
      success: true,
      message: `Bulk email completed: ${successful} sent, ${failed} failed`,
      results
    };
    
  } catch (error) {
    logger.error('Error sending bulk email:', error);
    throw new HttpsError('internal', 'Failed to send bulk email');
  }
});

/**
 * Get email templates
 */
exports.getEmailTemplates = onCall(async (request) => {
  try {
    logRequest('getEmailTemplates', request);
    requireAuth(request);
    
    return {
      success: true,
      templates: Object.keys(EMAIL_TEMPLATES).map(key => ({
        id: key,
        name: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1'),
        subject: EMAIL_TEMPLATES[key].subject,
        preview: EMAIL_TEMPLATES[key].body.substring(0, 200) + '...'
      }))
    };
    
  } catch (error) {
    logger.error('Error getting email templates:', error);
    throw new HttpsError('internal', 'Failed to get email templates');
  }
});

/**
 * Get email history (admin only)
 */
exports.getEmailHistory = onCall(async (request) => {
  try {
    logRequest('getEmailHistory', request);
    const auth = requireAuth(request);
    
    const { page = 1, limit = 20, status, recipient } = request.data;
    
    // Check admin permission
    const userDoc = await db.collection('users').doc(auth.uid).get();
    if (!userDoc.exists || userDoc.data().role !== 'admin') {
      throw new HttpsError('permission-denied', 'Admin access required');
    }
    
    let query = db.collection('emails').orderBy('sentAt', 'desc');
    
    if (status) {
      query = query.where('status', '==', status);
    }
    
    if (recipient) {
      query = query.where('to', '==', recipient);
    }
    
    query = query.limit(limit);
    
    if (page > 1) {
      const offset = (page - 1) * limit;
      const offsetSnapshot = await db.collection('emails')
        .orderBy('sentAt', 'desc')
        .limit(offset)
        .get();
      
      if (!offsetSnapshot.empty) {
        const lastDoc = offsetSnapshot.docs[offsetSnapshot.docs.length - 1];
        query = query.startAfter(lastDoc);
      }
    }
    
    const snapshot = await query.get();
    const emails = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      sentAt: doc.data().sentAt.toDate()
    }));
    
    return {
      success: true,
      emails,
      pagination: {
        page,
        limit,
        hasMore: emails.length === limit
      }
    };
    
  } catch (error) {
    logger.error('Error getting email history:', error);
    throw new HttpsError('internal', 'Failed to get email history');
  }
});

module.exports = {
  EMAIL_TEMPLATES,
  processTemplate
};