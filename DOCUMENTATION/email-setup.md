# Email Setup

Configure email notifications for EOI releases and updates.

## Gmail Setup (Recommended)

### 1. Enable 2-Factor Authentication

1. Go to [myaccount.google.com/security](https://myaccount.google.com/security)
2. Enable "2-Step Verification"

### 2. Generate App Password

1. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
2. Select "Mail" and your device
3. Click "Generate"
4. Copy the 16-character password

### 3. Configure

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_char_app_password
```

**Note:** Use the app password, not your regular Gmail password.

## Other Email Providers

### Outlook/Office 365

```env
EMAIL_HOST=smtp.office365.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@outlook.com
EMAIL_PASS=your_password
```

### Yahoo Mail

```env
EMAIL_HOST=smtp.mail.yahoo.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@yahoo.com
EMAIL_PASS=your_app_password
```

### SendGrid

```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=apikey
EMAIL_PASS=your_sendgrid_api_key
```

### Custom SMTP

```env
EMAIL_HOST=smtp.yourdomain.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=noreply@yourdomain.com
EMAIL_PASS=your_password
```

## Testing Email

### Test via API

```bash
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"to": "test@example.com", "subject": "Test", "text": "Hello"}'
```

### Test via Admin Panel

1. Go to Admin Dashboard
2. Navigate to Settings
3. Click "Test Email Configuration"
4. Enter test email address
5. Check inbox

## Email Templates

Emails are sent for:

- EOI release notifications
- Application confirmations
- Interview round updates
- Placement confirmations

Templates are located in `src/lib/email-templates/` (if customization needed).

## Troubleshooting

**"Invalid login" error:**

- Use app password, not regular password (Gmail)
- Check username/password are correct
- Verify 2FA is enabled (Gmail)

**"Connection timeout":**

- Check firewall settings
- Verify EMAIL_HOST and EMAIL_PORT
- Try different port (465 with EMAIL_SECURE=true)

**Emails going to spam:**

- Use a verified domain email
- Add SPF/DKIM records to your domain
- Use a dedicated email service (SendGrid, Mailgun)

**Rate limiting:**

- Gmail: 500 emails/day for free accounts
- Use a dedicated email service for high volume

## Production Recommendations

For production, use a dedicated email service:

1. **SendGrid** - 100 emails/day free
2. **Mailgun** - 5,000 emails/month free
3. **AWS SES** - 62,000 emails/month free (with EC2)
4. **Postmark** - 100 emails/month free

These services provide:

- Better deliverability
- Analytics and tracking
- Higher sending limits
- Dedicated IP addresses

## Security Notes

- Never commit email credentials
- Use app passwords instead of account passwords
- Rotate credentials periodically
- Monitor for suspicious activity
