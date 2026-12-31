const nodemailer = require('nodemailer');

let transporter = null;

// Returns a nodemailer transporter, or null when SMTP isn't configured in .env
function getTransporter() {
    if (transporter) return transporter;
    if (!process.env.SMTP_HOST) return null;

    const port = Number(process.env.SMTP_PORT || 587);
    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS
        auth: process.env.SMTP_USER
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
            : undefined,
    });
    return transporter;
}

async function sendPasswordResetEmail(to, resetLink) {
    const transport = getTransporter();

    if (!transport) {
        // No email server configured. In development, print the link so the
        // flow can still be tested. Never print it in production.
        if (process.env.NODE_ENV === 'production') {
            throw new Error('SMTP is not configured; cannot send password reset email.');
        }
        console.log('\n[mailer] SMTP not configured, so no email was sent.');
        console.log(`[mailer] Password reset link for ${to}:\n${resetLink}\n`);
        return;
    }

    await transport.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to,
        subject: 'Reset your Hackathon Showcase Gallery password',
        text:
            `We received a request to reset your Hackathon Showcase Gallery password.\n\n` +
            `Open this link to choose a new one (valid for 1 hour):\n${resetLink}\n\n` +
            `If you didn't ask for this, you can ignore this email. Your password won't change.`,
        html:
            `<p>We received a request to reset your Hackathon Showcase Gallery password.</p>` +
            `<p><a href="${resetLink}">Choose a new password</a> (valid for 1 hour)</p>` +
            `<p style="color:#6b6b8d">If you didn't ask for this, you can ignore this email. ` +
            `Your password won't change.</p>`,
    });
}

async function sendAccountVerificationEmail(to, verificationLink, purpose = 'signup') {
    const transport = getTransporter();
    const isPassword = purpose === 'password-change';
    const subject = isPassword ? 'Confirm your password change' : 'Verify your Showcase Gallery email';
    const action = isPassword ? 'Confirm password change' : 'Verify email address';
    const explanation = isPassword
        ? 'We received a request to change the password on your Showcase Gallery account.'
        : 'Thanks for creating a Hackathon Showcase Gallery account. Please verify your email address to activate it.';
    if (!transport) {
        if (process.env.NODE_ENV === 'production') throw new Error('SMTP is not configured; cannot send verification email.');
        console.log(`\n[mailer] SMTP not configured. ${action} link for ${to}:\n${verificationLink}\n`);
        return;
    }
    await transport.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to, subject,
        text: `${explanation}\n\n${action}: ${verificationLink}\n\nThis link expires in 30 minutes. If you did not request this, ignore this email.`,
        html: `<p>${explanation}</p><p><a href="${verificationLink}">${action}</a></p><p>This link expires in 30 minutes. If you did not request this, ignore this email.</p>`,
    });
}

module.exports = { sendPasswordResetEmail, sendAccountVerificationEmail };
