import { ApiError } from "../utils/apiError.js";

const ADMIN_EMAIL = "ebmafoundation@gmail.com";

const subscriberAdminTemplateHTML = (name, email) => {
  const currentYear = new Date().getFullYear();
  const subscribedAt = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Website Subscriber - EBMA Foundation</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      background-color: #EBF7F5;
      font-family: 'Segoe UI', Arial, Helvetica, sans-serif;
      color: #163832;
      padding: 36px 15px;
      -webkit-font-smoothing: antialiased;
    }

    .wrapper {
      max-width: 620px;
      margin: 0 auto;
      background-color: #FFFFFF;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid #D3EAE6;
      box-shadow: 0 10px 30px rgba(15, 92, 78, 0.08);
    }

    .top-bar {
      background-color: #0F5C4E;
      color: #E6F4F1;
      text-align: center;
      padding: 10px 20px;
      font-size: 12px;
      letter-spacing: 0.4px;
    }

    .header {
      background: linear-gradient(180deg, #FFFFFF 0%, #F2FAF8 100%);
      padding: 34px 32px 26px;
      text-align: center;
      border-bottom: 1px solid #DFF0ED;
    }

    .brand-badge {
      display: inline-block;
      background-color: #E6F5F2;
      color: #0F5C4E;
      border: 1px solid #BCE0DA;
      padding: 6px 16px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      margin-bottom: 14px;
    }

    .headline {
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 28px;
      line-height: 1.25;
      color: #12312C;
      font-weight: 700;
      margin-bottom: 8px;
    }

    .headline em {
      color: #0F5C4E;
      font-style: italic;
    }

    .tagline {
      font-size: 14px;
      color: #4D6661;
      line-height: 1.6;
      max-width: 460px;
      margin: 0 auto;
    }

    .content {
      padding: 34px 35px;
      color: #2B423E;
    }

    .greeting {
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 22px;
      color: #12312C;
      margin-bottom: 12px;
    }

    .content p {
      font-size: 15px;
      line-height: 1.75;
      margin-bottom: 18px;
      color: #3E5450;
    }

    .subscriber-card {
      margin: 24px auto;
      background-color: #F4FBF9;
      border: 1px solid #C6E6E0;
      border-top: 4px solid #158A7A;
      border-radius: 12px;
      padding: 22px 24px;
    }

    .card-label {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.4px;
      color: #158A7A;
      margin-bottom: 14px;
    }

    .detail-row {
      padding: 10px 0;
      border-bottom: 1px solid #DFF0ED;
      font-size: 15px;
      color: #12312C;
    }

    .detail-row:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    .detail-key {
      display: inline-block;
      min-width: 110px;
      font-size: 13px;
      font-weight: 700;
      color: #556E69;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .detail-row a {
      color: #0F5C4E;
      text-decoration: none;
      font-weight: 600;
    }

    .notice-box {
      background-color: #FFF7F4;
      border-left: 4px solid #E27245;
      border-radius: 8px;
      padding: 16px 20px;
      margin: 24px 0;
      font-size: 14px;
      line-height: 1.65;
      color: #3E4D4A;
    }

    .cta-container {
      text-align: center;
      margin-top: 26px;
    }

    .button {
      display: inline-block;
      padding: 13px 30px;
      background-color: #E27245;
      color: #FFFFFF !important;
      text-decoration: none;
      font-weight: 700;
      font-size: 14px;
      border-radius: 8px;
      letter-spacing: 0.3px;
    }

    .footer {
      background-color: #0F5C4E;
      color: #E6F4F1;
      padding: 24px;
      text-align: center;
    }

    .footer h3 {
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 19px;
      color: #FFFFFF;
      margin-bottom: 6px;
    }

    .footer p {
      font-size: 13px;
      color: #CBE5E0;
      line-height: 1.6;
    }

    .footer a {
      color: #FFFFFF;
      text-decoration: none;
      font-weight: 600;
    }

    .small {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid rgba(255, 255, 255, 0.15);
      font-size: 12px;
      color: #A8D2CA;
    }
  </style>
</head>

<body>
  <div class="wrapper">
    <div class="top-bar">
      EBMA Foundation • Website Admin Notification
    </div>

    <div class="header">
      <div class="brand-badge">New Subscriber Alert</div>
      <div class="headline">
        Someone Just Subscribed to<br />
        <em>EBMA Foundation</em>
      </div>
      <div class="tagline">
        A new visitor has joined your mailing list from the official website.
      </div>
    </div>

    <div class="content">
      <div class="greeting">Hello Admin,</div>

      <p>
        <strong>${name}</strong> has subscribed to updates from the <strong>EBMA Foundation</strong> website. Here are their details:
      </p>

      <div class="subscriber-card">
        <div class="card-label">Subscriber Details</div>
        <div class="detail-row">
          <span class="detail-key">Name</span>
          <strong>${name}</strong>
        </div>
        <div class="detail-row">
          <span class="detail-key">Email</span>
          <a href="mailto:${email}">${email}</a>
        </div>
        <div class="detail-row">
          <span class="detail-key">Subscribed</span>
          <span>${subscribedAt} (IST)</span>
        </div>
      </div>

      <div class="notice-box">
        <strong>Quick Tip:</strong> You can reply directly to this email to reach out to <strong>${name}</strong>, or add them to your upcoming newsletter and outreach campaigns.
      </div>

      <div class="cta-container">
        <a href="mailto:${email}?subject=Welcome%20to%20EBMA%20Foundation" class="button">
          Email Subscriber &rarr;
        </a>
      </div>
    </div>

    <div class="footer">
      <h3>EBMA Foundation</h3>
      <p>
        Automated notification from <a href="https://www.ebmafoundation.org">www.ebmafoundation.org</a>
      </p>
      <div class="small">
        &copy; ${currentYear} EBMA Foundation. All rights reserved.
      </div>
    </div>
  </div>
</body>
</html>
`;
};

const sendsubscribeemail = async (name, email) => {
  const { RESEND_TOKEN, RESEND_EMAIL } = process.env;
  if (!RESEND_TOKEN || !RESEND_EMAIL) {
    throw new ApiError(500, "Email delivery is not configured.");
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: RESEND_EMAIL,
        to: [ADMIN_EMAIL],
        reply_to: email,
        subject: `New Website Subscriber: ${name} – EBMA Foundation`,
        html: subscriberAdminTemplateHTML(name, email),
      }),
      signal: AbortSignal.timeout(10000),
    });

    const result = await response.json();
    if (!response.ok || !result.id) {
      throw new Error(`Resend returned HTTP ${response.status}`);
    }
    return result.id;
  } catch (error) {
    console.error("Resend admin notification failed:", error.message);
    throw new ApiError(
      502,
      "Unable to send the subscription notification email. Please try again."
    );
  }
};

export default sendsubscribeemail;