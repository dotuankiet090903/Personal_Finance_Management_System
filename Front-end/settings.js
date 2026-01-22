const customColors = [
    // Reds & Pinks
    '#f87171',  // red-400
    '#fb7185',  // rose-400
    '#f472b6',  // pink-400
    '#e11d48',  // rose-600
    '#dc2626',  // red-600

    // Oranges & Ambers
    '#fb923c',  // orange-400
    '#fbbf24',  // amber-400
    '#f59e0b',  // amber-500
    '#ea580c',  // orange-600

    // Yellows
    '#facc15',  // yellow-400
    '#eab308',  // yellow-500
    '#fde047',  // yellow-300

    // Greens
    '#4ade80',  // green-400
    '#34d399',  // emerald-400
    '#22c55e',  // green-500
    '#10b981',  // emerald-500
    '#16a34a',  // green-600
    '#059669',  // emerald-600

    // Teals & Cyans
    '#2dd4bf',  // teal-400
    '#22d3ee',  // cyan-400
    '#14b8a6',  // teal-500
    '#06b6d4',  // cyan-500

    // Blues
    '#60a5fa',  // blue-400
    '#3b82f6',  // blue-500
    '#2563eb',  // blue-600
    '#0ea5e9',  // sky-500
    '#0284c7',  // sky-600

    // Indigos & Purples
    '#818cf8',  // indigo-400
    '#6366f1',  // indigo-500
    '#a78bfa',  // violet-400
    '#8b5cf6',  // violet-500
    '#c084fc',  // purple-400
    '#a855f7',  // purple-500

    // Grays
    '#9ca3af',  // gray-400
    '#6b7280',  // gray-500
    '#64748b',  // slate-500
    '#475569',  // slate-600
];
const customIcons = [
    // Money & Currency
    `<path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"/><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clip-rule="evenodd"/>`, // Dollar sign

    `<path fill-rule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"/>`, // Cash/bills

    `<path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z"/><path fill-rule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clip-rule="evenodd"/>`, // Credit card

    `<path fill-rule="evenodd" d="M5 2a2 2 0 00-2 2v14l3.5-2 3.5 2 3.5-2 3.5 2V4a2 2 0 00-2-2H5zm2.5 3a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm6.207.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4a1 1 0 00-1.414-1.414L13.5 6.586l-1.293-1.293z" clip-rule="evenodd"/>`, // Receipt

    // Shopping & Expenses
    `<path fill-rule="evenodd" d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z" clip-rule="evenodd"/>`, // Shopping bag

    `<path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3z"/>`, // Shopping cart

    `<path fill-rule="evenodd" d="M7 2a1 1 0 00-.707 1.707L7 4.414v3.758a1 1 0 01-.293.707l-4 4C.817 14.761 2.156 18 5.402 18h9.196c3.246 0 4.585-3.239 2.695-5.121l-4-4A1 1 0 0113 8.172V4.414l.707-.707A1 1 0 0013 2H7zm2 6.172V4h2v4.172a3 3 0 00.879 2.12l1.027 1.028a4 4 0 00-2.171.102l-.47.156a4 4 0 01-2.53 0l-.563-.187a1.993 1.993 0 00-.114-.035l1.063-1.063A3 3 0 009 8.172z" clip-rule="evenodd"/>`, // Food & drink

    // Transportation
    `<path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"/><path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.053-.32l-1.862-3.293A1 1 0 0015.22 6H14z"/>`, // Car

    `<path fill-rule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>`, // Ticket/travel

    // Home & Utilities
    `<path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/>`, // Home

    `<path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd"/>`, // Lightning/electricity

    // Work & Income
    `<path fill-rule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clip-rule="evenodd"/><path d="M2 13.692V16a2 2 0 002 2h12a2 2 0 002-2v-2.308A24.974 24.974 0 0110 15c-2.796 0-5.487-.46-8-1.308z"/>`, // Briefcase/work

    `<path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"/>`, // Document/invoice

    // Savings & Investment
    `<path d="M3 12v3c0 1.657 3.134 3 7 3s7-1.343 7-3v-3c0 1.657-3.134 3-7 3s-7-1.343-7-3z"/><path d="M3 7v3c0 1.657 3.134 3 7 3s7-1.343 7-3V7c0 1.657-3.134 3-7 3S3 8.657 3 7z"/><path d="M17 5c0 1.657-3.134 3-7 3S3 6.657 3 5s3.134-3 7-3 7 1.343 7 3z"/>`, // Savings/coins

    `<path fill-rule="evenodd" d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z"/>`, // Chart/growth

    `<path fill-rule="evenodd" d="M12 1.586l-4 4v12.828l4-4V1.586zM3.707 3.293A1 1 0 002 4v10a1 1 0 00.293.707L6 18.414V5.586L3.707 3.293zM17.707 5.293L14 1.586v12.828l2.293 2.293A1 1 0 0018 16V6a1 1 0 00-.293-.707z" clip-rule="evenodd"/>`, // Trending up

    // Health & Wellness
    `<path fill-rule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clip-rule="evenodd"/>`, // Heart/health

    `<path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>`, // Star/premium

    // Entertainment & Lifestyle
    `<path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"/>`, // Photo/memories

    `<path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z"/>`, // Music

    `<path fill-rule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clip-rule="evenodd"/><path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z"/>`, // Gift

    // Education & Learning
    `<path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z"/>`, // Education/graduation

    `<path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/>`, // Calendar/planning

    // Goals & Targets
    `<path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>`, // Check circle/goal

    `<path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/><path fill-rule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>`, // Checklist

    `<path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/>`, // Clock/time

    // Communication & Toast.errors
    `<path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/>`, // Bell/notification

    `<path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>`, // Info/Toast.error

    // Settings & Tools
    `<path fill-rule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd"/>`, // Settings

    `<path fill-rule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 0l-2 2a1 1 0 101.414 1.414L8 10.414l1.293 1.293a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>`, // Monitor/tracking
];

