import express from "express";
import Group from "../models/Group.js";
import GroupPost from "../models/GroupPost.js";
import Event from "../models/Event.js";
import Upload from "../models/Upload.js";
import verifyUser from "../middleware/verifyUser.js";
import requireRole from "../middleware/requireRole.js";

const router = express.Router();

const makeSlug = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 50) || "group";

const formatGroup = (group, userId, postCount = 0) => {
  const uid = userId.toString();
  const ngoId = group.ngo?._id ? group.ngo._id.toString() : group.ngo?.toString();
  return {
    _id: group._id,
    name: group.name,
    slug: group.slug,
    description: group.description,
    category: group.category,
    city: group.city || "",
    bannerColor: group.bannerColor || "#0F766E",
    ngo: group.ngo,
    memberCount: group.members?.length || 0,
    postCount,
    isJoined: (group.members || []).some((m) => m.toString() === uid),
    isOwner: ngoId === uid,
    createdAt: group.createdAt,
  };
};

const formatPost = (post, userId) => {
  const uid = userId.toString();
  const authorId = post.author?._id ? post.author._id.toString() : post.author?.toString();
  return {
    _id: post._id,
    group: post.group,
    author: post.author,
    type: post.type,
    title: post.title,
    body: post.body,
    imageUrl: post.imageUrl || "",
    eventDate: post.eventDate,
    eventLocation: post.eventLocation || "",
    linkedEvent: post.linkedEvent,
    likeCount: post.likes?.length || 0,
    isLiked: (post.likes || []).some((l) => l.toString() === uid),
    isOwner: authorId === uid,
    comments: post.comments || [],
    commentCount: post.comments?.length || 0,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
};

// ─── GET /community/groups — list / search / filter groups ───
router.get("/groups", verifyUser, async (req, res) => {
  try {
    const { q, category, mine } = req.query;
    const filter = {};

    if (category && category !== "all") {
      filter.category = category;
    }

    if (mine === "true") {
      if (req.user.role === "ngo") {
        filter.ngo = req.user._id;
      } else {
        filter.members = req.user._id;
      }
    }

    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), "i");
      filter.$or = [{ name: regex }, { description: regex }, { city: regex }, { slug: regex }];
    }

    const groups = await Group.find(filter)
      .populate("ngo", "name email profilePhoto")
      .sort({ createdAt: -1 });

    // Count posts per group in one aggregation
    const groupIds = groups.map((g) => g._id);
    const counts = await GroupPost.aggregate([
      { $match: { group: { $in: groupIds } } },
      { $group: { _id: "$group", count: { $sum: 1 } } },
    ]);
    const countMap = {};
    counts.forEach((c) => {
      countMap[c._id.toString()] = c.count;
    });

    const formatted = groups.map((g) =>
      formatGroup(g, req.user._id, countMap[g._id.toString()] || 0)
    );

    res.status(200).json(formatted);
  } catch (err) {
    console.error("FETCH GROUPS ERROR:", err);
    res.status(500).json({ message: "Failed to fetch groups" });
  }
});

// ─── POST /community/groups — NGO creates a group (subreddit) ───
router.post("/groups", verifyUser, requireRole("ngo"), async (req, res) => {
  try {
    const { name, description, category, city, bannerColor } = req.body;
    if (!name || !name.trim() || !description || !description.trim()) {
      return res.status(400).json({ message: "Group name and description are required" });
    }

    let slug = makeSlug(name);
    const existing = await Group.findOne({ slug });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const group = await Group.create({
      name: name.trim(),
      slug,
      description: description.trim(),
      category: category || "general",
      city: city?.trim() || "",
      bannerColor: bannerColor || "#0F766E",
      ngo: req.user._id,
      members: [req.user._id],
    });

    await group.populate("ngo", "name email profilePhoto");
    res.status(201).json(formatGroup(group, req.user._id, 0));
  } catch (err) {
    console.error("CREATE GROUP ERROR:", err);
    res.status(500).json({ message: "Failed to create group" });
  }
});

