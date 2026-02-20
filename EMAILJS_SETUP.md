# EmailJS Setup Instructions

This contact form uses EmailJS to send emails directly from the browser without needing a backend server.

## Step 1: Create EmailJS Account

1. Go to [https://www.emailjs.com/](https://www.emailjs.com/)
2. Sign up for a free account (free tier allows 200 emails/month)

## Step 2: Create an Email Service

1. In EmailJS dashboard, go to **Email Services**
2. Click **Add New Service**
3. Choose your email provider (Gmail, Outlook, etc.)
4. Follow the setup instructions to connect your email
5. **Copy your Service ID** (you'll need this)

## Step 3: Create an Email Template

1. Go to **Email Templates** in the dashboard
2. Click **Create New Template**
3. Use this template structure:

```
Subject: {{subject}} - Contact Form Submission

From: {{from_name}}
Email: {{from_email}}
Phone: {{phone}}

Subject: {{subject}}

Message:
{{message}}

---
This email was sent from the Nakul Sahu Art contact form.
```

4. **Copy your Template ID** (you'll need this)

## Step 4: Get Your Public Key

1. Go to **Account** → **General**
2. Find your **Public Key**
3. **Copy your Public Key** (you'll need this)

## Step 5: Update contact.html

Open `contact.html` and replace these three values:

1. **Line ~315**: Replace `YOUR_PUBLIC_KEY` with your EmailJS Public Key
2. **Line ~360**: Replace `YOUR_SERVICE_ID` with your EmailJS Service ID
3. **Line ~361**: Replace `YOUR_TEMPLATE_ID` with your EmailJS Template ID

Example:
```javascript
emailjs.init("abc123xyz"); // Your Public Key

// ...

const response = await emailjs.send(
  'service_abc123',      // Your Service ID
  'template_xyz789',    // Your Template ID
  {
    // ... template variables
  }
);
```

## Step 6: Test the Form

1. Fill out the contact form on your website
2. Submit it
3. Check your email inbox - you should receive the message!

## Troubleshooting

- **Not receiving emails?** Check your spam folder
- **Error messages?** Verify all three IDs are correct in contact.html
- **Rate limits?** Free tier is 200 emails/month. Upgrade if needed.

## Security Note

The Public Key is safe to expose in client-side code. EmailJS handles security on their end. Never share your Private Key or API keys.
 
