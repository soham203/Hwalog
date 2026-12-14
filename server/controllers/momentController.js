// ============================================================
// Moment Controller — saved chapters with a note
// ============================================================
// All routes require authentication (req.user.id is set).
// ============================================================

const ListItem = require("../models/ListItem");
const Moment = require("../models/Moment");

const pickFields = ({ chapter, page, note, tags }) => ({ chapter, page, note, tags });

const handleError = (res, error, action) => {
  if (error.name === "ValidationError") {
    const messages = Object.values(error.errors).map((e) =>
      e.name === "CastError" ? `${e.path} isn't valid` : e.message
    );
    return res.status(400).json({ message: messages.join(", ") });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ message: "That request isn't valid." });
  }
  console.error(`Moment ${action} error:`, error);
  res.status(500).json({ message: `Failed to ${action} moment.` });
};

exports.getMoments = async (req, res) => {
  try {
    res.json(await Moment.find({ userId: req.user.id }).sort({ createdAt: -1 }));
  } catch (error) {
    handleError(res, error, "load");
  }
};

exports.addMoment = async (req, res) => {
  try {
    const item = await ListItem.findOne({
      userId: req.user.id,
      mangaId: String(req.body.mangaId),
    });
    if (!item) {
      return res.status(404).json({ message: "Add this title to your library first." });
    }

    const moment = await Moment.create({
      ...pickFields(req.body),
      userId: req.user.id,
      mangaId: item.mangaId,
      title: item.title,
      coverUrl: item.coverUrl,
      isNSFW: item.isNSFW,
    });
    res.status(201).json(moment);
  } catch (error) {
    handleError(res, error, "save");
  }
};

exports.updateMoment = async (req, res) => {
  try {
    const moment = await Moment.findOne({ _id: req.params.id, userId: req.user.id });
    if (!moment) return res.status(404).json({ message: "Moment not found." });

    moment.set(pickFields(req.body));
    res.json(await moment.save());
  } catch (error) {
    handleError(res, error, "update");
  }
};

exports.deleteMoment = async (req, res) => {
  try {
    const moment = await Moment.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!moment) return res.status(404).json({ message: "Moment not found." });
    res.json({ message: "Moment deleted." });
  } catch (error) {
    handleError(res, error, "delete");
  }
};
