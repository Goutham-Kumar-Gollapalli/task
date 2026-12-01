import api from './api'

export async function getVerificationStatus() {
  const { data } = await api.get('/verification/status')
  return data
}

export async function updateVerificationProgress(currentStep, markCompletedStep = null) {
  const { data } = await api.put('/verification/progress', { currentStep, markCompletedStep })
  return data
}

export async function getApplicationSummary() {
  const { data } = await api.get('/verification/summary')
  return data
}

export async function submitApplication(payload) {
  const { data } = await api.post('/verification/submit', payload)
  return data
}

export async function getProfile() {
  const { data } = await api.get('/business/profile')
  return data
}

export async function saveProfile(payload) {
  const { data } = await api.put('/business/profile', payload)
  return data
}

export async function getBusinessDetails() {
  const { data } = await api.get('/business/details')
  return data
}

export async function saveBusinessDetails(payload) {
  const { data } = await api.put('/business/details', payload)
  return data
}

export async function getOwnership() {
  const { data } = await api.get('/business/ownership')
  return data
}

export async function saveOwnership(payload) {
  const { data } = await api.put('/business/ownership', payload)
  return data
}

export async function getRepresentative() {
  const { data } = await api.get('/business/representative')
  return data
}

export async function saveRepresentative(payload) {
  const { data } = await api.put('/business/representative', payload)
  return data
}

export async function getLocations() {
  const { data } = await api.get('/business/locations')
  return data
}

export async function createLocation(payload) {
  const { data } = await api.post('/business/locations', payload)
  return data
}

export async function updateLocation(id, payload) {
  const { data } = await api.put(`/business/locations/${id}`, payload)
  return data
}

export async function deleteLocation(id) {
  await api.delete(`/business/locations/${id}`)
}

export async function getDocuments() {
  const { data } = await api.get('/documents')
  return data
}

export async function uploadDocument(file, category, notes = '') {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('category', category)
  if (notes) {
    formData.append('notes', notes)
  }
  const { data } = await api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function deleteDocument(id) {
  await api.delete(`/documents/${id}`)
}

export async function fetchDocumentBlob(id, inline = true) {
  const response = await api.get(`/documents/${id}/download`, {
    params: { inline },
    responseType: 'blob',
  })
  return response.data
}

export async function getListingDetails() {
  const { data } = await api.get('/business/listing-details')
  return data
}

export async function saveListingDetails(payload) {
  const { data } = await api.put('/business/listing-details', payload)
  return data
}

export async function getAccountDetails() {
  const { data } = await api.get('/business/account-details')
  return data
}

export async function saveAccountDetails(payload) {
  const { data } = await api.put('/business/account-details', payload)
  return data
}

export async function getPresentation() {
  const { data } = await api.get('/business/presentation')
  return data
}

export async function savePresentation(payload) {
  const { data } = await api.put('/business/presentation', payload)
  return data
}

export async function adminListApplications(status = '', page = 0, size = 20) {
  const params = { page, size }
  if (status) params.status = status
  const { data } = await api.get('/admin/applications', { params })
  return data
}

export async function adminGetApplication(id) {
  const { data } = await api.get(`/admin/applications/${id}`)
  return data
}

export async function adminMarkUnderReview(id, remarks = '') {
  const { data } = await api.post(`/admin/applications/${id}/review`, { remarks })
  return data
}

export async function adminApproveApplication(id, remarks = '') {
  const { data } = await api.post(`/admin/applications/${id}/approve`, { remarks })
  return data
}

export async function adminRejectApplication(id, remarks) {
  const { data } = await api.post(`/admin/applications/${id}/reject`, { remarks })
  return data
}
