require('dotenv').config();

module.exports = {
  // M-Pesa API credentials
  consumerKey: process.env.MPESA_CONSUMER_KEY,
  consumerSecret: process.env.MPESA_CONSUMER_SECRET,
  
  // Base URLs
  baseURL: process.env.MPESA_ENVIRONMENT === 'production' 
    ? 'https://api.safaricom.co.ke' 
    : 'https://sandbox.safaricom.co.ke',
  
  // Business Short Code (Till or Paybill)
  businessShortCode: process.env.MPESA_BUSINESS_SHORTCODE || '174379',
  
  // Passkey
  passkey: process.env.MPESA_PASSKEY || 'bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919',
  
  // Callback URLs (Update these to your actual URLs)
  callbackURL: process.env.MPESA_CALLBACK_URL || 'https://your-domain.com/api/mpesa/callback',
  
  // Transaction Type
  transactionType: process.env.MPESA_TRANSACTION_TYPE || 'CustomerPayBillOnline',
  
  // Party B (Business Short Code)
  partyB: process.env.MPESA_BUSINESS_SHORTCODE || '174379',
  
  // Account Reference
  accountReference: process.env.MPESA_ACCOUNT_REFERENCE || 'CompanyXLTD',
  
  // Transaction Description
  transactionDesc: process.env.MPESA_TRANSACTION_DESC || 'Payment for services'
};