// ─── GET /community/groups/:id — single group + posts ───
router.get("/groups/:id", verifyUser, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id).populate(
      "ngo",
      "name email phone address profilePhoto"
    );
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const { type } = req.query;
    const postFilter = { group: group._id };
    if (type && type !== "all") {
      postFilter.type = type;
    }

    const posts = await GroupPost.find(postFilter)
      .populate("author", "name role profilePhoto")
      .populate("group", "name slug bannerColor category ngo")
      .populate("comments.author", "name role profilePhoto")
      .sort({ createdAt: -1 });

    const totalPostCount = await GroupPost.countDocuments({ group: group._id });

    res.status(200).json({
      group: formatGroup(group, req.user._id, totalPostCount),
      posts: posts.map((p) => formatPost(p, req.user._id)),
    });
  } catch (err) {
    console.error("GET GROUP DETAIL ERROR:", err);
    res.status(500).json({ message: "Failed to load group" });
  }
});

// ─── POST /community/groups/:id/join — join a group ───
router.post("/groups/:id/join", verifyUser, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const alreadyJoined = group.members.some(
      (m) => m.toString() === req.user._id.toString()
    );
    if (!alreadyJoined) {
      group.members.push(req.user._id);
      await group.save();
    }

    res.status(200).json({
      message: "Joined group successfully",
      memberCount: group.members.length,
      isJoined: true,
    });
  } catch (err) {
    console.error("JOIN GROUP ERROR:", err);
    res.status(500).json({ message: "Failed to join group" });
  }
});

// ─── POST /community/groups/:id/leave — leave a group ───
router.post("/groups/:id/leave", verifyUser, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    if (group.ngo.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Group owners cannot leave their own group" });
    }

    group.members = group.members.filter(
      (m) => m.toString() !== req.user._id.toString()
    );
    await group.save();

    res.status(200).json({
      message: "Left group successfully",
      memberCount: group.members.length,
      isJoined: false,
    });
  } catch (err) {
    console.error("LEAVE GROUP ERROR:", err);
    res.status(500).json({ message: "Failed to leave group" });
  }
});

// ─── DELETE /community/groups/:id — owner NGO deletes a group ───
router.delete("/groups/:id", verifyUser, requireRole("ngo"), async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }
    if (group.ngo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the owning NGO can delete this group" });
    }

    await GroupPost.deleteMany({ group: group._id });
    await Group.findByIdAndDelete(group._id);

    res.status(200).json({ message: "Group deleted successfully" });
  } catch (err) {
    console.error("DELETE GROUP ERROR:", err);
    res.status(500).json({ message: "Failed to delete group" });
  }
});

// ─── GET /community/feed — Reddit-style unified home feed ───
router.get("/feed", verifyUser, async (req, res) => {
  try {
    const { scope = "joined", type = "all" } = req.query;
    const postFilter = {};

    if (scope === "joined") {
      const joinedGroups = await Group.find(
        req.user.role === "ngo"
          ? { $or: [{ ngo: req.user._id }, { members: req.user._id }] }
          : { members: req.user._id }
      ).select("_id");

      const ids = joinedGroups.map((g) => g._id);
      if (ids.length === 0) {
        return res.status(200).json({ posts: [], hasJoinedGroups: false });
      }
      postFilter.group = { $in: ids };
    }

    if (type && type !== "all") {
      postFilter.type = type;
    }

    const posts = await GroupPost.find(postFilter)
      .populate("author", "name role profilePhoto")
      .populate("group", "name slug bannerColor category ngo")
      .populate("comments.author", "name role profilePhoto")
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      posts: posts.map((p) => formatPost(p, req.user._id)),
      hasJoinedGroups: true,
    });
  } catch (err) {
    console.error("FETCH FEED ERROR:", err);
    res.status(500).json({ message: "Failed to load community feed" });
  }
});

