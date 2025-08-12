// Frontend logout example using axios
// This is how you should implement logout in your React/Vue frontend

import axios from 'axios';

// Configure axios instance for your API
const api = axios.create({
    baseURL: '/api/v1/admin', // Use relative path since you're using proxy
    withCredentials: true, // This is crucial for cookies
    headers: {
        'Content-Type': 'application/json'
    }
});

// Logout function
const handleLogout = async () => {
    try {
        console.log('Attempting logout...');
        
        const response = await api.get('/adminLogout');
        
        console.log('Logout successful:', response.data);
        
        // Clear any local storage or state
        localStorage.removeItem('user');
        localStorage.removeItem('isAuthenticated');
        
        // Redirect to login page
        window.location.href = '/login';
        // Or use your router: router.push('/login')
        
    } catch (error) {
        console.error('Logout failed:', error);
        
        if (error.response) {
            // Server responded with error status
            console.error('Error status:', error.response.status);
            console.error('Error data:', error.response.data);
            
            if (error.response.status === 401) {
                // User not authenticated, redirect to login
                window.location.href = '/login';
            }
        } else if (error.request) {
            // Request was made but no response received
            console.error('No response received');
        } else {
            // Something else happened
            console.error('Error:', error.message);
        }
    }
};

// Example usage in a React component
/*
import React from 'react';

const LogoutButton = () => {
    const handleClick = () => {
        handleLogout();
    };

    return (
        <button onClick={handleClick}>
            Logout
        </button>
    );
};

export default LogoutButton;
*/

// Example usage in a Vue component
/*
<template>
    <button @click="handleLogout">Logout</button>
</template>

<script>
export default {
    methods: {
        async handleLogout() {
            await handleLogout();
        }
    }
}
</script>
*/

export default handleLogout; 