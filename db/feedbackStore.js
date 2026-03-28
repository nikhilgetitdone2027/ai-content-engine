let feedbackStore = {};

// 🔹 Save feedback
export const saveFeedback = (userId, data) => {
  if (!feedbackStore[userId]) {
    feedbackStore[userId] = [];
  }

  feedbackStore[userId].push(data);
};

// 🔹 Get feedback
export const getFeedback = (userId) => {
  return feedbackStore[userId] || [];
};