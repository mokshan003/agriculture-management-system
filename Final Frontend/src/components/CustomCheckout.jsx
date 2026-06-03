import { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import API from '../services/api';
import { toast } from 'react-toastify';

const CustomCheckout = ({ total, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!stripe || !elements) {
      toast.error('Stripe.js hasn\'t loaded yet.');
      setLoading(false);
      return;
    }

    try {
      // Create Payment Intent
      const response = await API.post('/payments/create-payment-intent');
      const { clientSecret } = response.data;

      // Confirm payment
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
        },
      });

      if (result.error) {
        setError(result.error.message);
        toast.error(result.error.message);
      } else {
        toast.success('Payment successful!');
        onSuccess(); // Trigger redirect and cart refresh
      }
    } catch (err) {
      setError(err.message);
      toast.error('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="border rounded-lg p-4 bg-white shadow-md">
        <label className="block text-sm font-medium text-gray-700 mb-2">Card Details</label>
        <CardElement
          options={{
            style: {
              base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': { color: '#aab7c4' },
              },
              invalid: { color: '#9e2146' },
            },
          }}
          className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      {error && <p className="text-red-500 text-sm bg-red-100 p-2 rounded">{error}</p>}
      <button
        type="submit"
        disabled={!stripe || loading}
        className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg w-full transition disabled:opacity-50"
      >
        {loading ? 'Processing...' : `Pay $${total}`}
      </button>
    </form>
  );
};

export default CustomCheckout;