# Email Verification & Password Reset Setup

This document explains the new email verification and password reset features added to the API.

## 🎯 Features Added

### 1. Email Verification
- Users receive a verification email upon registration
- Email must be verified before accessing certain protected routes
- Verification token is valid until used
- Ability to resend verification email

### 2. Password Reset
- Users can request a password reset via email
- Reset tokens expire after 1 hour
- Confirmation email sent after successful password reset

## 📋 Database Changes

The following fields have been added to the `User` model:

```prisma
emailVerified          Boolean   @default(false)
verificationToken      String?   @unique
resetPasswordToken     String?   @unique
resetPasswordExpires   DateTime?
```

## 🚀 Setup Instructions

### 1. Run Database Migration

```bash
npx prisma migrate dev --name add_email_verification
```

### 2. Update Environment Variables

Add the following to your `.env` file:

```env
# Frontend URL for email links (used in verification and reset emails)
FRONTEND_URL=http://localhost:3000

# SMTP Configuration (already exists, but ensure they're set)
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=your-ethereal-user
SMTP_PASS=your-ethereal-password
SMTP_FROM=noreply@example.com
```

### 3. Test SMTP Configuration

You can use Ethereal Email for testing:

```bash
npm run ts-node src/scripts/setup-ethereal.ts
```

This will generate test SMTP credentials and show you preview URLs for sent emails.

## 📡 New API Endpoints

### Verify Email
```http
GET /api/auth/verify-email?token={verification_token}
```

**Response:**
```json
{
  "status": "success",
  "message": "Email verified successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "emailVerified": true
    }
  }
}
```

### Resend Verification Email
```http
POST /api/auth/resend-verification
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Verification email sent successfully."
}
```

### Forgot Password
```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Password reset email sent successfully."
}
```

### Reset Password
```http
POST /api/auth/reset-password
Content-Type: application/json

{
  "token": "reset_token_from_email",
  "password": "newpassword123"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Password reset successfully."
}
```

## 🔒 Protecting Routes with Email Verification

To require email verification for specific routes, use the `requireEmailVerification` middleware:

```typescript
import { requireEmailVerification } from '@/middleware/emailVerification.middleware';
import { authenticate } from '@/middleware/auth.middleware';

// Protect route - user must be authenticated AND email verified
router.post(
  '/protected-route',
  authenticate,
  requireEmailVerification,
  controller.protectedAction
);
```

## 📧 Email Templates

The following email templates are included:

1. **Verification Email** - Sent upon registration
2. **Password Reset Email** - Sent when user requests password reset
3. **Password Reset Confirmation** - Sent after successful password reset
4. **Welcome Email** - Sent after email verification

All templates are customizable in `src/services/email.service.ts`.

## 🧪 Testing

### Test Email Verification Flow

1. Register a new user:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

2. Check the console/logs for the verification email preview URL (when using Ethereal)

3. Copy the token from the email and verify:
```bash
curl -X GET "http://localhost:3000/api/auth/verify-email?token=YOUR_TOKEN"
```

### Test Password Reset Flow

1. Request password reset:
```bash
curl -X POST http://localhost:3000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

2. Get the reset token from the email

3. Reset password:
```bash
curl -X POST http://localhost:3000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "YOUR_RESET_TOKEN",
    "password": "newpassword123"
  }'
```

## 🔐 Security Considerations

1. **Token Security**: Tokens are generated using `crypto.randomBytes(32)` for high entropy
2. **Token Expiration**: Password reset tokens expire after 1 hour
3. **Email Privacy**: Forgot password endpoint doesn't reveal if email exists
4. **HTTPS**: In production, ensure all email links use HTTPS
5. **Rate Limiting**: Consider adding specific rate limits for email-sending endpoints

## 📝 Customization

### Change Token Expiration Time

Edit `src/modules/auth/auth.service.ts`:

```typescript
// Change from 1 hour to 30 minutes
const resetExpires = new Date(Date.now() + 1800000); // 30 minutes
```

### Customize Email Templates

Edit `src/services/email.service.ts` and modify the HTML templates.

### Change Verification Behavior

You can modify the registration flow to:
- Block login until email is verified
- Allow login but restrict certain features
- Send periodic reminders to verify email

## 🐛 Troubleshooting

### Emails Not Sending

1. Check SMTP credentials in `.env`
2. Check logs: `logs/error.log` and `logs/all.log`
3. For Ethereal, ensure you're checking the preview URL in logs
4. Verify firewall isn't blocking SMTP port

### Token Not Found

1. Ensure database migration ran successfully
2. Check if token was copied correctly (no extra spaces)
3. Verify token hasn't expired (for password reset)

### Email Already Verified Error

This is expected if trying to verify an already verified email. User can proceed to login.

## 📚 Additional Resources

- [Nodemailer Documentation](https://nodemailer.com/)
- [Ethereal Email (Test SMTP)](https://ethereal.email/)
- [Prisma Migrations](https://www.prisma.io/docs/concepts/components/prisma-migrate)
