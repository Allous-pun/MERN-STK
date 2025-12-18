# 📱 M-Pesa STK Push Payment Backend

A complete M-Pesa STK Push payment integration built with Node.js, Express, and MongoDB. This backend provides API endpoints to initiate M-Pesa payments, handle callbacks, and manage transactions.

## 🚀 Features

- ✅ **STK Push Integration** - Initiate M-Pesa payments via STK Push
- ✅ **Real-time Callbacks** - Automatic payment status updates from Safaricom
- ✅ **Transaction Management** - Store and query payment transactions
- ✅ **Sandbox/Production Ready** - Switch between environments easily
- ✅ **Rate Limiting** - Built-in protection against API abuse
- ✅ **MongoDB Integration** - Persistent transaction storage

## 📋 Prerequisites

- Node.js 14+ & npm
- MongoDB Atlas account or local MongoDB
- Safaricom Daraja API credentials

## 🔧 Installation

```bash
# Clone repository
git clone <your-repo-url>
cd mpesa-mern-backend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env

# Edit .env with your credentials
nano .env

# Start development server
npm run dev
```

## ⚙️ Environment Configuration

Create a `.env` file in the root directory:

```bash
# Server
NODE_ENV=development
PORT=5000

# MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database-name

# M-Pesa Configuration
MPESA_ENVIRONMENT=sandbox  # or 'production'
MPESA_CONSUMER_KEY=your_consumer_key_here
MPESA_CONSUMER_SECRET=your_consumer_secret_here
MPESA_BUSINESS_SHORTCODE=174379  # 174379 for sandbox
MPESA_PASSKEY=bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919
MPESA_CALLBACK_URL=http://localhost:5000/api/v1/mpesa/callback
MPESA_TRANSACTION_TYPE=CustomerPayBillOnline
MPESA_ACCOUNT_REFERENCE=MyApp
MPESA_TRANSACTION_DESC=Payment for services
```

## 📁 Project Structure

```
mpesa-mern-backend/
├── config/
│   └── mpesa.js              # M-Pesa configuration
├── controllers/
│   └── mpesaController.js    # Business logic
├── middleware/
│   └── validateMpesaRequest.js # Request validation
├── models/
│   └── Transaction.js        # MongoDB schema
├── routes/
│   └── mpesaRoutes.js        # API routes
├── services/
│   └── mpesaService.js       # M-Pesa API service
├── .env                      # Environment variables
├── .gitignore
├── app.js                    # Express app setup
├── package.json
└── server.js                 # Server entry point
```

## 🔌 API Endpoints

### Base URL
```
http://localhost:5000
```

### 1. Health Check
**GET** `/api/health`

Check if the API is running and database is connected.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-12-18T05:23:18.771Z",
  "database": "connected",
  "uptime": 1234.56
}
```

### 2. Initiate STK Push Payment
**POST** `/api/v1/mpesa/stk-push`

Initiate an M-Pesa STK Push payment request.

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "phoneNumber": "0759638946",
  "amount": 100,
  "accountReference": "Order #123",
  "transactionDesc": "Payment for goods"
}
```

**Field Details:**
| Field | Required | Type | Description | Constraints |
|-------|----------|------|-------------|-------------|
| `phoneNumber` | Yes | String | Customer's phone number | Kenyan format (07XXXXXXXX) |
| `amount` | Yes | Number | Payment amount in KES | 1 to 150,000 |
| `accountReference` | No | String | Payment reference | Max 12 characters |
| `transactionDesc` | No | String | Payment description | Max 13 characters |

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/v1/mpesa/stk-push \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "0759638946",
    "amount": 100,
    "accountReference": "TestOrder123"
  }'
