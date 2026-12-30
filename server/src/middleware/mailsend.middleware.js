import { ApiError } from "../utils/apiError.js";

const formatINR = (amount) => {
  const num = Number(amount);
  if (Number.isNaN(num)) return amount;
  return num.toLocaleString("en-IN");
};

const donationEmailTemplateHTML = (fullname, amount) => {
  const formattedAmount = formatINR(amount);
  const currentYear = new Date().getFullYear();

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Thank You for Your Donation - EBMA Foundation</title>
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
      padding: 36px 32px 28px;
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
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      margin-bottom: 16px;
    }

    .headline {
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 30px;
      line-height: 1.25;
      color: #12312C;
      font-weight: 700;
      margin-bottom: 10px;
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
      padding: 36px 35px;
      color: #2B423E;
    }

    .greeting {
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 24px;
      color: #12312C;
      margin-bottom: 14px;
    }

    .content p {
      font-size: 15px;
      line-height: 1.75;
      margin-bottom: 18px;
      color: #3E5450;
    }

    .donation-card {
      margin: 28px auto;
      background-color: #F4FBF9;
      border: 1px solid #C6E6E0;
      border-top: 4px solid #158A7A;
      border-radius: 12px;
      padding: 24px 20px;
      text-align: center;
    }

    .donation-label {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #158A7A;
      margin-bottom: 8px;
    }

    .donation-amount {
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 40px;
      font-weight: 700;
      color: #12312C;
      margin-bottom: 10px;
    }

    .donation-meta {
      font-size: 13px;
      color: #556E69;
    }

    .impact-box {
      background-color: #FFF7F4;
      border-left: 4px solid #E27245;
      border-radius: 8px;
      padding: 18px 20px;
      margin: 26px 0;
      font-size: 14px;
      line-height: 1.7;
      color: #3E4D4A;
    }

    .impact-box strong {
      color: #12312C;
    }

    .cta-container {
      text-align: center;
      margin-top: 30px;
    }

    .button {
      display: inline-block;
      padding: 14px 34px;
      background-color: #E27245;
      color: #FFFFFF !important;
      text-decoration: none;
      font-weight: 700;
      font-size: 15px;
      border-radius: 8px;
      letter-spacing: 0.3px;
    }

    .trust-strip {
      text-align: center;
      margin-top: 24px;
      font-size: 12px;
      color: #5E7570;
    }

    .footer {
      background-color: #0F5C4E;
      color: #E6F4F1;
      padding: 28px 24px;
      text-align: center;
    }

    .footer h3 {
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 20px;
      color: #FFFFFF;
      margin-bottom: 8px;
    }

    .footer p {
      font-size: 13px;
      color: #CBE5E0;
      line-height: 1.7;
      margin-bottom: 12px;
    }

    .footer a {
      color: #FFFFFF;
      text-decoration: none;
      font-weight: 600;
    }

    .small {
      margin-top: 14px;
      padding-top: 14px;
      border-top: 1px solid rgba(255, 255, 255, 0.15);
      font-size: 12px;
      color: #A8D2CA;
    }
  </style>
</head>

<body>
  <div class="wrapper">
    <div class="top-bar">
      Registered NGO • 12A, 80G Tax Exempt &amp; CSR-1 Compliant
    </div>

    <div class="header">
      <div class="brand-badge">EBMA Foundation</div>
      <div class="headline">
        Every Cleft Child Deserves a<br />
        <em>Bright Smile</em> &amp; Voice.
      </div>
      <div class="tagline">
        Thank you for standing with us to bring free cleft care, speech education, and family support to children in need.
      </div>
    </div>

    <div class="content">
      <div class="greeting">Dear ${fullname},</div>

      <p>
        Thank you from the bottom of our hearts for your generous contribution to <strong>EBMA Foundation</strong>. Your kindness directly helps children heal, speak with clarity, and step into school with confidence.
      </p>

      <div class="donation-card">
        <div class="donation-label">Donation Confirmed</div>
        <div class="donation-amount">&#8377;${formattedAmount}</div>
        <div class="donation-meta">
          Donor: <strong>${fullname}</strong> &nbsp;|&nbsp; Status: <strong>Received</strong>
        </div>
      </div>

      <div class="impact-box">
        <strong>Your Impact &amp; Tax Benefit</strong><br />
        Every rupee supports 100% care-focused cleft treatment, speech therapy, and family guidance programs. As a registered <strong>12A &amp; 80G certified NGO</strong>, your donation is eligible for tax exemption under Section 80G of the Income Tax Act.
      </div>

      <p>
        If you need an official 80G tax receipt or have any questions about how your support is creating change, please reply to this email or reach out to our helpline.
      </p>

      <div class="cta-container">
        <a href="https://www.ebmafoundation.org" class="button">
          Visit EBMA Foundation &rarr;
        </a>
      </div>

      <div class="trust-strip">
        100% Care-Focused Programs &bull; Speech &amp; Family Guidance &bull; 80G Certified
      </div>
    </div>

    <div class="footer">
      <h3>EBMA Foundation</h3>
      <p>
        Helpline: <a href="tel:+919620002481">+91 96200 02481</a> &nbsp;|&nbsp;
        Email: <a href="mailto:reza@ebmafoundation.org">reza@ebmafoundation.org</a><br />
        Website: <a href="https://www.ebmafoundation.org">www.ebmafoundation.org</a>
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

const sendemail = async (fullname, email, amount) => {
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
        to: [email],
        subject: `Thank You for Your ₹${formatINR(amount)} Donation – EBMA Foundation`,
        html: donationEmailTemplateHTML(fullname, amount),
      }),
      signal: AbortSignal.timeout(10000),
    });

    const result = await response.json();
    if (!response.ok || !result.id) {
      throw new Error(`Resend returned HTTP ${response.status}`);
    }
    return result.id;
  } catch (error) {
    console.error("Resend donation email delivery failed:", error.message);
    throw new ApiError(
      502,
      "Unable to send the donation confirmation email. Please try again."
    );
  }
};

export default sendemail;