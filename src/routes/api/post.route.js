const express = require("express");
const postsController = require("@/controllers/post.controller");
const checkAuth = require("../../middlewares/checkAuth");
const router = express.Router();

router.get("/", postsController.index);
router.get("/:key", postsController.show);
router.get("/slug/:slug", postsController.showPostBySlug);
router.post("/create", checkAuth, postsController.store);
router.put("/:key", postsController.update);
router.patch("/:key", postsController.update);
router.delete("/:key", postsController.destroy);

module.exports = router;