// ─── POST /community/groups/:id/posts — NGO publishes post / announcement / event ───
router.post("/groups/:id/posts", verifyUser, requireRole("ngo"), async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }
    if (group.ngo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the owning NGO can post in this group" });
    }

    const { type = "post", title, body, imageUrl, eventDate, eventLocation } = req.body;
    if (!title || !title.trim() || !body || !body.trim()) {
      return res.status(400).json({ message: "Title and message body are required" });
    }

    let linkedEventId = null;
    let parsedDate = null;

    if (type === "event") {
      if (!eventDate || !eventLocation || !eventLocation.trim()) {
        return res.status(400).json({ message: "Event date and location are required for event posts" });
      }
      parsedDate = new Date(eventDate);
      if (isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: "Please provide a valid event date" });
      }

      // Also sync to the main Events collection so it shows up on EventsScreen
      const createdEvent = await Event.create({
        title: title.trim(),
        description: body.trim(),
        date: parsedDate,
        location: eventLocation.trim(),
        ngo: req.user._id,
      });
      linkedEventId = createdEvent._id;
    }

    const post = await GroupPost.create({
      group: group._id,
      author: req.user._id,
      type,
      title: title.trim(),
      body: body.trim(),
      imageUrl: imageUrl?.trim() || "",
      eventDate: parsedDate,
      eventLocation: eventLocation?.trim() || "",
      linkedEvent: linkedEventId,
    });

    await post.populate("author", "name role profilePhoto");
    await post.populate("group", "name slug bannerColor category ngo");

    res.status(201).json(formatPost(post, req.user._id));
  } catch (err) {
    console.error("CREATE POST ERROR:", err);
    res.status(500).json({ message: "Failed to publish post" });
  }
});

// ─── POST /community/posts/:postId/like — toggle upvote/like ───
router.post("/posts/:postId/like", verifyUser, async (req, res) => {
  try {
    const post = await GroupPost.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const uid = req.user._id.toString();
    const index = post.likes.findIndex((l) => l.toString() === uid);
    let isLiked = false;

    if (index === -1) {
      post.likes.push(req.user._id);
      isLiked = true;
    } else {
      post.likes.splice(index, 1);
      isLiked = false;
    }

    await post.save();
    res.status(200).json({ likeCount: post.likes.length, isLiked });
  } catch (err) {
    console.error("LIKE POST ERROR:", err);
    res.status(500).json({ message: "Failed to update vote" });
  }
});

// ─── POST /community/posts/:postId/comments — add comment/question ───
router.post("/posts/:postId/comments", verifyUser, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Comment text is required" });
    }

    const post = await GroupPost.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    post.comments.push({
      author: req.user._id,
      text: text.trim(),
    });
    await post.save();
    await post.populate("comments.author", "name role profilePhoto");

    res.status(201).json({
      comments: post.comments,
      commentCount: post.comments.length,
    });
  } catch (err) {
    console.error("ADD COMMENT ERROR:", err);
    res.status(500).json({ message: "Failed to post comment" });
  }
});

// ─── DELETE /community/posts/:postId — owner NGO deletes post ───
router.delete("/posts/:postId", verifyUser, requireRole("ngo"), async (req, res) => {
  try {
    const post = await GroupPost.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the author NGO can delete this post" });
    }

    // Clean up associated MongoDB image upload if present
    const match = post.imageUrl?.match(/\/upload\/([a-f0-9]{24})$/i);
    if (match) {
      await Upload.findByIdAndDelete(match[1]).catch(() => {});
    }

    await GroupPost.findByIdAndDelete(post._id);
    res.status(200).json({ message: "Post deleted" });
  } catch (err) {
    console.error("DELETE POST ERROR:", err);
    res.status(500).json({ message: "Failed to delete post" });
  }
});

export default router;

