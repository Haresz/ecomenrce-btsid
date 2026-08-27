// fileService.js
// File upload to POST /files/upload (multipart/form-data).
// Kept separate from the main axiosClient (whose default header is
// application/json) because file uploads need multipart and should not go
// through the JSON/auth interceptors. This dedicated instance is plain.
import axios from 'axios'
import { BASE_URL } from './axiosClient'

const uploadClient = axios.create({
  baseURL: BASE_URL,
})

// POST /files/upload
// body: FormData with a "file" key (binary)
// returns the final URL: res.data.location
export const uploadFile = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  const res = await uploadClient.post('/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.location
}
