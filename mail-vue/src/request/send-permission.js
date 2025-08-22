import http from '@/axios/index.js'

export function applyForSendPermission(reason) {
    return http.post('/sendPermission/apply', { reason })
}

export function getSendPermissionList(params) {
    return http.get('/sendPermission/list', { params })
}

export function reviewSendPermission(data) {
    return http.put('/sendPermission/review', data)
}

export function getMyApplication() {
    return http.get('/sendPermission/myApplication')
}

export function withdrawApplication(permissionId) {
    return http.delete('/sendPermission/delete', { params: { permissionId } })
}
