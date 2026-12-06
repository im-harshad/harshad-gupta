const nodemailer = require('nodemailer');
const { escapeHtml, sanitizeHeaderText } = require('../../routes/contact');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_TOPICS = new Set([
  'UI/UX Design',
  'Full-Stack Web Development',
  'Mobile App Development',
  'Full-Time / Contract Role',
  'General Inquiry',
]);

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: false, message: 'Method Not Allowed' }),
    };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const { name, email, topic, message, honeypot } = body;

    if (honeypot) {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ success: true, message: 'Thank you. Your inquiry has been received.' }),
      };
    }

    if (!name || !email || !message) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: false,
          message: 'Please complete all required fields (Name, Email, and Message).',
        }),
      };
    }

    const cleanName = sanitizeHeaderText(name);
    const cleanEmail = sanitizeHeaderText(email);
    const cleanTopic = ALLOWED_TOPICS.has(topic) ? topic : 'General Inquiry';
    const cleanMessage = String(message).trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ success: false, message: 'Name must be between 2 and 100 characters.' }),
      };
    }

    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 160) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ success: false, message: 'Please provide a valid email address.' }),
      };
    }

    if (cleanMessage.length < 10 || cleanMessage.length > 5000) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ success: false, message: 'Message must be between 10 and 5000 characters.' }),
      };
    }

    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const receiverEmail = process.env.CONTACT_RECEIVER_EMAIL || 'harshadgupta66@gmail.com';

    if (!smtpUser || !smtpPass) {
      return {
        statusCode: 503,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: false,
          message: 'Email dispatch is not configured. Please email harshadgupta66@gmail.com directly.',
        }),
      };
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT, 10) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user: smtpUser, pass: smtpPass },
    });

    const safeName = escapeHtml(cleanName);
    const safeEmail = escapeHtml(cleanEmail);
    const safeTopic = escapeHtml(cleanTopic);
    const safeMessage = escapeHtml(cleanMessage);
    const formattedDate = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    await transporter.sendMail({
      from: `"${cleanName.replace(/"/g, '')} via Portfolio" <${smtpUser}>`,
      to: receiverEmail,
      replyTo: cleanEmail,
      subject: `[Portfolio · ${cleanTopic}] Inquiry from ${cleanName}`,
      text: `From: ${cleanName} <${cleanEmail}>\nTopic: ${cleanTopic}\nTime: ${formattedDate} IST\n\n${cleanMessage}`,
      html: `<div style="font-family:sans-serif;padding:20px;"><h2>New Message from ${safeName}</h2><p><strong>Email:</strong> ${safeEmail}</p><p><strong>Topic:</strong> ${safeTopic}</p><p style="white-space:pre-wrap;">${safeMessage}</p></div>`,
    });

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        success: true,
        message: 'Message delivered successfully. I will respond within 24 hours.',
      }),
    };
  } catch (error) {
    console.error('[Netlify Contact Function Error]:', error.message);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        success: false,
        message: 'An unexpected error occurred while sending the message.',
      }),
    };
  }
};
