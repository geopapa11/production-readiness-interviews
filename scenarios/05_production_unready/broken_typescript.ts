import axios from 'axios';

interface PaymentResult {
    success: boolean;
    transactionId: string;
}

async function processPayment(
    orderId: string,
    amount: number,
    paymentMethodId: string,
    customerEmail: string
): Promise<PaymentResult> {
    // Call payment gateway API
    const response = await axios.post(
        'https://api.paymentgateway.com/v1/charges',
        {
            amount: Math.round(amount * 100), // Convert to cents
            currency: 'usd',
            payment_method: paymentMethodId,
            customer_email: customerEmail
        },
        {
            headers: {
                'Authorization': `Bearer ${process.env.PAYMENT_API_KEY}`
            }
        }
    );
    
    const result = response.data;
    
    // Update order status
    await prisma.order.update({
        where: { id: orderId },
        data: {
            paymentStatus: 'PAID',
            transactionId: result.id,
            paidAt: new Date()
        }
    });
    
    // Send confirmation email
    await sendEmail({
        to: customerEmail,
        subject: 'Payment Confirmation',
        body: `Your payment of $${amount} was successful!`
    });
    
    return {
        success: true,
        transactionId: result.id
    };
}
