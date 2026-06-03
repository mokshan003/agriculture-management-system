import { useDispatch } from "react-redux";
import { addToCart } from "../features/cartSlice";
import { useState } from "react";
import { Leaf } from "lucide-react"; // 🌿 Leaf icon

const ProductItem = ({ product }) => {
  const dispatch = useDispatch();
  const [showModal, setShowModal] = useState(false);

  const handleAddToCart = () => {
    dispatch(addToCart({ productId: product._id, quantity: 1 }));
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <>
      {/* Product Card */}
      <div className="border border-green-200 rounded-2xl shadow-sm p-4 flex flex-col bg-gradient-to-b from-green-50 to-white hover:shadow-lg transition duration-300 ease-in-out">
        {/* Top Section */}
        <div className="flex flex-col flex-grow justify-between">
          <div>
            {/* Product Name + Icon */}
            <div className="flex items-center justify-center mb-2">
              <Leaf className="text-green-600 w-5 h-5 mr-2" />
              <h3 className="text-lg font-semibold text-green-800 text-center">
                {product.name}
              </h3>
            </div>

            {/* Product Image */}
            <div className="flex justify-center mb-3">
              <img
                src={product.productimage}
                alt={product.name}
                className="w-40 h-40 object-cover rounded-lg border border-green-100"
              />
            </div>

            {/* Product Info */}
            <p className="text-gray-800 font-bold text-center mb-1">
              Rs. {product.price.toFixed(2)}
            </p>
            <p className="text-sm text-gray-600 text-center mb-2">
              Category: {product.category}
            </p>

            <div className="text-sm text-gray-700 space-y-1 mb-3">
              <p>
                <span className="font-medium text-green-700">Manufacture:</span>{" "}
                {formatDate(product.manufacturer)}
              </p>
              <p>
                <span className="font-medium text-green-700">Expiry:</span>{" "}
                {formatDate(product.expiryDate)}
              </p>
              <p>
                <span className="font-medium text-green-700">Quantity:</span>{" "}
                {product.qty}
              </p>
              <p>
                <span className="font-medium text-green-700">Status:</span>{" "}
                <span
                  className={`font-semibold ${
                    product.status === "In Stock"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {product.status}
                </span>
              </p>
            </div>

            {/* Description (Flexible height) */}
            <p className="text-sm text-gray-500 text-center line-clamp-3">
              {product.description}
            </p>
          </div>

          {/* Buttons (Stick to bottom) */}
          <div className="mt-4 flex flex-col sm:flex-row gap-2">
            <button
              onClick={() => setShowModal(true)}
              className="border border-green-600 text-green-700 px-4 py-2 rounded-lg font-medium hover:bg-green-100 transition w-full"
            >
              View Details
            </button>
            <button
              onClick={handleAddToCart}
              className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition w-full"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-3xl mx-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-green-700 text-white px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold flex items-center">
                <Leaf className="w-5 h-5 mr-2" /> {product.name}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-white text-2xl font-bold hover:text-gray-200"
              >
                ×
              </button>
            </div>

            {/* Body */}
            <div className="p-6 flex flex-col md:flex-row gap-6">
              <img
                src={product.productimage}
                alt={product.name}
                className="w-full md:w-1/3 h-60 object-cover rounded-lg border border-green-100 shadow-sm"
              />

              <div className="md:w-2/3 space-y-2 text-gray-700">
                <p>
                  <span className="font-semibold text-green-700">Product ID:</span>{" "}
                  {product.productid}
                </p>
                <p>
                  <span className="font-semibold text-green-700">Category:</span>{" "}
                  {product.category}
                </p>
                <p>
                  <span className="font-semibold text-green-700">Manufacture Date:</span>{" "}
                  {formatDate(product.manufacturer)}
                </p>
                <p>
                  <span className="font-semibold text-green-700">Expiry Date:</span>{" "}
                  {formatDate(product.expiryDate)}
                </p>
                <p>
                  <span className="font-semibold text-green-700">Quantity:</span>{" "}
                  {product.qty}
                </p>
                <p>
                  <span className="font-semibold text-green-700">Price:</span>{" "}
                  <span className="text-green-600 font-medium">
                    Rs. {product.price.toFixed(2)}
                  </span>
                </p>
                <p>
                  <span className="font-semibold text-green-700">Status:</span>{" "}
                  <span
                    className={`font-semibold ${
                      product.status === "In Stock"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {product.status}
                  </span>
                </p>
                <p>
                  <span className="font-semibold text-green-700">Description:</span>{" "}
                  {product.description}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end px-6 pb-6">
              <button
                onClick={() => setShowModal(false)}
                className="bg-green-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-green-700 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductItem;
