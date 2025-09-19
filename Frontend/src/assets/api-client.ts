import axios from 'axios';

const ApiClient = axios.create({
    baseURL: "http://localhost:5000"
});

export default ApiClient