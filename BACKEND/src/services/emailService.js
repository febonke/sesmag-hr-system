const nodemailer = require("nodemailer");

let transporterPromise = null;

const getTransporter = async () => {
  if (!transporterPromise) {
    transporterPromise = nodemailer.createTestAccount().then((testAccount) => {
      console.log("Ethereal test email account created:");
      console.log("User:", testAccount.user);
      console.log("Pass:", testAccount.pass);

      return nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
    });
  }

  return transporterPromise;
};

const sendPasswordResetEmail = async (toEmail, resetLink) => {
  const transporter = await getTransporter();

  const mailOptions = {
    from: '"SESMag HR System" <no-reply@sesmag-hr-system.com>',
    to: toEmail,
    subject: "Reset your SESMag HR System password",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>Password Reset Request</h2>

        <p>Hello,</p>

        <p>You requested to reset your password for the SESMag HR System.</p>

        <p>Click the link below to create a new password:</p>

        <p>
          <a href="${resetLink}" style="background:#2563eb; color:white; padding:12px 18px; border-radius:8px; text-decoration:none; font-weight:bold;">
            Reset Password
          </a>
        </p>

        <p>If the button does not work, copy and paste this link into your browser:</p>

        <p>${resetLink}</p>

        <p>This link will expire in 15 minutes.</p>

        <p>If you did not request this, you can ignore this email.</p>
      </div>
    `
  };

  const info = await transporter.sendMail(mailOptions);

  console.log("Password reset email sent.");
  console.log("Preview URL:", nodemailer.getTestMessageUrl(info));

  return {
    messageId: info.messageId,
    previewUrl: nodemailer.getTestMessageUrl(info)
  };
};

const sendVerificationEmail = async (toEmail, verificationLink) => {
  const transporter = await getTransporter();

  const mailOptions = {
    from: '"SESMag HR System" <no-reply@sesmag-hr-system.com>',
    to: toEmail,
    subject: "Verify your SESMag HR System email",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>Email Verification</h2>

        <p>Hello,</p>

        <p>Thank you for creating an account with the SESMag HR System.</p>

        <p>Please verify your email address by clicking the button below:</p>

        <p>
          <a href="${verificationLink}" style="background:#16a34a; color:white; padding:12px 18px; border-radius:8px; text-decoration:none; font-weight:bold;">
            Verify Email
          </a>
        </p>

        <p>If the button does not work, copy and paste this link into your browser:</p>

        <p>${verificationLink}</p>

        <p>This verification link will expire in 24 hours.</p>

        <p>If you did not create this account, you can ignore this email.</p>
      </div>
    `
  };

  const info = await transporter.sendMail(mailOptions);

  console.log("Verification email sent.");
  console.log("Preview URL:", nodemailer.getTestMessageUrl(info));

  return {
    messageId: info.messageId,
    previewUrl: nodemailer.getTestMessageUrl(info)
  };
};

module.exports = {
  sendPasswordResetEmail,
  sendVerificationEmail
};