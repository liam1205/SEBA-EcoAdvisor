const API_BASE_URL = 'http://localhost:5000/api'; // change if needed
import { Role } from '../src/types/Role';

const getToken = () => {
    const user = localStorage.getItem('user');
    if (user) {
        try {
            return JSON.parse(user).token;
        } catch {
            return null;
        }
    }
    return null;
};

const request = async <T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
    url: string,
    data?: any,
): Promise<T> => {
    const isFormData = data instanceof FormData;

    const token = getToken();

    const options: RequestInit = {
        method,
        headers: isFormData
            ? {
                  ...(token && { Authorization: `Bearer ${token}` }),
              }
            : {
                  'Content-Type': 'application/json',
                  ...(token && { Authorization: `Bearer ${token}` }),
              },
        body: data ? (isFormData ? data : JSON.stringify(data)) : undefined,
    };

    const res = await fetch(`${API_BASE_URL}${url}`, options);

    if (res.status === 498) {
        // check user role and redirect to the appropriate login page
        var redirectUrl = '/#login';
        const user = localStorage.getItem('user');
        localStorage.removeItem('user');
        // store message to show on login page, that the session has expired
        localStorage.setItem(
            'message',
            'Your session has expired. Please log in again.',
        );

        if (user) {
            const parsedUser = JSON.parse(user);
            if (parsedUser.role == Role.HouseOwner) {
                redirectUrl = '/houseowner-portal/login';
                window.location.href = redirectUrl;
                throw new Error('Unauthorized: Token expired or invalid');
            } else {
                window.location.href = redirectUrl;
                throw new Error('Unauthorized: Token expired or invalid');
            }
        }
    }

    if (!res.ok) throw new Error(await res.text());
    if (res.headers.get('Content-Type')?.includes('application/pdf')) {
        return res.blob() as T;
    }
    const text = await res.text();
    if (!text) return {} as T;
    return JSON.parse(text);
};

export const http = {
    get: <T>(url: string) => request<T>('GET', url),
    post: <T>(url: string, data: any) => request<T>('POST', url, data),
    put: <T>(url: string, data: any) => request<T>('PUT', url, data),
    patch: <T>(url: string, data?: any) => request<T>('PATCH', url, data),
    delete: <T>(url: string) => request<T>('DELETE', url),
};
