import { StreamChat } from "stream-chat";
import "dotenv/config";

const apiKey = process.env.STEAM_API_KEY;
const apiSecret = process.env.STEAM_API_SECRET;

if (!apiKey || !apiSecret) {
  console.error("Stream Api Key  or Secret  is missing");
}
//streamClient is a server-side object that represents your application and allows your backend to securely communicate with Stream Chat’s servers using your app’s credentials.
// Backend ko Stream ke server se securely connect karna taaki hum chat system ko control kar saken (users, messages, channels, tokens).
const streamClient = StreamChat.getInstance(apiKey, apiSecret);

// iss methos ka matlab hai user ko ya to  create karega ya update karega // user ka data jayega like name image etc
// This method ensures that a user exists in Stream Chat by either creating a new user or updating an existing one using the Stream Chat client. It simplifies user management by handling both operations in a single call.

export const upsertStreamUser = async (userData) => {
  try {
    await streamClient.upsertUser(userData);
    return userData;
  } catch (error) {
    console.error("Error upserting StreamUser", error);
  }
};

export const generateStreamToken = (userId) => {
  try {
    // ensure User id is a string
    const userIdStr = userId.toString();
    return streamClient.createToken(userIdStr);
  } catch (error) {
    console.log("Error genrating Stream token", error);
  }
};
