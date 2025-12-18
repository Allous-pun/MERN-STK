const validateSTKPush = (req, res, next) => {
  const { phoneNumber, amount } = req.body;

  // Phone number validation (Kenyan format)
  const phoneRegex = /^(?:254|\+254|0)?(7\d{8})$/;
  
  if (!phoneNumber || !phoneRegex.test(phoneNumber.replace(/\s+/g, ''))) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid Kenyan phone number'
    });
  }

  // Amount validation
  if (!amount || isNaN(amount) || amount < 1 || amount > 150000) {
    return res.status(400).json({
      success: false,
      message: 'Amount must be a number between KES 1 and KES 150,000'
    });
  }

  next();
};

module.exports = { validateSTKPush };