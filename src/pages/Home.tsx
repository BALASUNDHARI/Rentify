import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getItems } from "../db";
import { Search } from 'lucide-react';

const Home: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    getItems().then(setItems);
  }, []);

  const filteredItems = items.filter((item) =>
    (item.title || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">

      {/* HERO SECTION */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <h1 className="text-4xl md:text-5xl font-bold text-center mb-4">
            Rent. Share. Save.
          </h1>

          <p className="text-xl text-center text-blue-100 mb-8">
            Discover amazing items from your community
          </p>

          {/* SEARCH */}
          <div className="max-w-2xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search for cameras, bikes, books, tools..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-xl text-gray-900 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>

        </div>
      </div>

      {/* ITEMS SECTION */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            Available Items ({filteredItems.length})
          </h2>
        </div>

        {/* GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

          {filteredItems.map((item) => (
            <Link
              key={item.id}
              to={`/item/${item.id}`}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition transform hover:-translate-y-1"
            >

              {/* IMAGE */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={item.image || "https://via.placeholder.com/300"}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />

                {/* PRICE BADGE */}
                <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full shadow-md">
                  <span className="text-blue-600 font-bold">
                    ₹{item.price}/day
                  </span>
                </div>
              </div>

              {/* CONTENT */}
              <div className="p-4">

                {/* TITLE */}
                <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-1">
                  {item.title}
                </h3>

                {/* OWNER */}
                <div className="flex items-center space-x-2 mb-3">
                  <img
                    src={item.ownerAvatar || "https://cdn-icons-png.flaticon.com/512/149/149071.png"}
                    alt={item.ownerName}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span className="text-sm text-gray-600">
                    {item.ownerName || "User"}
                  </span>
                </div>

                {/* FOOTER */}
                <div className="flex items-center justify-between">

                  {item.category && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                      {item.category}
                    </span>
                  )}

                  {item.available && (
                    <span className="text-xs text-green-600 font-semibold">
                      Available
                    </span>
                  )}

                </div>

              </div>

            </Link>
          ))}
        </div>

        {/* EMPTY STATE */}
        {filteredItems.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">
              No items found matching your search.
            </p>
          </div>
        )}

      </div>
    </div>
  );
};

export default Home;