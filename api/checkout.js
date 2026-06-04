const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const PRODUCTS = {
  bundle:      { name: 'All Vendor Bundle',        amount: 5000 },
  jewelry:     { name: 'Jewelry Vendor',            amount: 2000 },
  watch:       { name: 'Moissanite Watch Vendor',   amount: 2000 },
  shoes:       { name: 'Shoe Vendor',               amount: 2000 },
  clothing:    { name: 'Clothing Vendor',            amount: 2000 },
  supplement:  { name: 'Supplement Vendor',          amount: 2000 },
  glasses:     { name: 'Glasses Vendor',            amount: 2000 },
  cologne:     { name: 'Cologne Vendor',            amount: 2000 },
  labubu:      { name: 'Labubu Vendor (Scannable)', amount: 2000 },
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { product } = req.body;
  const item = PRODUCTS[product];

  if (!item) {
    return res.status(400).json({ error: 'Invalid product' });
  }

  const origin = req.headers.origin || `https://${req.headers.host}`;

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.name,
            description: 'Instant delivery to your email after purchase',
          },
          unit_amount: item.amount,
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${origin}/success.html?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/`,
    metadata: { product },
  });

  res.status(200).json({ url: session.url });
};
