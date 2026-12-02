/**
 * Mongoose model for RAM module categories (SRS entity Categorie: id, nom, usage).
 *
 * Middleware: before validation, the name is trimmed and name_key (lower case)
 * is computed so names are unique without taking case into account.
 * Query helpers: Category.find().active() and .byUsage(usage).
 */
import mongoose from 'mongoose'
import { USAGES } from '../utils/categoryValidation.js'

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    name_key: { type: String, select: false },
    usage: { type: String, required: true, enum: USAGES },
    description: { type: String, default: '' },
    is_active: { type: Boolean, default: true }
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform (_doc, ret) {
        delete ret.name_key
        return ret
      }
    }
  }
)

// Only one active category per name (case-insensitive); deleted ones free the name.
categorySchema.index(
  { name_key: 1 },
  { unique: true, partialFilterExpression: { is_active: true } }
)

categorySchema.pre('validate', function () {
  if (typeof this.name === 'string') {
    this.name = this.name.trim()
    this.name_key = this.name.toLowerCase()
  }
})

categorySchema.query.active = function () {
  return this.where({ is_active: true })
}

categorySchema.query.byUsage = function (usage) {
  return usage ? this.where({ usage }) : this
}

// app.js loads routes with require(), so this file can be evaluated twice: reuse the model.
export default mongoose.models.Category || mongoose.model('Category', categorySchema, 'Categories')
