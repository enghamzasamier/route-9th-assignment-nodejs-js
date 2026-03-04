import mongoose from 'mongoose'
import Memo from '../../models/note.model.js'

export const addMemo = async (req, res) => {
  try {
    const { userId } = req
    const { title, content } = req.body

    const entry = await Memo.create({ title, content, userId })
    return res.status(201).json({ message: 'Entry recorded successfully', data: entry })
  } catch (err) {
    return res.status(500).json({ status: 'failure', error: err.message })
  }
}

export const editMemo = async (req, res) => {
  try {
    const { userId } = req
    const { noteId } = req.params

    if (!mongoose.Types.ObjectId.isValid(noteId)) return res.status(400).json({ message: 'Malformed ID' })

    const existing = await Memo.findById(noteId)
    if (!existing) return res.status(404).json({ message: 'Entry missing' })
    if (existing.userId.toString() !== userId) return res.status(403).json({ message: 'Unauthorized access' })

    const modified = await Memo.findByIdAndUpdate(noteId, req.body, { new: true })
    return res.status(200).json({ message: 'Entry updated', data: modified })
  } catch (err) {
    return res.status(500).json({ status: 'failure', error: err.message })
  }
}

export const overwriteMemo = async (req, res) => {
  try {
    const { userId } = req
    const { noteId } = req.params

    if (!mongoose.Types.ObjectId.isValid(noteId)) return res.status(400).json({ message: 'Malformed ID' })

    const target = await Memo.findById(noteId)
    if (!target) return res.status(404).json({ message: 'Entry missing' })
    if (target.userId.toString() !== userId) return res.status(403).json({ message: 'Unauthorized access' })

    const replaced = await Memo.findOneAndReplace({ _id: noteId }, { ...req.body, userId }, { new: true })
    return res.status(200).json({ message: 'Entry replaced', data: replaced })
  } catch (err) {
    return res.status(500).json({ status: 'failure', error: err.message })
  }
}

export const bulkUpdateTitles = async (req, res) => {
  try {
    const { userId } = req
    const { title } = req.body

    const stats = await Memo.updateMany({ userId }, { title })
    return res.status(200).json({ message: 'Bulk title refresh complete', stats })
  } catch (err) {
    return res.status(500).json({ status: 'failure', error: err.message })
  }
}

export const removeMemo = async (req, res) => {
  try {
    const { userId } = req
    const { noteId } = req.params

    if (!mongoose.Types.ObjectId.isValid(noteId)) return res.status(400).json({ message: 'Malformed ID' })

    const target = await Memo.findById(noteId)
    if (!target) return res.status(404).json({ message: 'Entry missing' })
    if (target.userId.toString() !== userId) return res.status(403).json({ message: 'Unauthorized access' })

    const deleted = await Memo.findByIdAndDelete(noteId)
    return res.status(200).json({ message: 'Entry removed', data: deleted })
  } catch (err) {
    return res.status(500).json({ status: 'failure', error: err.message })
  }
}

export const listMemosWithPagination = async (req, res) => {
  try {
    const { userId } = req
    const { page = 1, limit = 10 } = req.query

    const offset = (parseInt(page) - 1) * parseInt(limit)
    const results = await Memo.find({ userId }).sort({ createdAt: -1 }).skip(offset).limit(parseInt(limit))
    const count = await Memo.countDocuments({ userId })

    return res.status(200).json({
      message: 'Catalogue retrieved',
      data: results,
      meta: { current: parseInt(page), size: parseInt(limit), total: count, pages: Math.ceil(count / parseInt(limit)) },
    })
  } catch (err) {
    return res.status(500).json({ status: 'failure', error: err.message })
  }
}

export const retrieveMemoById = async (req, res) => {
  try {
    const { userId } = req
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Malformed ID' })

    const doc = await Memo.findById(id)
    if (!doc || doc.userId.toString() !== userId) return res.status(404).json({ message: 'Entry not found' })

    return res.status(200).json({ message: 'Entry found', data: doc })
  } catch (err) {
    return res.status(500).json({ status: 'failure', error: err.message })
  }
}

export const searchMemoByContent = async (req, res) => {
  try {
    const { userId } = req
    const { content } = req.query

    const found = await Memo.findOne({ userId, content: { $regex: content, $options: 'i' } })
    if (!found) return res.status(404).json({ message: 'Search yielded no results' })

    return res.status(200).json({ message: 'Search result', data: found })
  } catch (err) {
    return res.status(500).json({ status: 'failure', error: err.message })
  }
}

export const fetchMemosWithOwnership = async (req, res) => {
  try {
    const { userId } = req
    const data = await Memo.find({ userId }).select('title userId createdAt').populate('userId', 'email')
    return res.status(200).json({ message: 'Owned entries list', data })
  } catch (err) {
    return res.status(500).json({ status: 'failure', error: err.message })
  }
}

export const advancedMemoSearch = async (req, res) => {
  try {
    const { userId } = req
    const { title } = req.query

    const filter = { userId: new mongoose.Types.ObjectId(userId) }
    if (title) filter.title = { $regex: title, $options: 'i' }

    const aggregated = await Memo.aggregate([
      { $match: filter },
      { $lookup: { from: 'accounts', localField: 'userId', foreignField: '_id', as: 'owner' } },
      { $unwind: '$owner' },
      { $project: { title: 1, content: 1, createdAt: 1, 'owner.name': 1, 'owner.email': 1 } },
    ])

    return res.status(200).json({ message: 'Aggregated search complete', data: aggregated })
  } catch (err) {
    return res.status(500).json({ status: 'failure', error: err.message })
  }
}

export const clearUserMemos = async (req, res) => {
  try {
    const { userId } = req
    const result = await Memo.deleteMany({ userId })
    return res.status(200).json({ message: 'Cleanup successful', result })
  } catch (err) {
    return res.status(500).json({ status: 'failure', error: err.message })
  }
}