```

**Postman Collection:**
```
Method: POST
URL: {{base_url}}/api/v1/mpesa/stk-push
Body (raw JSON):
{
    "phoneNumber": "0759638946",
    "amount": 100,
    "accountReference": "TestPayment"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "STK Push initiated successfully",
  "data": {
    "merchantRequestID": "8b14-465d-8c42-8c3c37cd76be1504",
    "checkoutRequestID": "ws_CO_18122025082318435759638946",
    "responseDescription": "Success. Request accepted for processing",
    "customerMessage": "Success. Request accepted for processing"
  }
}
```

**Error Responses:**
- `400` - Invalid phone number or amount
- `500` - Server error

### 3. Check Payment Status
**GET** `/api/v1/mpesa/query/{checkoutRequestID}`

Check the status of a payment transaction.

**URL Parameters:**
| Parameter | Required | Description |
|-----------|----------|-------------|
| `checkoutRequestID` | Yes | The checkout request ID from STK Push response |

**cURL Example:**
```bash
curl "http://localhost:5000/api/v1/mpesa/query/ws_CO_18122025082318435759638946"
```

**Postman Collection:**
```
Method: GET
URL: {{base_url}}/api/v1/mpesa/query/ws_CO_18122025082318435759638946
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "69438fc6040229283d01db66",
    "merchantRequestID": "8b14-465d-8c42-8c3c37cd76be1504",
    "checkoutRequestID": "ws_CO_18122025082318435759638946",
    "phoneNumber": "0759638946",
    "amount": 100,
    "accountReference": "TestPayment",
    "transactionDescription": "Payment for services",
    "status": "Success",
    "mpesaReceiptNumber": "NEL81QJ7J9",
    "resultCode": 0,
    "resultDesc": "The service request is processed successfully.",
    "transactionDate": "2025-12-18T05:23:18.765Z",
    "createdAt": "2025-12-18T05:23:18.771Z",
    "updatedAt": "2025-12-18T05:32:03.994Z",
    "__v": 0
  },
  "cached": false
}
```

**Transaction Status Values:**
- `Pending` - Payment initiated, waiting for completion
- `Success` - Payment completed successfully
- `Failed` - Payment failed or was cancelled
- `Cancelled` - Payment was cancelled

### 4. List All Transactions
**GET** `/api/v1/mpesa/transactions`

Get a list of all payment transactions.

**Query Parameters:**
| Parameter | Required | Description | Default |
|-----------|----------|-------------|---------|
| `limit` | No | Number of transactions to return | 50 |
| `page` | No | Page number for pagination | 1 |
| `status` | No | Filter by status (Pending/Success/Failed) | All |

**cURL Example:**
```bash
# Get all transactions
curl "http://localhost:5000/api/v1/mpesa/transactions"

# Get pending transactions only
curl "http://localhost:5000/api/v1/mpesa/transactions?status=Pending"

# Get with pagination
curl "http://localhost:5000/api/v1/mpesa/transactions?limit=10&page=2"
```

**Postman Collection:**
```
Method: GET
URL: {{base_url}}/api/v1/mpesa/transactions
Params:
  key: status, value: Pending (optional)
```

**Success Response (200):**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "69438fc6040229283d01db66",
      "merchantRequestID": "8b14-465d-8c42-8c3c37cd76be1504",
      "checkoutRequestID": "ws_CO_18122025082318435759638946",
      "phoneNumber": "0759638946",
      "amount": 100,
      "accountReference": "TestPayment",
      "transactionDescription": "Payment for services",
      "status": "Success",
      "mpesaReceiptNumber": "NEL81QJ7J9",
      "resultCode": 0,
      "resultDesc": "The service request is processed successfully.",
      "transactionDate": "2025-12-18T05:23:18.765Z",
      "createdAt": "2025-12-18T05:23:18.771Z",
      "updatedAt": "2025-12-18T05:32:03.994Z",
      "__v": 0
    }
    // ... more transactions
  ]
}
```

### 5. M-Pesa Callback (Internal)
**POST** `/api/v1/mpesa/callback`

*This endpoint is for M-Pesa server callbacks only. Do not call manually.*

Automatically receives payment status updates from Safaricom M-Pesa.

**Headers:**
```
Content-Type: application/json
```

**Request Body (M-Pesa Format):**
```json
{
  "Body": {
    "stkCallback": {
      "MerchantRequestID": "8b14-465d-8c42-8c3c37cd76be1504",
      "CheckoutRequestID": "ws_CO_18122025082318435759638946",
      "ResultCode": 0,
      "ResultDesc": "The service request is processed successfully.",
      "CallbackMetadata": {
        "Item": [
          {"Name": "Amount", "Value": 100},
          {"Name": "MpesaReceiptNumber", "Value": "NEL81QJ7J9"},
          {"Name": "TransactionDate", "Value": "20251218082321"},
          {"Name": "PhoneNumber", "Value": "254759638946"}
        ]
      }
    }
  }
}
```

**ResultCode Meanings:**
- `0` - Success
- `1` - Insufficient funds
- `2` - Less than minimum transaction value
- `3` - More than maximum transaction value
- `4` - Would exceed daily transfer limit
- `5` - Would exceed minimum balance
- `6` - Unresolved primary party
- `7` - Unresolved receiver party
- `8` - Would exceed maximum balance
- `11` - Debit account invalid
- `12` - Credit account invalid
- `13` - Unresolved debit account
- `14` - Unresolved credit account
- `15` - Duplicate detected
- `17` - Internal failure
- `20` - Unresolved initiator
- `26` - Traffic blocking condition in place

## 🧪 Testing

### Sandbox Testing
For testing without real money, use:

1. **Test Phone Numbers**: `254708374149` or any number from `254700000000` to `254700000099`
2. **Test Amount**: 1 KES (minimum)
3. **Test Credentials**: Use Daraja portal sandbox app

### Manual Testing Flow
```bash
# 1. Start server
npm run dev

# 2. Initiate payment (use test phone)
curl -X POST http://localhost:5000/api/v1/mpesa/stk-push \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "254708374149",
    "amount": 1,
    "accountReference": "Test123"
  }'

# 3. Check status
curl "http://localhost:5000/api/v1/mpesa/query/CHECKOUT_REQUEST_ID_FROM_STEP_2"

# 4. List all transactions
curl "http://localhost:5000/api/v1/mpesa/transactions"
```

