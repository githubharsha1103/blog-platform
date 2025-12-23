import { useEffect, useState } from "react";
import { Send, MessageCircle } from "lucide-react";

function Messages({ token, currentUsername, refreshTrigger, initialUserToMessage = null }) {
  const [convos, setConvos] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  const fetchConvos = async () => {
    try {
      const res = await fetch("http://127.0.0.1:5000/messages/conversations", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      console.log("Conversations fetched:", data);
      setConvos(data.conversations || []);
      if ((data.conversations || []).length > 0 && !active) {
        setActive((data.conversations || [])[0].id);
      }
    } catch (err) {
      console.log("Could not fetch conversations", err);
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const res = await fetch(`http://127.0.0.1:5000/messages/conversations/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (err) {
      console.log("Could not fetch messages");
    }
  };

  const getUserIdByUsername = async (username) => {
    try {
      // We need to get user ID by username. For now, assume we can get it from conversations
      const convo = convos.find(c => c.username === username);
      if (convo) return convo.id;

      // If not in conversations, we need to get it from the backend
      // For simplicity, let's add a route to get user by username, or modify send to accept username
      // For now, return null and handle in sendMessage
      return null;
    } catch (err) {
      console.log("Could not get user ID");
      return null;
    }
  };

  useEffect(() => {
    if (token) fetchConvos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, refreshTrigger]);

  // Set active conversation when initialUserToMessage is provided
  useEffect(() => {
    if (initialUserToMessage) {
      const targetConvo = convos.find(c => c.username === initialUserToMessage);
      if (targetConvo) {
        setActive(targetConvo.id);
      } else {
        // If no conversation exists, create a temporary one for messaging
        setActive(`new_${initialUserToMessage}`);
      }
    }
  }, [initialUserToMessage, convos]);

  // Handle when active is set to a username (after sending first message)
  useEffect(() => {
    if (active && typeof active === 'string' && !active.startsWith("new_") && isNaN(parseInt(active))) {
      // active is a username, find the conversation
      const targetConvo = convos.find(c => c.username === active);
      if (targetConvo) {
        setActive(targetConvo.id);
      }
    }
  }, [convos, active]);

  useEffect(() => {
    if (active && !active.startsWith("new_")) fetchMessages(active);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const sendMessage = async () => {
    console.log("sendMessage called with active:", active, "text:", text);
    if (!text.trim() || !active) {
      console.log("Early return: no text or no active");
      return;
    }

    let receiverId = active;
    let wasNewConversation = false;

    // If active starts with "new_", we need to get the user ID first
    if (active.startsWith("new_")) {
      const username = active.substring(4); // Remove "new_" prefix
      wasNewConversation = true;
      console.log("New conversation with:", username);

      try {
        const userRes = await fetch(`http://127.0.0.1:5000/messages/user/${username}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (userRes.ok) {
          const userData = await userRes.json();
          receiverId = userData.id;
          console.log("Got user ID:", receiverId);
        } else {
          console.log("User not found");
          return;
        }
      } catch (err) {
        console.log("Error getting user ID", err);
        return;
      }
    }

    try {
      console.log("Sending to:", `http://127.0.0.1:5000/messages/conversations/${receiverId}/send`);
      const res = await fetch(`http://127.0.0.1:5000/messages/conversations/${receiverId}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content: text })
      });
      console.log("Response status:", res.status);
      if (res.ok) {
        console.log("Message sent successfully");
        setText("");
        // After sending, refresh conversations
        fetchConvos();
        // For new conversations, set active to the username so it will be found when convos updates
        if (wasNewConversation) {
          setActive(active.substring(4)); // Set to username without "new_"
        } else {
          // For existing conversations, refresh messages
          fetchMessages(active);
        }
      } else {
        const errorText = await res.text();
        console.log("Failed to send message:", res.status, errorText);
      }
    } catch (err) {
      console.log("Error sending message", err);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      sendMessage();
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Conversations List */}
      <div className="w-80 border-r border-gray-200 bg-white overflow-y-auto">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <MessageCircle size={24} />
            Messages
          </h2>
        </div>
        
        <div className="divide-y divide-gray-100">
          {convos.length === 0 ? (
            <div className="p-4 text-gray-500 text-center">No conversations yet</div>
          ) : (
            convos.map((c) => (
              <div
                key={c.id}
                onClick={() => setActive(c.id)}
                className={`p-4 cursor-pointer transition hover:bg-gray-50 ${
                  active === c.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                }`}
              >
                <div className="font-semibold text-gray-900">{c.username}</div>
                <div className="text-sm text-gray-500 truncate">
                  {c.last_message || 'No messages yet'}
                </div>
                {c.last_message_time && (
                  <div className="text-xs text-gray-400 mt-1">
                    {new Date(c.last_message_time).toLocaleDateString()}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        {active ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 bg-white">
              <h3 className="text-lg font-semibold">
                {active.startsWith("new_")
                  ? active.substring(4) // Remove "new_" prefix
                  : convos.find(c => c.id === active)?.username}
              </h3>
            </div>

            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center text-gray-500 mt-8">
                  No messages yet. Start the conversation!
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.sender_id === active ? 'justify-start' : 'justify-end'}`}
                  >
                    <div
                      className={`max-w-xs px-4 py-2 rounded-lg ${
                        m.sender_id === active
                          ? 'bg-gray-100 text-gray-900'
                          : 'bg-blue-500 text-white'
                      }`}
                    >
                      <p className="break-words">{m.content}</p>
                      <p className="text-xs mt-1 opacity-70">
                        {new Date(m.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <div className="flex gap-2">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type a message... (Ctrl+Enter to send)"
                  rows={3}
                  className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
                <button
                  onClick={() => {
                    console.log("Send button clicked, active:", active, "text:", text);
                    sendMessage();
                  }}
                  disabled={!text.trim()}
                  className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white p-3 rounded-lg flex items-center justify-center transition h-fit"
                  title="Send message"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <MessageCircle size={48} className="mx-auto mb-4 text-gray-300" />
              <p>Select a conversation to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Messages;