let categories = []
let user = []

const DEFAULT_AVATAR = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjhGQUZDIi8+CjxjaXJjbGUgY3g9IjUwIiBjeT0iNDAiIHI9IjE4IiBmaWxsPSIjQ0JENUUxIi8+CjxwYXRoIGQ9Ik0yMCA4MEMyMCA2NSAzMiA1NSA1MCA1NUM2OCA1NSA4MCA2NSA4MCA4MFYxMDBIMjBWODBaIiBmaWxsPSIjQ0JENUUxIi8+Cjwvc3ZnPg==';

document.addEventListener('DOMContentLoaded', async () => {
    await fetchCategories()
    fetchUserProfile()
    // --- Avatar Upload Logic ---
    let currentAvatar = null; // Stores base64 string
    const avatarInput = document.getElementById('avatarInput');
    const avatarPreview = document.getElementById('avatarPreview');
    const uploadAvatarBtn = document.getElementById('uploadAvatarBtn');
    const removeAvatarBtn = document.getElementById('removeAvatarBtn');
    // Trigger file input when upload button clicked
    if (uploadAvatarBtn) {
        uploadAvatarBtn.addEventListener('click', () => {
            avatarInput?.click();
        });
    }


    // Handle file selection
    if (avatarInput) {
        avatarInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            // Validate file type
            const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                Toast.error('Please upload a valid image file (JPG, PNG, GIF, or WebP)');
                return;
            }
            // Validate file size (2MB = 2 * 1024 * 1024 bytes)
            const maxSize = 2 * 1024 * 1024;
            if (file.size > maxSize) {
                Toast.error('Image size must be less than 2MB');
                return;
            }
            // Convert to base64
            const reader = new FileReader();
            reader.onload = (event) => {
                const base64String = event.target.result;
                currentAvatar = base64String;

                // Update preview
                if (avatarPreview) {
                    avatarPreview.src = base64String;
                }

                // Show remove button
                if (removeAvatarBtn) {
                    removeAvatarBtn.classList.remove('hidden');
                }

                // Auto-save avatar
                saveAvatar(base64String);
            };

            reader.readAsDataURL(file);
        });
    }
    // Handle remove avatar
    if (removeAvatarBtn) {
        removeAvatarBtn.addEventListener('click', () => {
            currentAvatar = null;

            // Reset to default avatar
            resetToDefaultAvatar();

            // Hide remove button
            removeAvatarBtn.classList.add('hidden');

            // Save null avatar
            saveAvatar('');
        });
    }
    // Save avatar to backend
    async function saveAvatar(avatarData) {
        try {
            const response = await apiFetch('/api/me', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    avatar: avatarData
                })
            });
            if (!response.ok) {
                Toast.error('Failed to save avatar.');
                return;
            }

            user.avatar = avatarData;

            NavAvatar.update(user);

        } catch (error) {
            Toast.error('Failed to save avatar. Please try again.');
        }
    }
    // Reset to default avatar using user's name
    function resetToDefaultAvatar() {
        if (avatarPreview) {
            avatarPreview.src = DEFAULT_AVATAR;
        }
    }
    // --- User Dropdown Logic ---
    const userMenuButton = document.getElementById('userMenuButton');
    const userDropdown = document.getElementById('userDropdown');
    const logoutBtn = document.getElementById('logoutBtn');

    // Toggle dropdown
    if (userMenuButton && userDropdown) {
        userMenuButton.addEventListener('click', (e) => {
            e.stopPropagation();
            userDropdown.classList.toggle('hidden');
        });
    }

    // Close when clicking outside
    document.addEventListener('click', (e) => {
        if (userDropdown && !userDropdown.classList.contains('hidden')) {
            if (!userMenuButton.contains(e.target) && !userDropdown.contains(e.target)) {
                userDropdown.classList.add('hidden');
            }
        }
    });

    // Handle logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            removeOverviewDateRange()
            localStorage.removeItem('token');
            window.location.href = 'login.html';
        });
    }

    // --- Sex Picker Logic ---
    let selectedSex = null;
    const sexPickerBtn = document.getElementById('sexPickerBtn');
    const sexDropdown = document.getElementById('sexDropdown');
    const selectedSexText = document.getElementById('selectedSexText');
    // Toggle sex dropdown
    if (sexPickerBtn) {
        sexPickerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            sexDropdown.classList.toggle('hidden');
            // Close other dropdowns
            document.getElementById('monthDropdown')?.classList.add('hidden');
            document.getElementById('dayDropdown')?.classList.add('hidden');
            document.getElementById('yearDropdown')?.classList.add('hidden');
        });
    }
    // Handle sex selection
    const sexOptions = document.querySelectorAll('.sex-option');
    sexOptions.forEach(option => {
        option.addEventListener('click', () => {
            const sex = option.dataset.sex;
            selectedSex = sex;
            // Update button text
            if (selectedSexText) {
                if (sex === '') {
                    selectedSexText.textContent = 'Select sex';
                    selectedSexText.classList.add('text-slate-400');
                    selectedSexText.classList.remove('text-slate-700');
                } else if (sex === 'male') {
                    selectedSexText.textContent = 'Male';
                    selectedSexText.classList.remove('text-slate-400');
                    selectedSexText.classList.add('text-slate-700');
                } else if (sex === 'female') {
                    selectedSexText.textContent = 'Female';
                    selectedSexText.classList.remove('text-slate-400');
                    selectedSexText.classList.add('text-slate-700');
                } else if (sex === 'other') {
                    selectedSexText.textContent = 'Other';
                    selectedSexText.classList.remove('text-slate-400');
                    selectedSexText.classList.add('text-slate-700');
                } else if (sex === 'prefer-not-to-say') {
                    selectedSexText.textContent = 'Prefer not to say';
                    selectedSexText.classList.remove('text-slate-400');
                    selectedSexText.classList.add('text-slate-700');
                }
            }
            // Close dropdown
            sexDropdown.classList.add('hidden');
        });
    });

    async function fetchUserProfile() {
        try {
            const res = await apiFetch('/api/me');
            if (res.ok) {
                user = await res.json();

                // Update navigation username
                NavAvatar.update(user);

                // Populate account settings form
                populateAccountForm();
            }
        } catch (err) {
            console.error('Error fetching user profile:', err);
        }
    }


    function populateAccountForm() {
        // Populate first name
        const firstNameInput = document.getElementById('firstName');
        if (firstNameInput && user.first_name) {
            firstNameInput.value = user.first_name;
        }
        // Populate last name
        const lastNameInput = document.getElementById('lastName');
        if (lastNameInput && user.last_name) {
            lastNameInput.value = user.last_name;
        }
        // Populate email (disabled field)
        const emailInput = document.getElementById('email');
        if (emailInput && user.email) {
            emailInput.value = user.email;
        }
        // Populate sex
        if (user.sex) {
            selectedSex = user.sex;
            const sexText = document.getElementById('selectedSexText');
            if (sexText) {
                const sexLabels = {
                    'male': 'Male',
                    'female': 'Female',
                    'other': 'Other',
                    'prefer-not-to-say': 'Prefer not to say'
                };
                sexText.textContent = sexLabels[user.sex] || 'Select sex';
                sexText.classList.remove('text-slate-400');
                sexText.classList.add('text-slate-700');
            }
        }
        // Populate date of birth
        if (user.dob) {
            const dobDate = new Date(user.dob);

            selectedMonth = (dobDate.getMonth() + 1).toString();
            selectedDay = dobDate.getDate().toString();
            selectedYear = dobDate.getFullYear().toString();
            const monthText = document.getElementById('selectedMonthText');
            const dayText = document.getElementById('selectedDayText');
            const yearText = document.getElementById('selectedYearText');
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];
            if (monthText) {
                monthText.textContent = monthNames[dobDate.getMonth()];
                monthText.classList.remove('text-slate-400');
                monthText.classList.add('text-slate-700');
            }
            if (dayText) {
                dayText.textContent = selectedDay;
                dayText.classList.remove('text-slate-400');
                dayText.classList.add('text-slate-700');
            }
            if (yearText) {
                yearText.textContent = selectedYear;
                yearText.classList.remove('text-slate-400');
                yearText.classList.add('text-slate-700');
            }
        }

        if (user.avatar) {
            currentAvatar = user.avatar;
            if (avatarPreview) {
                avatarPreview.src = user.avatar;
            }
            // Show remove button
            if (removeAvatarBtn) {
                removeAvatarBtn.classList.remove('hidden');
            }
        } else {
            // Use default anonymous avatar
            if (avatarPreview) {
                avatarPreview.src = DEFAULT_AVATAR;
            }
        }
    }

    // --- DOB Pickers Logic ---
    let selectedMonth = null;
    let selectedDay = null;
    let selectedYear = null;
    // Populate Day Dropdown
    function populateDayDropdown() {
        const dayDropdown = document.getElementById('dayDropdown');
        if (!dayDropdown) return;
        // Clear existing options (except "Not set")
        const notSetOption = dayDropdown.querySelector('[data-day=""]');
        dayDropdown.innerHTML = '';
        if (notSetOption) dayDropdown.appendChild(notSetOption);
        // Add days 1-31
        for (let day = 1; day <= 31; day++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.dataset.day = day;
            btn.className = 'day-option w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors';
            btn.textContent = day;
            dayDropdown.appendChild(btn);
        }
        // Attach event listeners
        attachDayListeners();
    }
    // Populate Year Dropdown
    function populateYearDropdown() {
        const yearDropdown = document.getElementById('yearDropdown');
        if (!yearDropdown) return;
        // Clear existing options (except "Not set")
        const notSetOption = yearDropdown.querySelector('[data-year=""]');
        yearDropdown.innerHTML = '';
        if (notSetOption) yearDropdown.appendChild(notSetOption);
        const currentYear = new Date().getFullYear();
        const minYear = currentYear - 100;
        const maxYear = currentYear - 13;
        // Add years (newest to oldest)
        for (let year = maxYear; year >= minYear; year--) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.dataset.year = year;
            btn.className = 'year-option w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors';
            btn.textContent = year;
            yearDropdown.appendChild(btn);
        }
        // Attach event listeners
        attachYearListeners();
    }
    // Month Picker
    const monthPickerBtn = document.getElementById('monthPickerBtn');
    const monthDropdown = document.getElementById('monthDropdown');
    const selectedMonthText = document.getElementById('selectedMonthText');
    if (monthPickerBtn) {
        monthPickerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            monthDropdown.classList.toggle('hidden');
            // Close others
            document.getElementById('dayDropdown')?.classList.add('hidden');
            document.getElementById('yearDropdown')?.classList.add('hidden');
            document.getElementById('sexDropdown')?.classList.add('hidden');
        });
    }
    // Month selection
    const monthOptions = document.querySelectorAll('.month-option');
    monthOptions.forEach(option => {
        option.addEventListener('click', () => {
            const month = option.dataset.month;
            selectedMonth = month;
            if (selectedMonthText) {
                if (month === '') {
                    selectedMonthText.textContent = 'Month';
                    selectedMonthText.classList.add('text-slate-400');
                    selectedMonthText.classList.remove('text-slate-700');
                } else {
                    selectedMonthText.textContent = option.textContent.trim();
                    selectedMonthText.classList.remove('text-slate-400');
                    selectedMonthText.classList.add('text-slate-700');
                }
            }
            monthDropdown.classList.add('hidden');
        });
    });
    // Day Picker
    const dayPickerBtn = document.getElementById('dayPickerBtn');
    const dayDropdown = document.getElementById('dayDropdown');
    const selectedDayText = document.getElementById('selectedDayText');
    if (dayPickerBtn) {
        dayPickerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dayDropdown.classList.toggle('hidden');
            // Close others
            document.getElementById('monthDropdown')?.classList.add('hidden');
            document.getElementById('yearDropdown')?.classList.add('hidden');
            document.getElementById('sexDropdown')?.classList.add('hidden');
        });
    }
    function attachDayListeners() {
        const dayOptions = document.querySelectorAll('.day-option');
        dayOptions.forEach(option => {
            option.addEventListener('click', () => {
                const day = option.dataset.day;
                selectedDay = day;
                if (selectedDayText) {
                    if (day === '') {
                        selectedDayText.textContent = 'Day';
                        selectedDayText.classList.add('text-slate-400');
                        selectedDayText.classList.remove('text-slate-700');
                    } else {
                        selectedDayText.textContent = day;
                        selectedDayText.classList.remove('text-slate-400');
                        selectedDayText.classList.add('text-slate-700');
                    }
                }
                dayDropdown.classList.add('hidden');
            });
        });
    }
    // Year Picker
    const yearPickerBtn = document.getElementById('yearPickerBtn');
    const yearDropdown = document.getElementById('yearDropdown');
    const selectedYearText = document.getElementById('selectedYearText');
    if (yearPickerBtn) {
        yearPickerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            yearDropdown.classList.toggle('hidden');
            // Close others
            document.getElementById('monthDropdown')?.classList.add('hidden');
            document.getElementById('dayDropdown')?.classList.add('hidden');
            document.getElementById('sexDropdown')?.classList.add('hidden');
        });
    }
    function attachYearListeners() {
        const yearOptions = document.querySelectorAll('.year-option');
        yearOptions.forEach(option => {
            option.addEventListener('click', () => {
                const year = option.dataset.year;
                selectedYear = year;
                if (selectedYearText) {
                    if (year === '') {
                        selectedYearText.textContent = 'Year';
                        selectedYearText.classList.add('text-slate-400');
                        selectedYearText.classList.remove('text-slate-700');
                    } else {
                        selectedYearText.textContent = year;
                        selectedYearText.classList.remove('text-slate-400');
                        selectedYearText.classList.add('text-slate-700');
                    }
                }
                yearDropdown.classList.add('hidden');
            });
        });
    }
    // Initialize dropdowns
    populateDayDropdown();
    populateYearDropdown();
    // Close all dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        if (!sexPickerBtn?.contains(e.target) && !sexDropdown?.contains(e.target)) {
            sexDropdown?.classList.add('hidden');
        }
        if (!monthPickerBtn?.contains(e.target) && !monthDropdown?.contains(e.target)) {
            monthDropdown?.classList.add('hidden');
        }
        if (!dayPickerBtn?.contains(e.target) && !dayDropdown?.contains(e.target)) {
            dayDropdown?.classList.add('hidden');
        }
        if (!yearPickerBtn?.contains(e.target) && !yearDropdown?.contains(e.target)) {
            yearDropdown?.classList.add('hidden');
        }
    });

    const updateSettingsBtn = document.getElementById('updateSettingsBtn');
    const firstNameInput = document.getElementById('firstName');
    const lastNameInput = document.getElementById('lastName');


    // Load saved settings if available (mock implementation)
    // In a real app, this would fetch from an API or localStorage

    updateSettingsBtn.addEventListener('click', async () => {
        // Get DOB values
        let dobValue = null;
        if (selectedMonth && selectedDay && selectedYear) {
            const month = selectedMonth.padStart(2, '0');
            const day = selectedDay.padStart(2, '0');
            dobValue = `${selectedYear}-${month}-${day}`;
        }

        const settings = {
            first_name: firstNameInput.value.trim() || null,
            last_name: lastNameInput.value.trim() || null,
            sex: selectedSex || null,
            dob: dobValue,
        };
        try {
            // Call API to update user profile
            const response = await apiFetch('/api/me', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(settings)
            });
            if (!response.ok) {
                throw new Error('Failed to update settings');
            }
            // Visual feedback - Success
            const originalText = updateSettingsBtn.innerText;
            updateSettingsBtn.innerText = 'Saved!';
            updateSettingsBtn.classList.add('bg-emerald-500', 'text-white', 'pointer-events-none');
            updateSettingsBtn.classList.remove('bg-slate-200', 'text-slate-600');
            // Refresh user profile to get updated data
            await fetchUserProfile();
            setTimeout(() => {
                updateSettingsBtn.classList.remove('bg-emerald-500', 'text-white', 'pointer-events-none');
                updateSettingsBtn.innerText = originalText;
                updateSettingsBtn.classList.add('bg-slate-200', 'text-slate-600');
            }, 2000);
        } catch (error) {
            console.error('Error updating settings:', error);

            // Visual feedback - Error
            const originalText = updateSettingsBtn.innerText;
            updateSettingsBtn.innerText = 'Failed!';
            updateSettingsBtn.classList.add('bg-rose-500', 'text-white', 'pointer-events-none');
            updateSettingsBtn.classList.remove('bg-slate-200', 'text-slate-600');
            setTimeout(() => {
                updateSettingsBtn.classList.remove('bg-rose-500', 'text-white', 'pointer-events-none');
                updateSettingsBtn.innerText = originalText;
                updateSettingsBtn.classList.add('bg-slate-200', 'text-slate-600');
            }, 2000);
        }
    });

    // --- Category Management ---
    let categoryToDelete = null; // Add this line

    // Fetch categories from server
    async function fetchCategories() {
        try {
            const response = await apiFetch('http://localhost:8000/api/categories');

            if (!response.ok) {
                throw new Error('Failed to fetch categories');
            }

            categories = [];

            const data = await response.json();
            categories = data;

            renderCategories();
        } catch (error) {
            console.error('Error fetching categories:', error);
            // Optionally show error message to user
        }
    }


    // Render a single category item
    function renderCategoryItem(category) {
        const cat = categories.find(c => c.id === category.id);

        return `
        <div class="flex items-center justify-between p-3 rounded-xl group transition-colors" data-category-id="${category.id}">
            <div class="flex  w-1/3 items-center grow gap-4">
                <div class="w-9 h-9 rounded-full flex items-center justify-center text-[${cat.color}]">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        ${cat.icon}
                    </svg>
                </div>
                <span class="text-sm text-slate-700 font-medium">${cat.name}</span>
            </div>
            <div class ="flex  w-1/3 items-center grow gap-6">
                <span class="text-xs text-slate-400 font-medium">${cat.transactions} transaction${cat.transactions > 1 ? 's' : ''}</span>
            </div>
            <div class="flex w-1/3 items-center justify-center grow">
                <div class="flex gap-2">
                    <button class="edit-category-btn p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors" data-category-id="${category.id}">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd" />
                        </svg>
                    </button>
                    <button class="delete-category-btn p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition-colors" data-category-id="${category.id}">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    `;
    }
    // Render all categories
    function renderCategories() {
        // Render income categories
        const incomeList = document.getElementById('incomeCategoriesList');
        if (incomeList) {
            incomeList.innerHTML = categories.filter(cat => cat.type === 'income').map(cat => renderCategoryItem(cat)).join('');
        }

        // Render expense categories
        const expenseList = document.getElementById('expenseCategoriesList');
        if (expenseList) {
            expenseList.innerHTML = categories.filter(cat => cat.type === 'expense').map(cat => renderCategoryItem(cat)).join('');
        }

        // Attach event listeners after rendering
        attachCategoryEventListeners();
    }
    // Attach event listeners to category buttons
    function attachCategoryEventListeners() {
        // Edit buttons
        document.querySelectorAll('.edit-category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const categoryId = e.currentTarget.dataset.categoryId;
                handleEditCategory(Number(categoryId));
            });
        });

        // Delete buttons
        document.querySelectorAll('.delete-category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const categoryId = e.currentTarget.dataset.categoryId;
                handleDeleteCategory(Number(categoryId));
            });
        });
    }
    // Handle edit category
    function handleEditCategory(categoryId) {
        console.log('Edit category:', categoryId);
        // TODO: Implement edit modal/form
    }
    // Handle delete category
    async function handleDeleteCategory(categoryId) {
        if (!confirm('Are you sure you want to delete this category?')) {
            return;
        }

        try {
            const response = await apiFetch(`http://localhost:8000/api/categories/${categoryId}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('Failed to delete category');
            }

            // Refresh categories
            await fetchCategories();
        } catch (error) {
            console.error('Error deleting category:', error);
            Toast.error('Failed to delete category');
        }
    }


    // --- Tab Switching Logic ---
    const linkAccount = document.getElementById('linkAccount');
    const linkCategories = document.getElementById('linkCategories');
    const accountSection = document.getElementById('accountSettingsSection');
    const categoriesSection = document.getElementById('categoriesSection');
    function switchTab(tabName) {
        if (tabName === 'account') {
            // Show Account, Hide Categories
            if (accountSection) accountSection.classList.remove('hidden');
            if (categoriesSection) categoriesSection.classList.add('hidden');

            // Update Sidebar Styles
            if (linkAccount) {
                linkAccount.classList.add('bg-emerald-50', 'text-emerald-600');
                linkAccount.classList.remove('text-slate-500', 'hover:bg-slate-100');
            }
            if (linkCategories) {
                linkCategories.classList.remove('bg-emerald-50', 'text-emerald-600');
                linkCategories.classList.add('text-slate-500', 'hover:bg-slate-100');
            }
        } else if (tabName === 'categories') {
            // Show Categories, Hide Account
            if (accountSection) accountSection.classList.add('hidden');
            if (categoriesSection) categoriesSection.classList.remove('hidden');
            // Update Sidebar Styles
            if (linkCategories) {
                linkCategories.classList.add('bg-emerald-50', 'text-emerald-600');
                linkCategories.classList.remove('text-slate-500', 'hover:bg-slate-100');
            }
            if (linkAccount) {
                linkAccount.classList.remove('bg-emerald-50', 'text-emerald-600');
                linkAccount.classList.add('text-slate-500', 'hover:bg-slate-100');
            }

            // Fetch and render categories
            fetchCategories();
        }
    }
    if (linkAccount) {
        linkAccount.addEventListener('click', (e) => {
            e.preventDefault();
            switchTab('account');
        });
    }
    if (linkCategories) {
        linkCategories.addEventListener('click', (e) => {
            e.preventDefault();
            switchTab('categories');
        });
    }


    // Delete category modal event listeners
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const deleteCategoryModal = document.getElementById('deleteCategoryModal');
    if (cancelDeleteBtn) {
        cancelDeleteBtn.addEventListener('click', hideDeleteModal);
    }
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', confirmDeleteCategory);
    }
    // Close modal when clicking backdrop
    if (deleteCategoryModal) {
        deleteCategoryModal.addEventListener('click', (e) => {
            if (e.target === deleteCategoryModal) {
                hideDeleteModal();
            }
        });
    }
    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !deleteCategoryModal.classList.contains('hidden')) {
            hideDeleteModal();
        }
    });

    // Show delete confirmation modal
    function showDeleteModal(categoryId, categoryName, transactionCount) {
        categoryToDelete = categoryId;

        const modal = document.getElementById('deleteCategoryModal');
        const nameSpan = document.getElementById('deleteCategoryName');
        const warningSpan = document.getElementById('deleteCategoryWarning');

        nameSpan.textContent = categoryName;

        if (transactionCount > 0) {
            warningSpan.textContent = `This category has ${transactionCount} transaction${transactionCount !== 1 ? 's' : ''}. Deleting it will also delete all associated transactions.`;
        } else {
            warningSpan.textContent = '';
        }

        modal.classList.remove('hidden');
    }
    // Hide delete confirmation modal
    function hideDeleteModal() {
        const modal = document.getElementById('deleteCategoryModal');
        modal.classList.add('hidden');
        categoryToDelete = null;
    }

    // Show delete confirmation modal
    function showDeleteModal(categoryId, categoryName, transactionCount) {
        categoryToDelete = categoryId;

        const modal = document.getElementById('deleteCategoryModal');
        const nameSpan = document.getElementById('deleteCategoryName');
        const warningSpan = document.getElementById('deleteCategoryWarning');

        nameSpan.textContent = categoryName;

        if (transactionCount > 0) {
            warningSpan.textContent = `This category has ${transactionCount} transaction${transactionCount !== 1 ? 's' : ''}. Deleting it will also delete all associated transactions.`;
        } else {
            warningSpan.textContent = '';
        }

        modal.classList.remove('hidden');
    }
    // Hide delete confirmation modal
    function hideDeleteModal() {
        const modal = document.getElementById('deleteCategoryModal');
        modal.classList.add('hidden');
        categoryToDelete = null;
    }

    // Handle delete category (show modal instead of confirm)
    function handleDeleteCategory(categoryId) {
        // Find the category to get its name and transaction count
        const category = categories.find(cat => cat.id === categoryId);

        if (!category) {
            console.error('Category not found:', categoryId);
            return;
        }

        showDeleteModal(category.id, category.name, category.transactionCount);
    }
    // Actually delete the category (called when user confirms)
    async function confirmDeleteCategory() {
        if (!categoryToDelete) return;

        try {
            const response = await apiFetch(`http://localhost:8000/api/categories/${categoryToDelete}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('Failed to delete category');
            }

            // Hide modal
            hideDeleteModal();

            // Refresh categories
            await fetchCategories();

            // Optional: Show success message
            console.log('Category deleted successfully');
        } catch (error) {
            console.error('Error deleting category:', error);
            Toast.error('Failed to delete category');
            hideDeleteModal();
        }
    }



    // --- Create New Category Logic ---
    let selectedIcon = customIcons[0]; // Default to first icon
    let selectedColor = customColors[0]; // Default to first color
    let selectedType = 'expense'; // Default to expense

    // Toggle Type Dropdown
    const typePickerBtn = document.getElementById('typePickerBtn');
    const typeDropdown = document.getElementById('typeDropdown');
    const selectedTypeText = document.getElementById('selectedTypeText');
    if (typePickerBtn) {
        typePickerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            typeDropdown.classList.toggle('hidden');
            // Close other dropdowns
            document.getElementById('iconDropdown')?.classList.add('hidden');
            document.getElementById('colorDropdown')?.classList.add('hidden');
        });
    }
    // Handle type selection
    const typeOptions = document.querySelectorAll('.type-option');
    typeOptions.forEach(option => {
        option.addEventListener('click', () => {
            const type = option.dataset.type;
            selectedType = type;

            // Update button text
            if (selectedTypeText) {
                selectedTypeText.textContent = type.charAt(0).toUpperCase() + type.slice(1);
            }

            // Close dropdown
            typeDropdown.classList.add('hidden');

            // Validate form (if needed)
            validateCategoryForm();
        });
    });
    // Close type dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!iconPickerBtn?.contains(e.target) && !iconDropdown?.contains(e.target)) {
            iconDropdown?.classList.add('hidden');
        }
        if (!colorPickerBtn?.contains(e.target) && !colorDropdown?.contains(e.target)) {
            colorDropdown?.classList.add('hidden');
        }
        if (!typePickerBtn?.contains(e.target) && !typeDropdown?.contains(e.target)) {
            typeDropdown?.classList.add('hidden');
        }
    });
    function validateCategoryForm() {
        const nameInput = document.getElementById('newCategoryName');
        const createBtn = document.getElementById('createCategoryBtn');

        // Check if all required fields have values
        const hasName = nameInput && nameInput.value.trim().length > 0;
        const hasIcon = selectedIcon !== null && selectedIcon !== '';
        const hasColor = selectedColor !== null && selectedColor !== '';
        const hasType = selectedType !== null && selectedType !== '';

        const isValid = hasName && hasIcon && hasColor && hasType;

        if (createBtn) {
            if (isValid) {
                // Enable button
                createBtn.disabled = false;
                createBtn.className = 'px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium rounded-lg transition-colors h-[42px]';
            } else {
                // Disable button
                createBtn.disabled = true;
                createBtn.className = 'px-4 py-2 bg-slate-200 text-slate-400 text-sm font-medium rounded-lg cursor-not-allowed h-[42px] transition-colors';
            }
        }
    }


    // Populate Icon Grid
    const iconGrid = document.getElementById('iconGrid');
    if (iconGrid) {
        customIcons.forEach((iconPath, index) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'w-10 h-10 rounded-lg border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 transition-colors flex items-center justify-center';
            btn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-slate-600" viewBox="0 0 20 20" fill="currentColor">
                ${iconPath}
            </svg>
        `;
            btn.addEventListener('click', () => {
                selectedIcon = iconPath;
                document.getElementById('selectedIconPreview').innerHTML = iconPath;
                document.getElementById('iconDropdown').classList.add('hidden');
                validateCategoryForm();
            });
            iconGrid.appendChild(btn);
        });
    }
    // Populate Color Grid
    const colorGrid = document.getElementById('colorGrid');
    if (colorGrid) {
        customColors.forEach((color) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'w-6 h-6 rounded-full border-2 border-slate-200 hover:border-slate-400 transition-colors';
            btn.style.backgroundColor = color;
            btn.addEventListener('click', () => {
                selectedColor = color;
                document.getElementById('selectedColorPreview').style.backgroundColor = color;
                document.getElementById('colorDropdown').classList.add('hidden');
                validateCategoryForm();
            });
            colorGrid.appendChild(btn);
        });
    }
    // Toggle Icon Dropdown
    const iconPickerBtn = document.getElementById('iconPickerBtn');
    const iconDropdown = document.getElementById('iconDropdown');
    if (iconPickerBtn) {
        iconPickerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            iconDropdown.classList.toggle('hidden');
            document.getElementById('colorDropdown').classList.add('hidden');
        });
    }
    // Toggle Color Dropdown
    const colorPickerBtn = document.getElementById('colorPickerBtn');
    const colorDropdown = document.getElementById('colorDropdown');
    if (colorPickerBtn) {
        colorPickerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            colorDropdown.classList.toggle('hidden');
            iconDropdown.classList.add('hidden');
        });
    }
    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        if (!iconPickerBtn?.contains(e.target) && !iconDropdown?.contains(e.target)) {
            iconDropdown?.classList.add('hidden');
        }
        if (!colorPickerBtn?.contains(e.target) && !colorDropdown?.contains(e.target)) {
            colorDropdown?.classList.add('hidden');
        }
    });
    // Create Category Button
    const createCategoryBtn = document.getElementById('createCategoryBtn');
    const newCategoryName = document.getElementById('newCategoryName');


    newCategoryName.addEventListener('input', validateCategoryForm);
    if (createCategoryBtn) {
        createCategoryBtn.addEventListener('click', async () => {
            const name = newCategoryName.value.trim();
            const type = selectedType;
            if (!name) {
                Toast.error('Please enter a category name');
                return;
            }
            try {
                const response = await apiFetch('http://localhost:8000/api/categories', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name: name,
                        type: type,
                        icon: selectedIcon,
                        color: selectedColor
                    })
                });
                if (!response.ok) {
                    throw new Error('Failed to create category');
                }
                // Clear form
                newCategoryName.value = '';
                selectedType = 'expense';

                // Reset to defaults
                selectedIcon = customIcons[0];
                selectedColor = customColors[0];
                document.getElementById('selectedIconPreview').innerHTML = customIcons[0];
                document.getElementById('selectedColorPreview').style.backgroundColor = customColors[0];
                // Refresh categories list
                validateCategoryForm();
                await fetchCategories();
                // Show success message
                console.log('Category created successfully');

            } catch (error) {
                console.error('Error creating category:', error);
                Toast.error('Failed to create category');
            }
        });
    }


    // --- Delete Account Modal Logic ---
    let deleteAccountConfirmed = false;
    // Show delete account modal
    function showDeleteAccountModal() {
        const modal = document.getElementById('deleteAccountModal');
        const confirmInput = document.getElementById('deleteAccountConfirmInput');
        const confirmBtn = document.getElementById('confirmDeleteAccountBtn');

        if (modal) {
            modal.classList.remove('hidden');
            // Reset input and button state
            if (confirmInput) confirmInput.value = '';
            if (confirmBtn) {
                confirmBtn.disabled = true;
                confirmBtn.className = 'flex-1 px-4 py-2.5 bg-slate-300 text-slate-500 rounded-lg font-medium cursor-not-allowed transition-colors';
            }
        }
    }
    // Hide delete account modal
    function hideDeleteAccountModal() {
        const modal = document.getElementById('deleteAccountModal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }
    // Validate confirmation input
    function validateDeleteAccountInput() {
        const confirmInput = document.getElementById('deleteAccountConfirmInput');
        const confirmBtn = document.getElementById('confirmDeleteAccountBtn');

        if (confirmInput && confirmBtn) {
            const isValid = confirmInput.value.trim() === 'DELETE';

            if (isValid) {
                confirmBtn.disabled = false;
                confirmBtn.className = 'flex-1 px-4 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-lg font-medium transition-colors';
            } else {
                confirmBtn.disabled = true;
                confirmBtn.className = 'flex-1 px-4 py-2.5 bg-slate-300 text-slate-500 rounded-lg font-medium cursor-not-allowed transition-colors';
            }
        }
    }
    // Handle account deletion
    async function handleDeleteAccount() {
        try {
            const response = await apiFetch('http://localhost:8000/api/me', {
                method: 'DELETE'
            });
            if (!response.ok) {
                throw new Error('Failed to delete account');
            }
            // Clear all local storage
            localStorage.clear();

            // Redirect to login/signup page
            window.location.href = 'login.html';

        } catch (error) {
            console.error('Error deleting account:', error);
            Toast.error('Failed to delete account. Please try again.');
            hideDeleteAccountModal();
        }
    }

    // Delete Account Button
    const deleteAccountBtn = document.getElementById('deleteAccountBtn');
    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showDeleteAccountModal();
        });
    }
    // Cancel Delete Account
    const cancelDeleteAccountBtn = document.getElementById('cancelDeleteAccountBtn');
    if (cancelDeleteAccountBtn) {
        cancelDeleteAccountBtn.addEventListener('click', hideDeleteAccountModal);
    }
    // Confirm Delete Account
    const confirmDeleteAccountBtn = document.getElementById('confirmDeleteAccountBtn');
    if (confirmDeleteAccountBtn) {
        confirmDeleteAccountBtn.addEventListener('click', async () => {
            if (!confirmDeleteAccountBtn.disabled) {
                await handleDeleteAccount();
            }
        });
    }
    // Validate confirmation input in real-time
    const deleteAccountConfirmInput = document.getElementById('deleteAccountConfirmInput');
    if (deleteAccountConfirmInput) {
        deleteAccountConfirmInput.addEventListener('input', validateDeleteAccountInput);
    }
    // Close modal when clicking backdrop
    const deleteAccountModal = document.getElementById('deleteAccountModal');
    if (deleteAccountModal) {
        deleteAccountModal.addEventListener('click', (e) => {
            if (e.target === deleteAccountModal) {
                hideDeleteAccountModal();
            }
        });
    }
});


