import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import emailjs from 'emailjs-com';
import {
  ArrowLeft,
  Calendar,
  CheckCircle,
  MapPin,
  MessageCircle,
  Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

const ItemDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [showRentModal, setShowRentModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [message, setMessage] = useState('');

  const emailJsServiceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const emailJsTemplateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const emailJsPublicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  useEffect(() => {
    api.getItems().then((items) => {
      setItem(items.find((entry) => entry.id === id) || null);
    });
  }, [id]);

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-xl">Item not found</p>
      </div>
    );
  }

  const calculateTotal = () => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24));
    return days > 0 ? days * item.price : 0;
  };

  const handleRentNow = async () => {
    if (!user) {
      alert('Please login first');
      return;
    }

    const days = Math.ceil(
      (new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 3600 * 24)
    );

    if (days <= 0) {
      alert('Invalid dates');
      return;
    }

    await api.addRental({
      itemId: item.id,
      itemName: item.title,
      itemImage: item.image,
      ownerId: item.ownerId,
      ownerName: item.ownerName || 'User',
      ownerEmail: item.ownerEmail || item.ownerName || '',
      renterId: user.id,
      renterName: user.email,
      renterEmail: user.email,
      startDate,
      endDate,
      duration: days,
      totalPrice: days * item.price,
      status: 'pending',
      rated: false,
    });

    alert('Rental request sent');
    setShowRentModal(false);
    setStartDate('');
    setEndDate('');
  };

  const handleSendMessage = async () => {
    const trimmedMessage = message.trim();
    const ownerEmail = item.ownerEmail || item.ownerName;

    if (!user) {
      alert('Please login first');
      return;
    }

    if (!trimmedMessage) {
      return;
    }

    if (!ownerEmail || !String(ownerEmail).includes('@')) {
      alert('Owner email is not available for this listing');
      return;
    }

    await api.addChatMessage({
      itemId: item.id,
      itemName: item.title,
      itemImage: item.image,
      ownerId: item.ownerId,
      ownerEmail,
      ownerName: item.ownerName || ownerEmail,
      senderId: user.id,
      senderEmail: user.email,
      senderName: user.email,
      renterId: user.id,
      renterEmail: user.email,
      renterName: user.email,
      message: trimmedMessage,
      createdAt: new Date().toISOString(),
    });

    if (emailJsServiceId && emailJsTemplateId && emailJsPublicKey) {
      await emailjs.send(
        emailJsServiceId,
        emailJsTemplateId,
        {
          to_email: ownerEmail,
          to_name: item.ownerName || ownerEmail,
          from_email: user.email,
          from_name: user.email,
          item_name: item.title,
          message: trimmedMessage,
        },
        emailJsPublicKey
      );
    }

    setShowChatModal(false);
    setMessage('');
    alert(
      emailJsServiceId && emailJsTemplateId && emailJsPublicKey
        ? 'Message sent to the owner'
        : 'Message saved. Add EmailJS env vars to send owner emails too.'
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Home</span>
        </button>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="relative h-96 md:h-full">
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover"
                onError={(event) => {
                  event.currentTarget.src = 'https://picsum.photos/300';
                }}
              />
            </div>

            <div className="p-8">
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h1 className="text-3xl font-bold text-gray-900">{item.title}</h1>
                  <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                    {item.category || 'Item'}
                  </span>
                </div>

                <div className="flex items-center space-x-2 mb-4">
                  <img
                    src={item.ownerAvatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                    alt={item.ownerName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-gray-900">{item.ownerName || 'User'}</p>
                    <p className="text-sm text-gray-500">Item Owner</p>
                  </div>
                </div>

                <div className="bg-blue-50 rounded-xl p-4 mb-6">
                  <p className="text-3xl font-bold text-blue-600">
                    Rs.{item.price}
                    <span className="text-lg text-gray-600 font-normal">/day</span>
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-3">Description</h2>
                <p className="text-gray-600 leading-relaxed">{item.description || 'No description'}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center space-x-3 bg-gray-50 p-3 rounded-lg">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-xs text-gray-500">Availability</p>
                    <p className="font-semibold text-gray-900">Available Now</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 bg-gray-50 p-3 rounded-lg">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-xs text-gray-500">Location</p>
                    <p className="font-semibold text-gray-900">Nearby</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 bg-gray-50 p-3 rounded-lg">
                  <Shield className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-xs text-gray-500">Condition</p>
                    <p className="font-semibold text-gray-900">Excellent</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 bg-gray-50 p-3 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-xs text-gray-500">Status</p>
                    <p className="font-semibold text-green-600">Verified</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => setShowRentModal(true)}
                  className="w-full bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 transition shadow-md hover:shadow-lg"
                >
                  Rent Now
                </button>

                <button
                  onClick={() => setShowChatModal(true)}
                  className="w-full border-2 border-blue-600 text-blue-600 py-4 rounded-xl font-semibold hover:bg-blue-50 transition flex items-center justify-center space-x-2"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Chat with Owner</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showRentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Rent {item.title}</h2>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {calculateTotal() > 0 && (
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Total Cost</p>
                  <p className="text-2xl font-bold text-blue-600">Rs.{calculateTotal()}</p>
                </div>
              )}
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowRentModal(false)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg"
              >
                Cancel
              </button>

              <button
                onClick={handleRentNow}
                disabled={calculateTotal() <= 0}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg disabled:bg-gray-300"
              >
                Confirm Request
              </button>
            </div>
          </div>
        </div>
      )}

      {showChatModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Send Message</h2>

            <div className="flex items-center space-x-3 mb-4 p-3 bg-gray-50 rounded-lg">
              <img
                src={item.ownerAvatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                className="w-10 h-10 rounded-full"
              />
              <div>
                <p className="font-semibold">{item.ownerName || 'User'}</p>
                <p className="text-sm text-gray-500">Owner</p>
              </div>
            </div>

            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-4"
              placeholder="Hi, I'm interested in renting this item..."
            />

            <div className="flex space-x-3">
              <button
                onClick={() => setShowChatModal(false)}
                className="flex-1 border px-4 py-3 rounded-lg"
              >
                Cancel
              </button>

              <button
                onClick={handleSendMessage}
                disabled={!message.trim()}
                className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg disabled:bg-gray-300"
              >
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemDetails;
