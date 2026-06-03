import React from "react";

export default function SearchBar({ query, setQuery, category, setCategory }) {
  return (
    <div className="topbar">
      <input
        className="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search fruits, veggies, eggs..."
      />
      <select
        className="select"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        <option value="">All</option>
        <option value="Vegetables">Vegetables</option>
        <option value="Fruits">Fruits</option>
        <option value="Eggs">Eggs</option>
        <option value="Dairy">Dairy</option>
        <option value="Grains">Grains</option>
      </select>
    </div>
  );
}
