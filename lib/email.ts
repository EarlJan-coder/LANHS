import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const registrarEmail = process.env.REGISTRAR_EMAIL || "registrar@example.com";
const fromEmail = "Luis Aguado National High School DRMS <onboarding@resend.dev>"; // Use onboarding email for dev

export async function sendNewRequestNotification(requestDetails: any) {
  try {
    await resend.emails.send({
      from: fromEmail,
      to: registrarEmail,
      subject: `New Document Request: ${requestDetails.documentType}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #b91c1c;">New Document Request</h2>
          <p>A new request has been submitted by <strong>${requestDetails.studentName}</strong> (${requestDetails.studentId}).</p>
          <ul>
            <li><strong>Document Type:</strong> ${requestDetails.documentType}</li>
            <li><strong>Purpose:</strong> ${requestDetails.purpose}</li>
            <li><strong>Tracking Code:</strong> ${requestDetails.trackingCode}</li>
          </ul>
          <p>Please log in to the admin dashboard to review this request.</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Failed to send email notification", error);
  }
}

export async function sendApprovalEmail(studentEmail: string, requestDetails: any) {
  try {
    await resend.emails.send({
      from: fromEmail,
      to: studentEmail,
      subject: `Your Document Request is Approved - ${requestDetails.trackingCode}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #b91c1c;">Request Approved</h2>
          <p>Hello ${requestDetails.studentName},</p>
          <p>Your request for <strong>${requestDetails.documentType}</strong> has been approved.</p>
          <p><strong>Tracking Code:</strong> ${requestDetails.trackingCode}</p>
          <div style="background-color: #f9fafb; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p><strong>Pickup Instructions:</strong></p>
            <p>Please visit the Registrar's Office during office hours (Monday-Friday, 8:00 AM - 4:00 PM) to claim your document. Bring your Student ID for verification.</p>
            ${requestDetails.adminNote ? `<p><strong>Note from Admin:</strong> ${requestDetails.adminNote}</p>` : ''}
          </div>
          <p>Thank you.</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Failed to send approval email", error);
  }
}

export async function sendDeclineEmail(studentEmail: string, requestDetails: any) {
  try {
    await resend.emails.send({
      from: fromEmail,
      to: studentEmail,
      subject: `Update on your Document Request - ${requestDetails.trackingCode}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #b91c1c;">Request Declined</h2>
          <p>Hello ${requestDetails.studentName},</p>
          <p>Unfortunately, your request for <strong>${requestDetails.documentType}</strong> has been declined.</p>
          <div style="background-color: #fef2f2; border: 1px solid #fca5a5; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p><strong>Reason:</strong> ${requestDetails.adminNote || 'No specific reason provided.'}</p>
          </div>
          <p>Please contact the Registrar's Office if you have any questions.</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Failed to send decline email", error);
  }
}
