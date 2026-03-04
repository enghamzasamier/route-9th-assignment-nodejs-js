import { Router } from 'express'
import gatekeeper from '../../middleware/auth.js'
import * as service from './users.services.js'

const api = Router()

api.post('/signup', service.registerAccount)
api.post('/login', service.initiateSession)
api.patch('/', gatekeeper, service.updateProfile)
api.delete('/', gatekeeper, service.terminateAccount)
api.get('/', gatekeeper, service.fetchProfile)

export default api
