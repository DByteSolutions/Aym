import mongoose from "mongoose";
import Note from "../models/Note.model.js";
import Enrollment from "../models/Enrollment.model.js";
import ApiError from "../utils/ApiError.js";

const toJSON = (doc) => {
  const o = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(o._id),
    courseId: String(o.course?._id || o.course),
    lessonId: o.lessonId || "",
    title: o.title,
    content: o.content || "",
    fileName: o.fileName || "",
    fileUrl: o.fileUrl || "",
    sizeMb: o.sizeMb || 0,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
};

const requireEnrollment = async (userId, courseId) => {
  const enrolled = await Enrollment.exists({
    user: userId,
    course: courseId,
    status: { $in: ["active", "completed"] },
  });
  if (!enrolled) throw new ApiError(403, "Enroll in this course to manage notes");
};

export const listNotes = async (userId, courseId, lessonId) => {
  if (!mongoose.isValidObjectId(courseId)) throw new ApiError(400, "Invalid course ID");
  await requireEnrollment(userId, courseId);
  const query = { user: userId, course: courseId };
  if (lessonId) query.lessonId = lessonId;
  const notes = await Note.find(query).sort({ updatedAt: -1 }).limit(500).lean();
  return notes.map(toJSON);
};

export const createNote = async (userId, data) => {
  if (!mongoose.isValidObjectId(data.courseId)) throw new ApiError(400, "Invalid course ID");
  await requireEnrollment(userId, data.courseId);
  const note = await Note.create({
    user: userId,
    course: data.courseId,
    lessonId: data.lessonId || "",
    title: data.title,
    content: data.content || "",
    fileName: data.fileName || "",
    fileUrl: data.fileUrl || "",
    sizeMb: data.sizeMb || 0,
  });
  return toJSON(note);
};

export const updateNote = async (userId, id, data) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid note ID");
  const note = await Note.findOne({ _id: id, user: userId });
  if (!note) throw new ApiError(404, "Note not found");
  for (const key of ["title", "content", "fileName", "fileUrl", "sizeMb", "lessonId"]) {
    if (data[key] !== undefined) note[key] = data[key];
  }
  await note.save();
  return toJSON(note);
};

export const deleteNote = async (userId, id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid note ID");
  const note = await Note.findOne({ _id: id, user: userId });
  if (!note) throw new ApiError(404, "Note not found");
  await note.deleteOne();
};
