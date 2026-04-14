const BASE_URL = "https://sentra-anur.onrender.com";

export const sendMessage = async (payload) => {
  const res = await fetch(`${BASE_URL}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return res.json();
};

export const getChats = async (userId) => {
  const res = await fetch(`${BASE_URL}/get-chats/${userId}`);
  return res.json();
};
