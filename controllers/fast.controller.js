import axios from "axios";

const fastTest = async (req, res) => {
  try {
    const { phone } = req.body;

    // Validate phone number format
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ message: "Invalid phone number" });
    }

    const response = await axios.post(
      'https://www.fast2sms.com/dev/bulkV2',
      {
        route: 'q',
        message: "This is a test message from localhost",
        language: 'english',
        numbers: phone,
      },
      {
        headers: {
          authorization: 'kqZ3VP6uNhmsU9IFb4oJ2wAjQn0CdDt1LHaRvfzKGW85ipOEcT01LfF2iAy46ZakjzMhHw7vOQPINtX8',
          'Content-Type': 'application/json',
        },
      }
    );

    // Forward Fast2SMS response if needed
    return res.status(200).json({
      message: "Message sent successfully",
      data: response.data
    });

  } catch (error) {
    const errData = error.response?.data || error.message;
    console.error("Fast2SMS error:", errData);
    return res.status(500).json({
      message: "Failed to send message",
      error: errData
    });
  }
};

export { fastTest };
