import React, { useEffect, useState } from "react";
import { GetProductById } from "../../api";
import { toast } from "react-toastify";

const ProductDetails = ({ id, onClose }) => {
  const [product, setProduct] = useState(null);

  const fetchProductById = async () => {
    try {
      const data = await GetProductById(id);
      setProduct(data);
    } catch (err) {
      toast.error("Failed to fetch product, try again later");
    }
  };

  useEffect(() => {
    fetchProductById();
  }, [id]);

  if (!product) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
        <div className="bg-white p-6 rounded-xl shadow-lg text-gray-600">
          Loading product...
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50"
      onClick={onClose} // close when clicking outside modal
    >
      <div
        className="bg-white rounded-2xl shadow-lg border border-gray-100 w-full max-w-3xl mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()} // prevent close on modal click
      >
        {/* Header */}
        <div className="bg-green-600 text-white px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold">Product Details</h2>
          <button
            onClick={onClose}
            className="text-white text-lg hover:text-gray-200"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Image */}
            <div className="md:w-1/3 flex justify-center">
              <img
                src={product.productimage}
                alt={product.name}
                className="rounded-xl w-full max-w-xs h-auto object-cover shadow-md"
              />
            </div>

            {/* Details */}
            <div className="md:w-2/3 space-y-2 text-gray-700">
              <h2 className="text-2xl font-bold text-green-700">
                {product.name}
              </h2>

              <p>
                <span className="font-semibold">Product ID:</span>{" "}
                {product.productid}
              </p>
              <p>
                <span className="font-semibold">Category:</span>{" "}
                {product.category}
              </p>
              <p>
                <span className="font-semibold">Quantity:</span> {product.qty}
              </p>
              <p>
                <span className="font-semibold">Price:</span>{" "}
                <span className="text-green-600 font-medium">
                  ${product.price}
                </span>
              </p>
              <p>
                <span className="font-semibold">Manufacturer:</span>{" "}
                {product.manufacturer}
              </p>
              <p>
                <span className="font-semibold">Expiry Date:</span>{" "}
                {product.expiryDate}
              </p>
              <p>
                <span className="font-semibold">Status:</span> {product.status}
              </p>
              <p>
                <span className="font-semibold">Description:</span>{" "}
                <span className="text-gray-600">{product.description}</span>
              </p>
            </div>
          </div>

          {/* Close Button */}
          <div className="flex justify-end mt-6">
            <button
              onClick={onClose}
              className="bg-green-600 text-white px-5 py-2 rounded-lg font-semibold shadow-md hover:bg-green-700 transition-all duration-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