### Simulating Callback (For Development)
```bash
curl -X POST http://localhost:5000/api/v1/mpesa/callback \
  -H "Content-Type: application/json" \
  -d '{
    "Body": {
      "stkCallback": {
        "MerchantRequestID": "8b14-465d-8c42-8c3c37cd76be1504",
        "CheckoutRequestID": "ws_CO_18122025082318435759638946",
        "ResultCode": 0,
        "ResultDesc": "Success",
        "CallbackMetadata": {
          "Item": [
            {"Name": "Amount", "Value": 1},
            {"Name": "MpesaReceiptNumber", "Value": "TEST12345"},
            {"Name": "TransactionDate", "Value": "20251218090000"},
            {"Name": "PhoneNumber", "Value": "254708374149"}
          ]
        }
      }
    }
  }'
```

## 📊 Transaction Model

The Transaction model stores:

```javascript
{
  merchantRequestID: String,      // M-Pesa merchant request ID
  checkoutRequestID: String,      // M-Pesa checkout request ID
  phoneNumber: String,            // Customer phone number
  amount: Number,                 // Payment amount in KES
  accountReference: String,       // Payment reference
  transactionDescription: String, // Payment description
  status: String,                 // Pending/Success/Failed/Cancelled
  mpesaReceiptNumber: String,     // M-Pesa receipt number
  resultCode: Number,             // M-Pesa result code
  resultDesc: String,             // M-Pesa result description
  transactionDate: Date,          // When payment completed
  createdAt: Date,                // When record created
  updatedAt: Date                 // When last updated
}
```

## 🚨 Error Handling

### Common Errors and Solutions

1. **MongoDB Connection Error**
   - Check MongoDB Atlas IP whitelist
   - Verify connection string in `.env`
   - Ensure network allows MongoDB connections

2. **M-Pesa 400 Bad Request**
   - Invalid Consumer Key/Secret
   - Missing or incorrect credentials in `.env`
   - Special characters in credentials

3. **M-Pesa 429 Too Many Requests**
   - Rate limit exceeded (5 requests/minute in sandbox)
   - Implement client-side retry logic with exponential backoff
   - Use the built-in caching (queries only every 30+ seconds)

4. **Callback Not Received**
   - Ensure server is publicly accessible (use ngrok for local testing)
   - Verify callback URL in `.env` matches your server URL
   - Check M-Pesa dashboard for active apps

## 🔄 Webhook/Notification System

For real-time updates, you can extend the system:

```javascript
// Example: Add webhook notifications
const webhookUrls = process.env.WEBHOOK_URLS?.split(',');

// In callback handler, after saving transaction:
if (webhookUrls) {
  webhookUrls.forEach(url => {
    axios.post(url, {
      event: 'payment.completed',
      data: transaction,
      timestamp: new Date()
    }).catch(console.error);
  });
}
```

## 🚀 Deployment

### 1. Prepare for Production
```bash
# Update .env for production
MPESA_ENVIRONMENT=production
MPESA_CONSUMER_KEY=your_production_consumer_key
MPESA_CONSUMER_SECRET=your_production_consumer_secret
MPESA_BUSINESS_SHORTCODE=your_business_shortcode
MPESA_PASSKEY=your_production_passkey
MPESA_CALLBACK_URL=https://your-domain.com/api/v1/mpesa/callback
NODE_ENV=production
```

### 2. PM2 Setup (Production Process Manager)
```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start server.js --name "mpesa-backend"

# Save process list
pm2 save

# Setup startup script
pm2 startup

# Monitor application
pm2 monit

# View logs
pm2 logs mpesa-backend
```

### 3. Nginx Configuration (Reverse Proxy)
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 4. SSL Certificate (HTTPS)
```bash
# Using Let's Encrypt with Certbot
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## 📈 Monitoring

### Health Check Endpoint
```bash
curl http://your-domain.com/api/health
```

### Logging
Logs are output to console. For production, consider:
- Winston or Morgan for structured logging
- Log aggregation services (Loggly, Papertrail)
- Application Performance Monitoring (APM)

## 🔒 Security Considerations

1. **Environment Variables**: Never commit `.env` to version control
2. **Input Validation**: All user inputs are validated
3. **Rate Limiting**: Built-in protection against abuse
4. **HTTPS**: Required for production (M-Pesa callbacks require HTTPS)
5. **CORS**: Configured to allow specific origins only
6. **Database**: MongoDB Atlas with IP whitelisting

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

MIT License - see LICENSE file for details.

## 🆘 Support

For issues:
1. Check the error logs in your server console
2. Verify all environment variables are set
3. Test with sandbox credentials first
4. Check M-Pesa Daraja portal for app status

## 📞 Contact

For questions or support, please open an issue in the repository.

---

**Happy Coding!** 💰📱🚀