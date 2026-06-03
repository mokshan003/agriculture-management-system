import { Link } from 'react-router-dom';

const Cancel = () => {
  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Payment Cancelled</h2>
      <p>Your payment was not completed. Please try again.</p>
      <Link to="/cart" className="text-blue-500 underline">
        Back to Cart
      </Link>
    </div>
  );
};

export default Cancel;