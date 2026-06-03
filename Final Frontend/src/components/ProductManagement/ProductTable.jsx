import React, { useState } from "react";
import { Link } from "react-router-dom";
import ProductDetails from "./ProductDetails";

function ProductTable({
  products,
  pagination,
  fetchProducts,
  handleUpdateProduct,
  handleDeleteProduct,
}) {
  const headers = [
    "Name",
    "Product ID",
    "Category",
    "Quantity",
    "Price",
    "Manufacturer",
    "Expiry Date",
    "Status",
    "Description",
    "Actions",
  ];

  const { currentPage = 1, totalPages = 1 } = pagination || {};
  const [selectedProductId, setSelectedProductId] = useState(null);

  const TableRow = (product) => {
    return (
      <tr className="hover:bg-gray-100 transition-colors border-b">
        <td key={product._id} onClick={() => setSelectedProductId(product._id)} className="px-4 py-2 text-green-700 font-medium">
          <Link
            className="hover:underline text-blue-600"
          >
            {product.name}
          </Link>
        </td>
        <td className="px-4 py-2">{product.productid}</td>
        <td className="px-4 py-2">{product.category}</td>
        <td className="px-4 py-2">{product.qty}</td>
        <td className="px-4 py-2">${product.price}</td>
        <td className="px-4 py-2">{product.manufacturer}</td>
        <td className="px-4 py-2">{product.expiryDate}</td>
        <td className="px-4 py-2">{product.status}</td>
        <td className="px-4 py-2 truncate max-w-xs">{product.description}</td>
        <td className="px-4 py-2 flex flex-wrap gap-2">
          <button
            onClick={() => handleUpdateProduct(product)}
            className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 text-sm rounded-md transition"
          >
            Update
          </button>
          <button
            onClick={() => handleDeleteProduct(product)}
            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 text-sm rounded-md transition"
          >
            Delete
          </button>
        </td>
      </tr>
    );
  };

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  const handlePagination = (page) => {
    fetchProducts("", page, 5);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) handlePagination(currentPage + 1);
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) handlePagination(currentPage - 1);
  };

  return (
    <div className="overflow-x-auto rounded-lg shadow border border-gray-200">
      <table className="min-w-full bg-white border-collapse">
        <thead className="bg-green-600 text-white">
          <tr>
            {headers.map((header, index) => (
              <th
                key={index}
                className="px-4 py-3 text-left text-sm font-semibold"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        {/* <tbody>
          {products.length > 0 ? (
            products.map((product) => (
              <TableRow key={product._id} {...product} />
            ))
          ) : (
            <tr>
              <td
                colSpan={headers.length}
                className="text-center py-6 text-gray-500"
              >
                No products available.
              </td>
            </tr>
          )}
        </tbody> */}
        <tbody>
          {Array.isArray(products) && products.length > 0 ? (
            products.map((product) => (
              <TableRow key={product._id} {...product} />
            ))
          ) : (
            <tr>
              <td colSpan={10} className="text-center text-muted">
                No products found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="flex flex-col md:flex-row justify-between items-center p-4 gap-3">
        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-sm font-medium">
          Page {currentPage} of {totalPages}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handlePreviousPage}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded-md border text-sm transition ${
              currentPage === 1
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "border-green-600 text-green-700 hover:bg-green-50"
            }`}
          >
            Previous
          </button>

          {pageNumbers.map((page) => (
            <button
              key={page}
              onClick={() => handlePagination(page)}
              className={`px-3 py-1 rounded-md border text-sm transition ${
                currentPage === page
                  ? "bg-green-600 text-white border-green-600"
                  : "border-gray-300 text-gray-700 hover:bg-green-50"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            className={`px-3 py-1 rounded-md border text-sm transition ${
              currentPage === totalPages
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "border-green-600 text-green-700 hover:bg-green-50"
            }`}
          >
            Next
          </button>
        </div>
      </div>
      {selectedProductId && (
        <ProductDetails
          id={selectedProductId}
          onClose={() => setSelectedProductId(null)}
        />
      )}
    </div>
  );
}

export default ProductTable;
