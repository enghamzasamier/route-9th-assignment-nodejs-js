import crypto from 'crypto'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import Account from '../../models/user.model.js'

const SECURE_ALGO = 'aes-256-cbc'
const CIPHER_KEY = Buffer.from(process.env.ENCRYPTION_KEY || '01234567890123456789012345678901')
const IV_SIZE = 16

const obfuscateContact = (data) => {
  const nonce = crypto.randomBytes(IV_SIZE)
  const engine = crypto.createCipheriv(SECURE_ALGO, CIPHER_KEY, nonce)
  let blob = engine.update(data)
  blob = Buffer.concat([blob, engine.final()])
  return `${nonce.toString('hex')}:${blob.toString('hex')}`
}

export const registerAccount = async (req, res) => {
  try {
    const { name, email, password, phone, age } = req.body

    const conflict = await Account.findOne({ email })
    if (conflict) return res.status(409).json({ message: 'Email address already in use' })

    const passHash = await bcrypt.hash(password, 10)
    const phoneSecret = obfuscateContact(phone)

    const newAccount = await Account.create({
      name,
      email,
      password: passHash,
      phone: phoneSecret,
      age,
    })

    return res.status(201).json({ message: 'Account successfully registered', data: newAccount })
  } catch (err) {
    return res.status(500).json({ status: 'error', reason: err.message })
  }
}

export const initiateSession = async (req, res) => {
  try {
    const { email, password } = req.body

    const targetUser = await Account.findOne({ email })
    if (!targetUser) return res.status(404).json({ message: 'User credentials not recognized' })

    const validPass = await bcrypt.compare(password, targetUser.password)
    if (!validPass) return res.status(401).json({ message: 'Authentication failed' })

    const sessionToken = jwt.sign(
      { userId: targetUser._id },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '1h' },
    )

    return res.status(200).json({ message: 'Session started', token: sessionToken })
  } catch (err) {
    return res.status(500).json({ status: 'error', reason: err.message })
  }
}

export const updateProfile = async (req, res) => {
  try {
    const { userId } = req
    const { password, ...payload } = req.body

    if (payload.email) {
      const emailBusy = await Account.findOne({ email: payload.email })
      if (emailBusy && emailBusy._id.toString() !== userId) {
        return res.status(409).json({ message: 'Proposed email is unavailable' })
      }
    }

    const updatedDoc = await Account.findByIdAndUpdate(userId, payload, { new: true })
    if (!updatedDoc) return res.status(404).json({ message: 'Account not found' })

    return res.status(200).json({ message: 'Profile updated', data: updatedDoc })
  } catch (err) {
    return res.status(500).json({ status: 'error', reason: err.message })
  }
}

export const terminateAccount = async (req, res) => {
  try {
    const { userId } = req
    const removed = await Account.findByIdAndDelete(userId)
    
    if (!removed) return res.status(404).json({ message: 'Account not found' })

    return res.status(200).json({ message: 'Account permanently removed', data: removed })
  } catch (err) {
    return res.status(500).json({ status: 'error', reason: err.message })
  }
}

export const fetchProfile = async (req, res) => {
  try {
    const { userId } = req
    const profile = await Account.findById(userId)

    if (!profile) return res.status(404).json({ message: 'Account records missing' })

    return res.status(200).json({ message: 'Profile retrieved', data: profile })
  } catch (err) {
    return res.status(500).json({ status: 'error', reason: err.message })
  }
}
