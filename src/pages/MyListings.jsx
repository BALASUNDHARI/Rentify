import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Check, IndianRupee, MessageCircle, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { createSocket } from '../lib/socket';

const MyListings = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [requests, setRequests] = useState([]);
  const [messages, setMessages] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    category: 'Electronics',
    pricePerDay: '',
    image: '',
  });

  useEffect(() => {
    if (!user) return;

    api.getItems().then(setItems);
    api.getRentals().then((data) => {
      setRequests(data.filter((request) => request.ownerId === user.id));
    });
    api.getOwnerMessages(user.id).then(setMessages);

    const socket = createSocket();
    socket.emit('owner:join', user.id);
    socket.on('chat:message', (message) => {
      setMessages((currentMessages) => [message, ...currentMessages]);
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const myItems = items.filter((item) => item.ownerId === user?.id);
  const latestMessages = useMemo(() => {
    const grouped = new Map();

    messages.forEach((message) => {
      const threadKey = `${message.itemId}-${message.renterId}`;
      if (!grouped.has(threadKey)) {
        grouped.set(threadKey, message);
      }
    });

    return Array.from(grouped.values());
  }, [messages]);

  const handleApprove = async (requestId) => {
    await api.deleteRental(requestId);
    setRequests((currentRequests) => currentRequests.filter((request) => request.id !== requestId));
    alert('Rental request approved');
  };

  const handleReject = async (requestId) => {
    await api.deleteRental(requestId);
    setRequests((currentRequests) => currentRequests.filter((request) => request.id !== requestId));
    alert('Rental request rejected');
  };

  const handleAddItem = async () => {
    if (!newItem.name || !newItem.pricePerDay || !user) {
      alert('Fill required fields');
      return;
    }

    await api.addItem({
      title: newItem.name,
      description: newItem.description,
      price: Number(newItem.pricePerDay),
      image: newItem.image,
      category: newItem.category,
      ownerId: user.id,
      ownerName: user.email,
      ownerEmail: user.email,
      available: true,
    });

    setShowAddModal(false);
    setNewItem({
      name: '',
      description: '',
      category: 'Electronics',
      pricePerDay: '',
      image: '',
    });

    const refreshedItems = await api.getItems();
    setItems(refreshedItems);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Listings</h1>
          <p className="text-gray-600">Manage your items and rental requests</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Your Items ({myItems.length})</h2>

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
                        src={item.image || 'https://via.placeholder.com/300'}
                        className="w-full h-full object-cover"
                      />

                      <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full shadow-md">
                        <span className="text-blue-600 font-bold">Rs.{item.price}/day</span>
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
                        {item.title}
                      </h3>

                      <div className="flex items-center justify-between">
                        <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                          {item.category || 'Item'}
                        </span>

                        <span className="text-xs text-green-600 font-semibold">Available</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Rental Requests ({requests.filter((request) => request.status === 'pending').length})
              </h2>

              <div className="space-y-4">
                {requests.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No rental requests yet</p>
                ) : (
                  requests.map((request) => (
                    <div
                      key={request.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                    >
                      <div className="flex items-center space-x-3 mb-3">
                        <img
                          src={request.renterAvatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-semibold text-gray-900">{request.renterName}</p>
                          <p className="text-xs text-gray-500">wants to rent</p>
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-3 mb-3">
                        <p className="font-semibold text-gray-900 mb-2">{request.itemName}</p>

                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {request.startDate} to {request.endDate}
                            </span>
                          </div>

                          <div className="flex items-center space-x-2">
                            <IndianRupee className="w-4 h-4" />
                            <span className="font-semibold text-blue-600">Rs.{request.totalPrice}</span>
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

            <div className="bg-white rounded-xl shadow-md p-6 mt-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Owner Inbox ({latestMessages.length})
              </h2>

              <div className="space-y-4">
                {latestMessages.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No chat messages yet</p>
                ) : (
                  latestMessages.map((chat) => (
                    <div
                      key={chat.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center">
                            <MessageCircle className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{chat.renterName}</p>
                            <p className="text-xs text-gray-500">{chat.renterEmail}</p>
                          </div>
                        </div>

                        <span className="text-xs text-gray-400">
                          {new Date(chat.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="font-semibold text-gray-900 mb-1">{chat.itemName}</p>
                        <p className="text-sm text-gray-600">{chat.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New Item</h2>

            <div className="space-y-4">
              <input
                placeholder="Item Name"
                value={newItem.name}
                onChange={(event) => setNewItem({ ...newItem, name: event.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />

              <textarea
                placeholder="Description"
                value={newItem.description}
                onChange={(event) => setNewItem({ ...newItem, description: event.target.value })}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <select
                  value={newItem.category}
                  onChange={(event) => setNewItem({ ...newItem, category: event.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                >
                  <option>Electronics</option>
                  <option>Furniture</option>
                  <option>Home Appliances</option>
                  <option>Tools & Equipment</option>
                  <option>Books</option>
                  <option>Sports & Fitness</option>
                  <option>Vehicles</option>
                  <option>Photography & Cameras</option>
                  <option>Gaming</option>
                  <option>Musical Instruments</option>
                  <option>Outdoor & Camping</option>
                  <option>Kids & Toys</option>
                  <option>Office Supplies</option>
                  <option>Other</option>
                </select>

                <input
                  placeholder="Price per day"
                  value={newItem.pricePerDay}
                  onChange={(event) => setNewItem({ ...newItem, pricePerDay: event.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
              </div>

              <input
                placeholder="Image URL"
                value={newItem.image}
                onChange={(event) => setNewItem({ ...newItem, image: event.target.value })}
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
