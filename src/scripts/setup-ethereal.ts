import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';

const setupEtherealAccount = async () => {
    try {
        console.log('🔧 Creating Ethereal Email test account...');

        const testAccount = await nodemailer.createTestAccount();

        console.log('✅ Ethereal account created successfully!');
        console.log(`📧 Email: ${testAccount.user}`);
        console.log(`🔑 Password: ${testAccount.pass}`);
        console.log(`🌐 SMTP Host: ${testAccount.smtp.host}`);
        console.log(`🔌 SMTP Port: ${testAccount.smtp.port}`);

        // Update .env file
        const envPath = path.resolve(__dirname, '../../.env');
        let envContent = fs.readFileSync(envPath, 'utf-8');

        // Replace SMTP credentials
        envContent = envContent.replace(/SMTP_HOST=.*/g, `SMTP_HOST=${testAccount.smtp.host}`);
        envContent = envContent.replace(/SMTP_PORT=.*/g, `SMTP_PORT=${testAccount.smtp.port}`);
        envContent = envContent.replace(/SMTP_USER=.*/g, `SMTP_USER=${testAccount.user}`);
        envContent = envContent.replace(/SMTP_PASS=.*/g, `SMTP_PASS=${testAccount.pass}`);

        fs.writeFileSync(envPath, envContent);

        console.log('✅ .env file updated with Ethereal credentials!');
        console.log('🚀 You can now test email sending.');
        console.log('📬 Check emails at: https://ethereal.email/messages');

    } catch (error) {
        console.error('❌ Failed to setup Ethereal account:', error);
        process.exit(1);
    }
};

setupEtherealAccount();
