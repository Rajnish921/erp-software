const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!env.smtp.host || env.smtp.host === 'smtp.example.com' || !env.smtp.user) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
  return transporter;
}

async function sendEmail({ to, subject, html, text }) {
  const activeTransporter = getTransporter();
  if (!activeTransporter) {
    console.info(`[EmailService] SMTP not configured. Queued email log -> To: ${to} | Subject: ${subject}`);
    return { delivered: false, mode: 'logged' };
  }

  const info = await activeTransporter.sendMail({
    from: env.smtp.from,
    to,
    subject,
    text,
    html,
  });
  return { delivered: true, messageId: info.messageId };
}

async function sendDemoNotification(demo) {
  if (env.smtp.adminNotificationEmail) {
    await sendEmail({
      to: env.smtp.adminNotificationEmail,
      subject: `[iDigiCampus Demo] ${demo.collegeName} (${demo.institutionType})`,
      text: `New demo request from ${demo.fullName} (${demo.officialEmail}, ${demo.phoneNumber}) for ${demo.collegeName} in ${demo.location}.`,
      html: `<h2>New Demo Request</h2>
        <p><strong>Name:</strong> ${demo.fullName}</p>
        <p><strong>Institution:</strong> ${demo.collegeName} (${demo.institutionType})</p>
        <p><strong>Email:</strong> ${demo.officialEmail}</p>
        <p><strong>Phone:</strong> ${demo.phoneNumber}</p>
        <p><strong>Students / Teachers:</strong> ${demo.studentCount} / ${demo.teacherCount}</p>
        <p><strong>Modules:</strong> ${(demo.interestedModules || []).join(', ')}</p>`,
    });
  }

  await sendEmail({
    to: demo.officialEmail,
    subject: 'Your iDigiCampus Demo Request Confirmation',
    text: `Hello ${demo.fullName}, thank you for requesting a demo of iDigiCampus for ${demo.collegeName}. Our team will contact you shortly.`,
    html: `<p>Hello ${demo.fullName},</p><p>Thank you for requesting a personalized walkthrough of <strong>iDigiCampus</strong> for <strong>${demo.collegeName}</strong>. Our institutional solutions team will reach out shortly.</p><p>Regards,<br/>iDigiCampus Team</p>`,
  });
}

async function sendContactNotification(enquiry) {
  if (env.smtp.adminNotificationEmail) {
    await sendEmail({
      to: env.smtp.adminNotificationEmail,
      subject: `[iDigiCampus ${enquiry.enquiryType.toUpperCase()}] ${enquiry.subject}`,
      text: `From: ${enquiry.name} <${enquiry.email}>\nMessage: ${enquiry.message}`,
      html: `<h2>New Contact Enquiry (${enquiry.enquiryType})</h2>
        <p><strong>From:</strong> ${enquiry.name} (${enquiry.email})</p>
        <p><strong>Organization:</strong> ${enquiry.organization || 'N/A'}</p>
        <p><strong>Subject:</strong> ${enquiry.subject}</p>
        <p>${enquiry.message}</p>`,
    });
  }
}

async function sendTicketConfirmation(ticket) {
  await sendEmail({
    to: ticket.email,
    subject: `[${ticket.ticketNumber}] iDigiCampus Support Ticket Created`,
    text: `Hello ${ticket.name}, your support ticket ${ticket.ticketNumber} has been logged. Subject: ${ticket.subject}`,
    html: `<p>Hello ${ticket.name},</p><p>Your support ticket <strong>${ticket.ticketNumber}</strong> has been created with status <strong>${ticket.status}</strong>.</p><p>You can track this ticket anytime on our Support page using your ticket number and email.</p>`,
  });
}

module.exports = {
  sendEmail,
  sendDemoNotification,
  sendContactNotification,
  sendTicketConfirmation,
};
