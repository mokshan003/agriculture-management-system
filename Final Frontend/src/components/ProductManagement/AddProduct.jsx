import React, { useEffect, useState } from "react";
import { CreateProduct, UpdateProductById } from "../../api";
import { notify } from "../../utill";

function AddProduct({ showModel, setShowmodel, fetchProducts, updateProductObj }) {
  const [product, setProduct] = useState({
    name: "",
    category: "",
    qty: "",
    price: "",
    manufacturer: "",
    expiryDate: "",
    status: "",
    description: "",
    productimage: null,
    productid: "",
  });

  const [updateMode, setUpdateMode] = useState(false);

  useEffect(() => {
    if (updateProductObj) {
      setUpdateMode(true);
      setProduct(updateProductObj);
    }
  }, [updateProductObj]);

  const resetProductStates = () => {
    setProduct({
      name: "",
      category: "",
      qty: "",
      price: "",
      manufacturer: "",
      expiryDate: "",
      status: "",
      description: "",
      productimage: null,
      productid: "",
    });
  };

  const handleModalClose = () => {
    setShowmodel(false);
    setUpdateMode(false);
    resetProductStates();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct({ ...product, [name]: value });
  };

  const handleFileChange = (e) => {
    setProduct({ ...product, productimage: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { success, message } = updateMode
        ? await UpdateProductById(product, product._id)
        : await CreateProduct(product);

      notify(message, success ? "success" : "error");
      setShowmodel(false);
      resetProductStates();
      fetchProducts();
    } catch (err) {
      notify("Failed to save product, try again later", "error");
    }
  };

  return (
    <>
      {showModel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4">
            <div className="flex justify-between items-center border-b px-6 py-4">
              <h2 className="text-xl font-semibold text-gray-800">
                {updateMode ? "Update Product" : "Add Product"}
              </h2>
              <button
                onClick={handleModalClose}
                className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
              >
                ×
              </button>
            </div>

            <div className="p-6" style={{height:"80vh"}}>
              <form onSubmit={handleSubmit} className="space-y-4" style={{overflow: "scroll", height: "100%"}}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={product.name}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border-gray-300 focus:border-green-500 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product ID
                  </label>
                  <input
                    type="text"
                    name="productid"
                    value={product.productid}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border-gray-300 focus:border-green-500 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    name="category"
                    value={product.category}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border-gray-300 focus:border-green-500 focus:ring-green-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Quantity
                    </label>
                    <input
                      type="number"
                      name="qty"
                      value={product.qty}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Price
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={product.price}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Manufacturer
                    </label>
                    <input
                      type="text"
                      name="manufacturer"
                      value={product.manufacturer}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Expiry Date
                    </label>
                    <input
                      type="date"
                      name="expiryDate"
                      value={product.expiryDate}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <input
                    type="text"
                    name="status"
                    value={product.status}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border-gray-300 focus:border-green-500 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={product.description}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border-gray-300 focus:border-green-500 focus:ring-green-500"
                    rows="3"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Image
                  </label>
                  <input
                    type="file"
                    name="productimage"
                    onChange={handleFileChange}
                    className="w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-green-500 file:text-white hover:file:bg-green-600 cursor-pointer"
                  />
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="button"
                    onClick={handleModalClose}
                    className="mr-3 px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    {updateMode ? "Update" : "Save"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default AddProduct;
