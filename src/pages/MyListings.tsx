import React, { useState, useEffect } from 'react';
import { Plus, Calendar, IndianRupee, Check, X } from 'lucide-react';
import { getItems, addItem } from "../db";
import { getRentals } from "../db";
import { getAuth } from "firebase/auth";
import { deleteRental } from "../db";

const MyListings: React.FC = () => {

  const [items, setItems] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    category: 'Electronics',
    pricePerDay: '',
    image: '',
  });


// ✅ FIRST define user
const auth = getAuth();
const user = auth.currentUser;

// ✅ THEN use it
useEffect(() => {
  if (!user) return; // safety

  getItems().then(setItems);

  getRentals().then((data) => {
    const myRequests = data.filter(
      (r) => r?.ownerId && r.ownerId === user.uid
    );
    setRequests(myRequests);
  });

}, [user]);

  const myItems = items.filter((item) => item.ownerId === user?.uid);
  
  const handleApprove = async (requestId: string) => {
  await deleteRental(requestId);
  setRequests(prev => prev.filter(req => req.id !== requestId));
  alert("Rental request approved!");
};

const handleReject = async (requestId: string) => {
  await deleteRental(requestId);
  setRequests(prev => prev.filter(req => req.id !== requestId));
  alert("Rental request rejected!");
};


  const handleAddItem = async () => {
    if (!newItem.name || !newItem.pricePerDay) {
      alert("Fill required fields");
      return;
    }

    

    await addItem({
      title: newItem.name,
      description: newItem.description,
      price: parseInt(newItem.pricePerDay),
      image: newItem.image,
      category: newItem.category,
      ownerId: user?.uid,
      ownerName: user?.email || "User",
      available: true
    });

    alert("Item added!");

    setShowAddModal(false);
    getItems().then(setItems);

    setNewItem({
      name: '',
      description: '',
      category: 'Electronics',
      pricePerDay: '',
      image: '',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Listings</h1>
          <p className="text-gray-600">Manage your items and rental requests</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">

          {/* LEFT - ITEMS */}
          <div className="lg:col-span-2">

            <div className="bg-white rounded-xl shadow-md p-6 mb-8">

              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Your Items ({myItems.length})
                </h2>

                <button
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  <Plus className="w-5 h-5" />
                  <span>Add Item</span>
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">

                {myItems.map((item) => (
                  <div
                    key={item.id}
                    className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition"
                  >

                    <div className="relative h-40">
                      <img
                        src={item.image || "https://via.placeholder.com/300"}
                        className="w-full h-full object-cover"
                      />

                      {/* PRICE BADGE */}
                      <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full shadow-md">
                        <span className="text-blue-600 font-bold">
                          ₹{item.price}/day
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
                        {item.title}
                      </h3>

                      <div className="flex items-center justify-between">
                        <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                          {item.category || "Item"}
                        </span>

                        <span className="text-xs text-green-600 font-semibold">
                          Available
                        </span>
                      </div>
                    </div>

                  </div>
                ))}

              </div>

            </div>

          </div>

          {/* RIGHT - REQUESTS */}
          <div>

            <div className="bg-white rounded-xl shadow-md p-6">

              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Rental Requests ({requests.filter((r) => r.status === 'pending').length})
              </h2>

              <div className="space-y-4">

                {requests.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No rental requests yet
                  </p>
                ) : (
                  requests.map((request) => (
                    <div
                      key={request.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                    >

                      <div className="flex items-center space-x-3 mb-3">
                        <img
                          src={request.renterAvatar}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-semibold text-gray-900">
                            {request.renterName}
                          </p>
                          <p className="text-xs text-gray-500">
                            wants to rent
                          </p>
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-3 mb-3">
                        <p className="font-semibold text-gray-900 mb-2">
                          {request.itemName}
                        </p>

                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {request.startDate} to {request.endDate}
                            </span>
                          </div>

                          <div className="flex items-center space-x-2">
                            <IndianRupee className="w-4 h-4" />
                            <span className="font-semibold text-blue-600">
                              ₹{request.totalPrice}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        <button
                        onClick={() => handleApprove(request.id)}
                        className="flex-1 flex items-center justify-center space-x-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition text-sm font-semibold"
                        >
                          <Check className="w-4 h-4" />
                          <span>Approve</span>
                        </button>

                        <button 
                          onClick={() => handleReject(request.id)}
                          className="flex-1 flex items-center justify-center space-x-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition text-sm font-semibold"
                        >
                          <X className="w-4 h-4" />
                          <span>Reject</span>
                        </button>
                      </div>

                    </div>
                  ))
                )}

              </div>

            </div>

          </div>
        </div>
      </div>

      {/* ADD ITEM MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl max-w-2xl w-full p-6">

            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Add New Item
            </h2>

            <div className="space-y-4">

              <input
                placeholder="Item Name"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />

              <textarea
                placeholder="Description"
                value={newItem.description}
                onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
              />

              <div className="grid sm:grid-cols-2 gap-4">

                <select
                  value={newItem.category}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                >
                  <option>Electronics</option>
                  <option>Sports</option>
                  <option>Books</option>
                  <option>Tools</option>
                </select>

                <input
                  placeholder="Price per day"
                  value={newItem.pricePerDay}
                  onChange={(e) => setNewItem({ ...newItem, pricePerDay: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />

              </div>

              <input
                placeholder="Image URL"
                value={newItem.image}
                onChange={(e) => setNewItem({ ...newItem, image: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
              />

            </div>

            <div className="flex space-x-3 mt-6">

              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg"
              >
                Cancel
              </button>

              <button
                onClick={handleAddItem}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg"
              >
                Add Item
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default MyListings;