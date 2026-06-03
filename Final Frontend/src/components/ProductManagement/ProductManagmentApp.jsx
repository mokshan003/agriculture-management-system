import React, { useEffect, useState } from "react";
import ProductTable from "./ProductTable";
import { DeleteProductById, GetAllProducts } from "../../api";
import AddProduct from "./AddProduct";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function ProductManagmentApp() {
  const [showModel, setShowmodel] = useState(false);
  const [updateProductObj, setUpdateProductObj] = useState(null);
  const [productData, setProductData] = useState({
    products: [],
    pagination: {
      totalProducts: 0,
      currentPage: 1,
      totalpages: 1,
      pageSize: 5,
    },
  });

  const notify = (message, type) => {
    type === "success" ? toast.success(message) : toast.error(message);
  };

  const fetchProducts = async (search = "", page = 1, limit = 5) => {
    try {
      const data = await GetAllProducts(search, page, limit);
      setProductData(data);
    } catch (err) {
      console.log("Error", err);
      notify("Failed to fetch products", "error");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleAddProduct = () => setShowmodel(true);

  const handleUpdateProduct = (proObj) => {
    setUpdateProductObj(proObj);
    setShowmodel(true);
  };

  const handleDeleteProduct = async (pro) => {
    try {
      const response = await DeleteProductById(pro._id);
      if (response && response.success === true) {
        notify(response.message || "Product deleted successfully", "success");
        await fetchProducts();
      } else {
        notify(response?.message || "Delete failed", "error");
      }
    } catch (err) {
      console.error("Error in delete:", err);
      notify("Delete failed", "error");
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value;
    fetchProducts(term);
  };

  return (
    <div className="flex flex-col justify-start items-center w-full min-h-screen bg-gray-50 p-6">
      {/* <h1 className="text-3xl font-semibold text-green-700 mb-6">
        🌱 Agro Stock Manager
      </h1> */}

      <div className="w-full flex justify-center">
        <div className="w-full bg-white shadow-md rounded-2xl border border-gray-200 p-6 md:w-4/5">
          <div className="flex flex-col md:flex-row justify-between items-center mb-5 gap-3">
            <button
              onClick={handleAddProduct}
              className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg font-medium flex items-center gap-2 transition"
            >
              <i className="bi bi-plus-circle"></i> Add Product
            </button>

            <input
              onChange={handleSearch}
              type="text"
              placeholder="🔍 Search Agri Items"
              className="w-full md:w-1/2 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-400 outline-none"
            />
          </div>

          <ProductTable
            handleUpdateProduct={handleUpdateProduct}
            fetchProducts={fetchProducts}
            products={productData.products}
            pagination={productData.pagination}
            handleDeleteProduct={handleDeleteProduct}
          />

          <AddProduct
            updateProductObj={updateProductObj}
            fetchProducts={fetchProducts}
            showModel={showModel}
            setShowmodel={setShowmodel}
          />
        </div>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
      />
    </div>
  );
}

export default ProductManagmentApp;
