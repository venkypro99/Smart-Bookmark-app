import mongoose, { Schema, models } from 'mongoose'

const BookmarkSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    url: { type: String, required: true },
    title: { type: String, required: true },
  },
  { timestamps: true }
)

export const Bookmark = models.Bookmark || mongoose.model('Bookmark', BookmarkSchema)
