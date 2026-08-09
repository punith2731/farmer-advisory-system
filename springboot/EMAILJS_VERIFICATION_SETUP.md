# EmailJS verification setup

KisanAI uses **EmailJS only to deliver** a one-time code. The Spring Boot gateway generates a six-digit code, stores only a SHA-256 hash with a 10-minute expiry, and validates the submitted code. EmailJS credentials and the OTP never appear in the browser.

## 1. Create an EmailJS service and template

1. In [EmailJS](https://www.emailjs.com/), connect an email service.
2. Create a template for the verification message.
3. Set the recipient field in the template to `{{to_email}}`.
4. Include these variables in the subject/body:
   - `{{otp}}`
   - `{{otp_expiry_minutes}}`
   - `{{app_name}}`
5. Copy the **Service ID**, **Template ID**, and **Public Key** from EmailJS.

Example body:

```text
Your {{app_name}} verification code is {{otp}}.
It expires in {{otp_expiry_minutes}} minutes.
```

## 2. Configure the backend

Set the following variables in the environment that starts Spring Boot:

```bash
export EMAILJS_SERVICE_ID='service_xxxxx'
export EMAILJS_TEMPLATE_ID='template_xxxxx'
export EMAILJS_PUBLIC_KEY='your_emailjs_public_key'
```

The values are resolved in `application.properties`; do not add account credentials to frontend files or commit them to Git.

## 3. Run the services

Start the Spring gateway on port 8080 and the Vite frontend. The frontend calls `/api/auth/otp/send` and `/api/auth/otp/verify`, so the EmailJS key remains server-side.

## Flow

1. A farmer enters their email address.
2. The gateway creates a short-lived hashed code and uses EmailJS to send it.
3. The farmer enters the six-digit code.
4. The gateway verifies it and issues the application JWT. First-time users also enter their name and mobile number for their farmer profile.
