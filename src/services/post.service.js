const { Post, Topic, Comment, User } = require("@/models/index");
const { nanoid } = require("nanoid");
const { where, Op } = require("sequelize");
const { default: slugify } = require("slugify");
const response = require("../utils/response");
class PostsService {
  async getAll(page, limit) {
    const offset = (page - 1) * limit;

    const { rows: items, count: total } = await Post.findAndCountAll({
      limit,
      offset,
      order: [["created_at", "DESC"]],
      include: "user",
    });

    return { items, total };
  }

  async getByKey(key) {
    const isId = /^\d+$/.test(key);
    const post = await Post.findOne({
      where: isId ? { id: key } : { slug: key },
      include: [
        {
          model: User,
          as: "user",
        },
        {
          model: Topic,
          as: "topics",
          include: [
            {
              model: Post,
              as: "posts",
              include: [
                {
                  model: User,
                  as: "user",
                },
                { model: Topic, as: "topics" },
              ],
            },
          ],
        },
      ],
    });
    return post;
  }

  async getBySlug(slug) {
    const post = await Post.findOne({ where: { slug }, include: "user" });
    return post;
  }

  async create(data) {
    const {
      title,
      description,
      content,
      meta_title,
      meta_description,
      topics = [],
    } = data;
    if (!data || typeof data !== "object") {
      throw new Error("Không nhận được dữ liệu hợp lệ từ req.body");
    }
    console.log("data ", data);
    const toSlug = (title) => {
      return `${slugify(title, { lower: true, strict: true })}-${nanoid(6)}`;
    };
    const slug = toSlug(title);

    const post = await Post.create({
      title,
      description,
      content,
      meta_title,
      meta_description,
      slug,
      user_id: data.userId,
    });
    if (Array.isArray(topics) && topics.length > 0) {
      const topicsRecord = await Promise.all(
        topics.map(async (name) => {
          const [topic] = await Topic.findOrCreate({
            where: { name },
            defaults: {
              slug: toSlug(name),
            },
          });
          return topic;
        })
      );

      await post.addTopics(topicsRecord);
    }

    const result = post.toJSON();
    result.topics = topics;

    return result;

    // console.log("data ", data);
    // const toSlug = (title) => {
    //   return `${slugify(title, { lower: true, strict: true })}-${nanoid(6)}`;
    // };
    // data.slug = toSlug(data.title);

    // const topic = await Topic.findByPk(data.id);
    // if (!topic) {
    //   return res.status(404).json({ message: "Topic not found" });
    // }
    // const createdPost = await Post.create(data, { returning: true });
    // await topic.addPost(createdPost.id);
    // return {
    //   message: "Posts created and linked to topic successfully",
    //   data: createdPost,
    // };
  }

  async update(key, data) {
    const toSlug = (title) => {
      return `${slugify(title, { lower: true, strict: true })}-${nanoid(6)}`;
    };
    data.slug = toSlug(data.title);
    const isId = /^\d+$/.test(key);
    const post = await Post.update(data, {
      where: isId ? { id: key } : { slug: key },
    });
    return post;
  }

  async remove(key) {
    const isId = /^\d+$/.test(key);
    const post = await Post.destroy({
      where: isId ? { id: key } : { slug: key },
    });
    return post;
  }
}

module.exports = new PostsService();
