import { Router } from 'express'
import gatekeeper from '../../middleware/auth.js'
import * as service from './notes.services.js'

const api = Router()

api.post('/', gatekeeper, service.addMemo)
api.patch('/all', gatekeeper, service.bulkUpdateTitles)
api.get('/paginate-sort', gatekeeper, service.listMemosWithPagination)
api.get('/note-by-content', gatekeeper, service.searchMemoByContent)
api.get('/note-with-user', gatekeeper, service.fetchMemosWithOwnership)
api.get('/aggregate', gatekeeper, service.advancedMemoSearch)
api.put('/replace/:noteId', gatekeeper, service.overwriteMemo)
api.patch('/:noteId', gatekeeper, service.editMemo)
api.delete('/:noteId', gatekeeper, service.removeMemo)
api.delete('/', gatekeeper, service.clearUserMemos)
api.get('/:id', gatekeeper, service.retrieveMemoById)

export default api
