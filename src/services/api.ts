import axios from "axios";

const API_URL = "http://localhost:3000/api";

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});


api.interceptors.request.use((config) => {
    console.log('API Request:', config.method, config.url);
    return config
}, error => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
})


api.interceptors.response.use((response) => {
    console.log('API Response:', response.status);
    return response;
},
    error => {
        if (error.response) {
            console.log('API Response Error:', error.response.status);
            if (error.response.status === 409) {
                error.isConflict = true;
            } else if (error.request) {
                console.log('Network Error:', error.message);
            }
        }
        return Promise.reject(error);
    }
)