import mongoose from 'mongoose'

const MemoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      validate: {
        validator: (text) => text !== text.toUpperCase(),
        message: 'Title must not be entirely uppercase.',
      },
    },
    content: {
      type: String,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Account',
      required: true,
    },
  },
  {
    timestamps: true,
  },
)

const Memo = mongoose.model('Memo', MemoSchema)

export default Memo
