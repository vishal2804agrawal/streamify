import User from "../models/User.js";
import FriendRequest from "../models/FriendRequest.js";
export async function getRecommendedUsers(req, res) {
  try {
    const currentUserId = req.user.id;
    // yaha par protectRoutr middleware chala hai to req ki body mai automatic current user aa gaya hoga so we dont have to use method findById
    const currentUser = req.user;
    const recommendenUser = await User.find({
      $and: [
        { _id: { $ne: currentUserId } },
        { _id: { $nin: currentUser.friends } },
        { isOnboarded: true },
      ],
    });
    res.status(200).json(recommendenUser);
  } catch (error) {
    console.error("Error in getRecommandedUser controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getMyFriends(req, res) {
  try {
    // hamare user kai model mai bass id save hai to populate isliye use kiya hai uski other information bhi mil jaye like profilepic and etc
    const user = await User.findById(req.user.id)
      .select("friends")
      .populate(
        "friends",
        "fullName profilePic nativeLanguage learningLanguage",
      );
    res.status(200).json(user.friends);
  } catch (error) {
    console.log("Error in grtMyFriend controller", error.message);
    res.status(500).json({ message: "Internal Server Error  " });
  }
}

export async function sendFriendRequest(req, res) {
  try {
    const myId = req.user.id;
    //👉 req.params ke andar jo id hai, usko nikaal ke
    //👉 uska naam recipient rakh deta hai ----req.params kya hota hai?  POST /friend-request/:id(route kai andar wali id)\
    // id ko humne recipient naam dai diya hai(recipient means jisko request bheji)
    const { id: recipientId } = req.params;

    // prevent  sending request to ypuurself
    if (myId == recipientId) {
      res
        .status(400)
        .json({ message: "You can't send friend request to yourself" });
    }

    const reciepient = await User.findById(recipientId);
    //  check if reciepient hai ya nahi

    if (!reciepient) {
      res.status(40).json({ message: "Recipient not found" });
    }
    // check if already friends

    if (reciepient.friends.includes(myId)) {
      res
        .status(400)
        .json({ message: "You are already friend with this User" });
    }

    // check if a request is already exists
    const existingRequest = await FriendRequest.findOne({
      $or: [
        { sender: myId, recipient: recipientId },
        { sender: recipientId, reciepient: myId },
      ],
    });

    if (existingRequest) {
      return res.status(400).json({
        message: "A Friend Request is already exist betwwen you and this User",
      });
    }

    // now finaaly aftercheckung bunk of check we send a friendRequest

    const friendRequest = await FriendRequest.create({
      sender: myId,
      recipient: recipientId,
    });
    res.status(200).json(friendRequest);
  } catch (error) {
    console.log("Error in sendingFriendRqequesr controller", error.message);
    res.status(500).json({ message: "Internal Server Error " });
  }
}

export async function acceptFriendRequest(req, res) {
  try {
    const myId = req.user.id;
    const { id: requestId } = req.params;

    const friendRequest = await FriendRequest.findById(requestId);

    if (!friendRequest) {
      return res.status(404).json({ message: "FriendRequest not found" });
    }

    // verify the current user is reciepient
    if (friendRequest.recipient.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You are not authorized to accept this request" });
    }

    friendRequest.status = "accepted";
    await friendRequest.save();

    // add each user to other friend's arrary
    // bhai ak dusre ki friend list mai ak dusre ko add kar rahe hai
    // $addToSet: adds element to array only if do not already exist
    await User.findByIdAndUpdate(friendRequest.sender, {
      $addToSet: { friends: friendRequest.recipient },
    });

    await User.findByIdAndUpdate(friendRequest.recipient, {
      $addToSet: { friends: friendRequest.sender },
    });
    res.status(200).json({ message: "Friend Request Acceptd" });
  } catch (error) {
    console.log("Error in acceptFriendRqequest controller", error.message);
    res.status(500).json({ message: "Internal Server Error " });
  }
}

export async function getFriendRequests(req, res) {
  try {
    const incomingReqs = await FriendRequest.find({
      // current login user hi recipient hoga ----“Sirf wahi requests lao jinka recipient main khud hoon”
      // bhai wo loge aa jayege jinhone mujko request bheji hai wo still pending mai daal rakhi hai
      // unn sender kai naam profilepic etc sab aa jayega
      recipient: req.user.id,
      status: "pending",
    }).populate(
      "sender",
      "fullName profilePic nativeLanguage learningLanguage",
    );

    const acceptedReq = await FriendRequest.find({
      sender: req.user.id,
      status: "accepted",
    }).populate("recipient", "fullName profilePic");

    res.status(200).json({ incomingReqs, acceptedReq });
  } catch (error) {
    console.log("Error in getFriendRqequest controller", error.message);
    res.status(500).json({ message: "Internal Server Error " });
  }
}

export async function getOutgoingFriendReq(req, res) {
  try {
    // iska matlab ye hai maine jin jin ko request bheji hao and wo still pending hai
    const outgoingRequests = await FriendRequest.find({
      sender: req.user.id,
      status: "pending",
    }).populate(
      "recipient",
      "fullName profilePic nativeLanguage learningLanguage",
    );

    res.status(200).json(outgoingRequests);
  } catch (error) {
    console.log("Error in outgoingFriendRqequest controller", error.message);
    res.status(500).json({ message: "Internal Server Error " });
  }
}
