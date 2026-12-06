const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_TOPICS = new Set([
  'UI/UX Design',
  'Full-Stack Web Development',
  'Mobile App Development',
  'Full-Time / Contract Role',
  'General Inquiry',
]);

/**
 * Escapes HTML special characters to prevent markup injection in email clients.
 */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Strips CR/LF characters from header-bound fields to prevent SMTP header injection.
 */
function sanitizeHeaderText(value) {
  return String(value).replace(/[\r\n]+/g, ' ').trim();
}

function buildTransporter() {
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = parseInt(process.env.SMTP_PORT, 10) || 587;
  const smtpSecure = process.env.SMTP_SECURE === 'true';
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (!smtpUser || !smtpPass) {
    return null;
  }

  return {
    smtpUser,
    transporter: nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    }),
  };
}

router.post('/', async (req, res) => {
  try {
    const body = req.body || {};
    const { name, email, topic, message, honeypot } = body;

    // Silent success for automated honeypot submissions
    if (honeypot) {
      return res.status(200).json({
        success: true,
        message: 'Thank you. Your inquiry has been received.',
      });
    }

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please complete all required fields (Name, Email, and Message).',
      });
    }

    const cleanName = sanitizeHeaderText(name);
    const cleanEmail = sanitizeHeaderText(email);
    const cleanTopic = ALLOWED_TOPICS.has(topic) ? topic : 'General Inquiry';
    const cleanMessage = String(message).trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Name must be between 2 and 100 characters.',
      });
    }

    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 160) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (cleanMessage.length < 10 || cleanMessage.length > 5000) {
      return res.status(400).json({
        success: false,
        message: 'Message must be between 10 and 5000 characters.',
      });
    }

    const receiverEmail = process.env.CONTACT_RECEIVER_EMAIL || 'harshadgupta66@gmail.com';
    const mailer = buildTransporter();

    if (!mailer) {
      console.error('[Contact System] SMTP credentials are not configured.');
      return res.status(503).json({
        success: false,
        message: 'Email dispatch is not configured on this server. Please email harshadgupta66@gmail.com directly.',
      });
    }

    const safeName = escapeHtml(cleanName);
    const safeEmail = escapeHtml(cleanEmail);
    const safeTopic = escapeHtml(cleanTopic);
    const safeMessage = escapeHtml(cleanMessage);
    const formattedDate = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    const mailOptions = {
      from: `"${cleanName.replace(/"/g, '')} via Portfolio" <${mailer.smtpUser}>`,
      to: receiverEmail,
      replyTo: cleanEmail,
      subject: `[Portfolio · ${cleanTopic}] Inquiry from ${cleanName}`,
      text:
        `New Portfolio Inquiry\n\n` +
        `From: ${cleanName} <${cleanEmail}>\n` +
        `Topic: ${cleanTopic}\n` +
        `Received: ${formattedDate} IST\n\n` +
        `Message:\n${cleanMessage}\n`,
      html: `
        <div style="background-color:#09090b;padding:36px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
          <div style="max-width:600px;margin:0 auto;background-color:#111114;border-radius:14px;overflow:hidden;border:1px solid #27272a;">
            <div style="height:3px;background:linear-gradient(90deg,#3b82f6,#10b981);"></div>
            <div style="padding:32px;">
              <p style="margin:0 0 8px 0;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#60a5fa;">
                Portfolio Inquiry · ${safeTopic}
              </p>
              <h1 style="margin:0 0 24px 0;font-size:22px;font-weight:700;color:#fafafa;letter-spacing:-0.02em;">
                New Message from ${safeName}
              </h1>

              <table style="width:100%;border-collapse:collapse;margin-bottom:24px;background-color:#18181b;border:1px solid #27272a;border-radius:10px;">
                <tr>
                  <td style="padding:12px 16px;font-size:13px;color:#a1a1aa;width:110px;border-bottom:1px solid #27272a;">Sender</td>
                  <td style="padding:12px 16px;font-size:14px;color:#fafafa;font-weight:600;border-bottom:1px solid #27272a;">${safeName}</td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;font-size:13px;color:#a1a1aa;border-bottom:1px solid #27272a;">Email</td>
                  <td style="padding:12px 16px;font-size:14px;border-bottom:1px solid #27272a;">
                    <a href="mailto:${safeEmail}" style="color:#60a5fa;text-decoration:none;">${safeEmail}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 16px;font-size:13px;color:#a1a1aa;">Timestamp</td>
                  <td style="padding:12px 16px;font-size:14px;color:#d4d4d8;">${escapeHtml(formattedDate)} IST</td>
                </tr>
              </table>

              <div style="background-color:#18181b;border-left:3px solid #3b82f6;border-radius:6px;padding:18px 20px;color:#e4e4e7;font-size:15px;line-height:1.65;">
                <p style="margin:0;white-space:pre-wrap;">${safeMessage}</p>
              </div>
            </div>
            <div style="background-color:#09090b;padding:16px 32px;border-top:1px solid #27272a;text-align:center;">
              <p style="margin:0;font-size:12px;color:#71717a;">
                Sent via Harshad Gupta's Portfolio Contact API
              </p>
            </div>
          </div>
        </div>
      `,
    };

    await mailer.transporter.sendMail(mailOptions);

    return res.status(200).json({
      success: true,
      message: 'Message delivered successfully. I will respond within 24 hours.',
    });
  } catch (error) {
    console.error('[Contact System Server Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: 'An unexpected error occurred while sending the message. Please try again later.',
    });
  }
});

module.exports = router;
module.exports.escapeHtml = escapeHtml;
module.exports.sanitizeHeaderText = sanitizeHeaderText;
