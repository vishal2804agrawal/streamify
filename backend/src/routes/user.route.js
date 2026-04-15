import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import {
  acceptFriendRequest,
  getFriendRequests,
  getMyFriends,
  getOutgoingFriendReq,
  getRecommendedUsers,
  sendFriendRequest,
} from "../controllers/user.controller.js";
const router = express.Router();

// bhai saare route chalne sai phele ye protectRoute middleware chalega
//applu auth middleware to all route
router.use(protectRoute);

router.get("/", protectRoute, getRecommendedUsers);
router.get("/friends", protectRoute, getMyFriends);

// here :id is dynamic
router.post("friend-request/:id", sendFriendRequest);
router.put("friend-request/:id/accept", acceptFriendRequest);

router.get("friend-reqpuests", getFriendRequests);
router.get("outgooing-friend-reqpuests", getOutgoingFriendReq);

export default router;
