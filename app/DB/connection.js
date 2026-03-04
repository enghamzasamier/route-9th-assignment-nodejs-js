import mongoose from 'mongoose'

export const initializeDatabase = () => {
  const URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/SecureNotes'
  
  mongoose.connect(URI)
    .then(() => console.log('Cluster connection established'))
    .catch((err) => console.error('Cluster connection failed:', err.message))
}
