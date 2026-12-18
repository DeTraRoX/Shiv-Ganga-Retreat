import nodemailer from 'nodemailer';
import { hotelInfo } from '../config/hotelInfo.js';

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD } = process.env;
  if (!EMAIL_HOST || !EMAIL_USER || !EMAIL_PASSWORD) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: EMAIL_HOST,
    port: Number(EMAIL_PORT) || 587,
    secure: false,
    auth: { user: EMAIL_USER, pass: EMAIL_PASSWORD },
  });

  return transporter;
};

export const sendBookingConfirmationEmail = async (booking, room) => {
  const mailer = getTransporter();
  if (!mailer) {
    console.log('Email not configured — skipping confirmation email');
    return false;
  }

  const checkIn = new Date(booking.checkIn).toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const checkOut = new Date(booking.checkOut).toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const assignedRoomsText =
    booking.assignedRoomNumbers && booking.assignedRoomNumbers.length > 0
      ? booking.assignedRoomNumbers.join(', ')
      : 'Allotted at check-in';

  const html = `
    <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #1a1a1a;">
      <div style="background: linear-gradient(135deg, #0a2f2d, #12423e); padding: 32px; text-align: center;">
        <h1 style="color: #d5a343; margin: 0; font-size: 24px;">${hotelInfo.name}</h1>
        <p style="color: #fff; margin: 8px 0 0;">Booking Confirmation · Rishikesh</p>
      </div>
      <div style="padding: 32px; background: #fafafa;">
        <p>Dear ${booking.guestName},</p>
        <p>Thank you for choosing <strong>${hotelInfo.name}</strong>. Your reservation is confirmed.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
          <tr><td style="padding: 8px 0; color: #666;">Booking ID</td><td style="padding: 8px 0; font-weight: bold;">${booking.bookingId}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Room Type</td><td style="padding: 8px 0;">${room?.name || 'Room'}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Allotted Room No(s)</td><td style="padding: 8px 0; font-weight: bold; color: #0a2f2d;">${assignedRoomsText}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Check-in</td><td style="padding: 8px 0;">${checkIn}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Check-out</td><td style="padding: 8px 0;">${checkOut}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Guests</td><td style="padding: 8px 0;">${booking.guests}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Rooms</td><td style="padding: 8px 0;">${booking.numberOfRooms}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Amount Paid</td><td style="padding: 8px 0; color: #0a2f2d; font-weight: bold;">₹${booking.amount.toLocaleString('en-IN')}</td></tr>
        </table>
        <p style="color: #666; font-size: 14px;">
          <strong>${hotelInfo.name}</strong><br>
          ${hotelInfo.addressLine1}<br>
          ${hotelInfo.addressLine2}<br>
          Phone: ${hotelInfo.phone}<br>
          Check-out time: ${hotelInfo.checkOut}<br>
          Directions: <a href="${hotelInfo.directionsUrl}">${hotelInfo.directionsUrl}</a>
        </p>
        <p>We look forward to welcoming you to Rishikesh.</p>
        <p>Warm regards,<br><strong>${hotelInfo.name} Team</strong></p>
      </div>
    </div>
  `;

  await mailer.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: booking.email,
    subject: `Booking Confirmed — ${booking.bookingId} | ${hotelInfo.name}`,
    html,
  });

  return true;
};

export const sendBookingCancellationEmail = async (booking, room) => {
  const mailer = getTransporter();
  if (!mailer) {
    console.log('Email not configured — skipping cancellation email');
    return false;
  }

  const html = `
    <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #1a1a1a;">
      <div style="background: linear-gradient(135deg, #0a2f2d, #12423e); padding: 32px; text-align: center;">
        <h1 style="color: #d5a343; margin: 0; font-size: 24px;">${hotelInfo.name}</h1>
        <p style="color: #fff; margin: 8px 0 0;">Booking Cancellation Confirmation</p>
      </div>
      <div style="padding: 32px; background: #fafafa;">
        <p>Dear ${booking.guestName},</p>
        <p>Your reservation <strong>${booking.bookingId}</strong> (${room?.name || 'Room'}) has been cancelled.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr><td style="padding: 8px 0; color: #666;">Total Paid</td><td style="padding: 8px 0;">₹${booking.amount.toLocaleString('en-IN')}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Retention Fee</td><td style="padding: 8px 0;">₹${(booking.retentionAmount || 0).toLocaleString('en-IN')}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Refund Amount</td><td style="padding: 8px 0; font-weight: bold; color: #0a2f2d;">₹${(booking.refundAmount || 0).toLocaleString('en-IN')}</td></tr>
        </table>
        <p style="color: #666; font-size: 13px;">
          Refunds (where applicable) are processed back to your original payment method within 5–7 business days.
        </p>
        <p>Warm regards,<br><strong>${hotelInfo.name} Team</strong></p>
      </div>
    </div>
  `;

  await mailer.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: booking.email,
    subject: `Booking Cancelled — ${booking.bookingId} | ${hotelInfo.name}`,
    html,
  });

  return true;
};
