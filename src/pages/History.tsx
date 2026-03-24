import { Calendar, IndianRupee, Star } from 'lucide-react';
import { useEffect, useState } from "react";
import { getRentals } from "../db";

const History: React.FC = () => {
  const [transactions, setTransactions] = useState<any[]>([]);
  useEffect(() => {
  getRentals().then(setTransactions);
}, []);

  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);

  const handleRate = (transactionId: string) => {
    setSelectedTransaction(transactionId);
    setShowRatingModal(true);
  };

  const handleSubmitRating = () => {
    if (selectedTransaction && rating > 0) {
      setTransactions(transactions.map((t) =>
        t.id === selectedTransaction
          ? { ...t, rated: true, rating }
          : t
      ));
      setShowRatingModal(false);
      setRating(0);
      setSelectedTransaction(null);
      alert('Rating submitted successfully!');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Transaction History</h1>
          <p className="text-gray-600">View your past rentals and rate your experiences</p>
        </div>

        <div className="space-y-4">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition"
            >
              <div className="flex flex-col sm:flex-row">
                <div className="sm:w-48 h-48 sm:h-auto">
                  <img
                    src={transaction.itemImage}
                    alt={transaction.itemName}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        {transaction.itemName}
                      </h3>
                      <p className="text-gray-600">Rented from {transaction.ownerName}</p>
                    </div>

                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">₹{transaction.totalPrice}</p>
                      <p className="text-sm text-gray-500">{transaction.duration} day{transaction.duration > 1 ? 's' : ''}</p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Calendar className="w-5 h-5" />
                      <div>
                        <p className="text-xs text-gray-500">Rental Period</p>
                        <p className="font-semibold text-gray-900">
                          {transaction.startDate} to {transaction.endDate}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 text-gray-600">
                      <IndianRupee className="w-5 h-5" />
                      <div>
                        <p className="text-xs text-gray-500">Total Paid</p>
                        <p className="font-semibold text-gray-900">₹{transaction.totalPrice}</p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    {transaction.rated ? (
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-600">Your rating:</span>
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-5 h-5 ${
                                star <= (transaction.rating || 0)
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleRate(transaction.id)}
                        className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                      >
                        <Star className="w-5 h-5" />
                        <span>Rate this rental</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {transactions.length === 0 && (
            <div className="bg-white rounded-xl shadow-md p-12 text-center">
              <p className="text-gray-500 text-lg">No transaction history yet</p>
              <p className="text-gray-400 mt-2">Start renting items to see your history here</p>
            </div>
          )}
        </div>
      </div>

      {showRatingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Rate Your Experience</h2>
            <p className="text-gray-600 mb-6">How was your rental experience?</p>

            <div className="flex justify-center space-x-2 mb-8">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-12 h-12 ${
                      star <= (hoveredRating || rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>

            {rating > 0 && (
              <p className="text-center text-gray-600 mb-6">
                {rating === 1 && 'Poor'}
                {rating === 2 && 'Fair'}
                {rating === 3 && 'Good'}
                {rating === 4 && 'Very Good'}
                {rating === 5 && 'Excellent'}
              </p>
            )}

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowRatingModal(false);
                  setRating(0);
                  setSelectedTransaction(null);
                }}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitRating}
                disabled={rating === 0}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Submit Rating
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;
