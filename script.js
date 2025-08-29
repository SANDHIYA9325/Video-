// Complete Video Platform JavaScript - All 6 Tasks

// Global State
let appState = {
    user: {
        isLoggedIn: false,
        email: '',
        state: '',
        plan: 'free',
        videoTimeUsed: 0,
        dailyDownloads: 0,
        downloads: [],
        recordings: []
    },
    video: {
        currentIndex: 0,
        videos: [
            {
                url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
                title: 'Sample Video 1'
            },
            {
                url: 'https://www.w3schools.com/html/mov_bbb.mp4',
                title: 'Big Buck Bunny'
            },
            {
                url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
                title: 'Elephants Dream'
            }
        ]
    },
    voip: {
        isConnected: false,
        isRecording: false,
        screenShare: false
    },
    comments: [
        {
            id: 1,
            text: 'Great video! Very informative.',
            author: 'User1',
            city: 'Mumbai',
            language: 'en',
            likes: 5,
            dislikes: 0,
            timestamp: new Date(Date.now() - 3600000).toLocaleString()
        },
        {
            id: 2,
            text: 'बहुत अच्छा वीडियो है!',
            author: 'User2',
            city: 'Delhi',
            language: 'hi',
            likes: 3,
            dislikes: 1,
            timestamp: new Date(Date.now() - 1800000).toLocaleString()
        }
    ]
};

let tapTimer = null;
let tapCount = 0;
let generatedOTP = '';

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setInterval(updateTimeAndLocation, 1000);
});

function initializeApp() {
    updateTimeAndLocation();
    applyTheme();
    initializeVideoPlayer();
    displayComments();
    loadUserData();
    
    // Show initial section
    showNotification('Welcome to Video Platform! Please login to continue.', 'info');
}

// Task 4: Time-based Theme and Location-based Authentication
function updateTimeAndLocation() {
    const now = new Date();
    const timeString = now.toLocaleTimeString();
    document.getElementById('currentTime').textContent = `⏰ ${timeString}`;
    
    // Simulate location detection
    const locations = [
        'Chennai, Tamil Nadu',
        'Mumbai, Maharashtra', 
        'Bangalore, Karnataka',
        'Delhi, Delhi',
        'Kolkata, West Bengal',
        'Hyderabad, Telangana'
    ];
    const randomLocation = locations[Math.floor(Math.random() * locations.length)];
    document.getElementById('userLocation').textContent = `📍 ${randomLocation}`;
    
    applyTheme();
}

function applyTheme() {
    const now = new Date();
    const hour = now.getHours();
    const location = document.getElementById('userLocation').textContent;
    
    const southernStates = ['Tamil Nadu', 'Kerala', 'Karnataka', 'Andhra Pradesh', 'Telangana'];
    const isSouthern = southernStates.some(state => location.includes(state));
    const isTimeRange = hour >= 10 && hour <= 12;
    
    document.body.className = '';
    if (isSouthern && isTimeRange) {
        document.body.classList.add('white-theme');
    } else {
        document.body.classList.add('dark-theme');
    }
}

function sendOTP() {
    const state = document.getElementById('userState').value;
    const email = document.getElementById('userEmail').value;
    const mobile = document.getElementById('userMobile').value;
    
    if (!state || !email || !mobile) {
        showNotification('Please fill all fields', 'error');
        return;
    }
    
    // Validate email and mobile
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const mobileRegex = /^[0-9]{10}$/;
    
    if (!emailRegex.test(email)) {
        showNotification('Please enter valid email', 'error');
        return;
    }
    
    if (!mobileRegex.test(mobile)) {
        showNotification('Please enter valid 10-digit mobile number', 'error');
        return;
    }
    
    const southernStates = ['tamil-nadu', 'kerala', 'karnataka', 'andhra-pradesh', 'telangana'];
    const isSouthern = southernStates.includes(state);
    
    // Generate 6-digit OTP
    generatedOTP = Math.floor(100000 + Math.random() * 900000).toString();
    
    const method = isSouthern ? 'Email' : 'SMS';
    const target = isSouthern ? email : mobile;
    
    document.getElementById('authStatus').innerHTML = `
        <div class="status status-success">
            ✅ OTP sent via ${method} to ${target}
            <br><strong>Your OTP: ${generatedOTP}</strong>
        </div>
    `;
    
    showNotification(`OTP sent via ${method}: ${generatedOTP}`, 'success');
}

function loginUser() {
    const email = document.getElementById('userEmail').value;
    const state = document.getElementById('userState').value;
    const otp = document.getElementById('otpInput').value;
    
    if (!email || !state || !otp) {
        showNotification('Please fill all fields', 'error');
        return;
    }
    
    if (otp !== generatedOTP) {
        showNotification('Invalid OTP! Please check and try again.', 'error');
        return;
    }
    
    // Login successful
    appState.user.isLoggedIn = true;
    appState.user.email = email;
    appState.user.state = state;
    
    document.getElementById('authSection').style.display = 'none';
    document.getElementById('mainContent').classList.remove('hidden');
    
    updatePlanDisplay();
    saveUserData();
    showNotification('Login successful! Welcome to Video Platform! 🎉', 'success');
}

// Task 3: Plan Management with Payment
function selectPlan(planType) {
    if (!appState.user.isLoggedIn) {
        showNotification('Please login first', 'error');
        return;
    }
    
    const plans = {
        free: { price: 0, timeLimit: 5 },
        bronze: { price: 10, timeLimit: 7 },
        silver: { price: 50, timeLimit: 10 },
        gold: { price: 100, timeLimit: Infinity }
    };
    
    if (plans[planType].price === 0) {
        updateUserPlan(planType);
        return;
    }
    
    // Razorpay payment integration
    const options = {
        key: 'rzp_test_1DP5mmOlF5G5ag', // Test key
        amount: plans[planType].price * 100, // Convert to paise
        currency: 'INR',
        name: 'Video Platform',
        description: `${planType.charAt(0).toUpperCase() + planType.slice(1)} Plan Subscription`,
        image: 'https://via.placeholder.com/100x100/667eea/ffffff?text=VP',
        handler: function (response) {
            updateUserPlan(planType);
            sendInvoiceEmail(planType, plans[planType].price, response.razorpay_payment_id);
            showNotification(`Payment successful! Upgraded to ${planType} plan! 🎉`, 'success');
        },
        prefill: {
            name: 'User',
            email: appState.user.email,
            contact: '9999999999'
        },
        theme: {
            color: '#667eea'
        },
        modal: {
            ondismiss: function() {
                showNotification('Payment cancelled', 'warning');
            }
        }
    };
    
    try {
        const rzp = new Razorpay(options);
        rzp.open();
    } catch (error) {
        showNotification('Payment gateway not available. Plan upgraded for demo!', 'info');
        updateUserPlan(planType);
    }
}

function updateUserPlan(planType) {
    appState.user.plan = planType;
    appState.user.videoTimeUsed = 0;
    
    // Update UI
    document.querySelectorAll('.plan-card').forEach(card => {
        card.classList.remove('active');
    });
    
    document.querySelector(`[data-plan="${planType}"]`).classList.add('active');
    updatePlanDisplay();
    saveUserData();
}

function updatePlanDisplay() {
    const planLimits = {
        free: '5:00',
        bronze: '7:00', 
        silver: '10:00',
        gold: 'Unlimited'
    };
    
    document.getElementById('currentPlan').textContent = 
        appState.user.plan.charAt(0).toUpperCase() + appState.user.plan.slice(1);
    document.getElementById('timeRemaining').textContent = planLimits[appState.user.plan];
}

function sendInvoiceEmail(plan, amount, paymentId) {
    // Simulate email sending
    console.log('Sending invoice email...');
    setTimeout(() => {
        showNotification('📧 Invoice sent to your email!', 'info');
    }, 1500);
}

// Task 5: Custom Video Player with Gesture Controls
function initializeVideoPlayer() {
    const videoContainer = document.getElementById('videoContainer');
    const video = document.getElementById('videoPlayer');
    
    // Load first video
    video.src = appState.video.videos[0].url;
    
    // Add click/touch event listeners
    videoContainer.addEventListener('click', handleVideoClick);
    videoContainer.addEventListener('touchend', handleVideoClick);
    
    // Prevent default video controls behavior
    video.addEventListener('click', (e) => e.stopPropagation());
    
    // Time tracking for plan limits
    video.addEventListener('timeupdate', trackVideoTime);
}

function handleVideoClick(event) {
    event.preventDefault();
    
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX || event.changedTouches[0].clientX;
    const clickX = x - rect.left;
    const containerWidth = rect.width;
    
    tapCount++;
    
    if (tapTimer) clearTimeout(tapTimer);
    
    tapTimer = setTimeout(() => {
        if (tapCount === 1) {
            handleSingleTap(clickX, containerWidth);
        } else if (tapCount === 2) {
            handleDoubleTap(clickX, containerWidth);
        } else if (tapCount === 3) {
            handleTripleTap(clickX, containerWidth);
        }
        tapCount = 0;
    }, 300);
}

function handleSingleTap(clickX, width) {
    const centerZone = width / 3;
    
    if (clickX > centerZone && clickX < width - centerZone) {
        // Center tap - play/pause
        playPause();
        showGestureIndicator('⏯️ Play/Pause');
    }
}

function handleDoubleTap(clickX, width) {
    const centerZone = width / 3;
    
    if (clickX < centerZone) {
        // Left double tap - skip back 10s
        skipBack();
        showGestureIndicator('⏪ -10 seconds');
    } else if (clickX > width - centerZone) {
        // Right double tap - skip forward 10s
        skipForward();
        showGestureIndicator('⏩ +10 seconds');
    }
}

function handleTripleTap(clickX, width) {
    const centerZone = width / 3;
    
    if (clickX > centerZone && clickX < width - centerZone) {
        // Center triple tap - next video
        nextVideo();
        showGestureIndicator('⏭️ Next Video');
    } else if (clickX < centerZone) {
        // Left triple tap - show comments
        showSection('comments');
        showGestureIndicator('💬 Comments');
    } else if (clickX > width - centerZone) {
        // Right triple tap - close website
        if (confirm('Are you sure you want to close?')) {
            window.close();
        }
        showGestureIndicator('❌ Close');
    }
}

function showGestureIndicator(text) {
    const indicator = document.createElement('div');
    indicator.className = 'gesture-indicator';
    indicator.textContent = text;
    document.getElementById('videoContainer').appendChild(indicator);
    
    setTimeout(() => {
        indicator.remove();
    }, 1500);
}

function playPause() {
    const video = document.getElementById('videoPlayer');
    if (video.paused) {
        video.play();
    } else {
        video.pause();
    }
}

function skipBack() {
    const video = document.getElementById('videoPlayer');
    video.currentTime = Math.max(0, video.currentTime - 10);
}

function skipForward() {
    const video = document.getElementById('videoPlayer');
    video.currentTime = Math.min(video.duration, video.currentTime + 10);
}

function nextVideo() {
    appState.video.currentIndex = (appState.video.currentIndex + 1) % appState.video.videos.length;
    const nextVid = appState.video.videos[appState.video.currentIndex];
    
    const video = document.getElementById('videoPlayer');
    video.src = nextVid.url;
    video.load();
    
    document.getElementById('videoSelect').selectedIndex = appState.video.currentIndex;
    showNotification(`Now playing: ${nextVid.title}`, 'info');
}

function changeVideo() {
    const select = document.getElementById('videoSelect');
    appState.video.currentIndex = select.selectedIndex;
    
    const video = document.getElementById('videoPlayer');
    video.src = appState.video.videos[appState.video.currentIndex].url;
    video.load();
}

function trackVideoTime() {
    if (!appState.user.isLoggedIn || appState.user.plan === 'gold') return;
    
    const timeLimits = { free: 300, bronze: 420, silver: 600 }; // in seconds
    const limit = timeLimits[appState.user.plan];
    
    appState.user.videoTimeUsed++;
    
    if (appState.user.videoTimeUsed >= limit) {
        const video = document.getElementById('videoPlayer');
        video.pause();
        showNotification('⏰ Video time limit reached! Please upgrade your plan.', 'warning');
        
        // Reset time for next session
        appState.user.videoTimeUsed = 0;
    }
}

// Task 2: Download Feature with Premium Integration
function downloadVideo() {
    if (!appState.user.isLoggedIn) {
        showNotification('Please login first', 'error');
        return;
    }
    
    if (appState.user.plan === 'free' && appState.user.dailyDownloads >= 1) {
        showNotification('Daily download limit reached! Upgrade to premium for unlimited downloads.', 'warning');
        return;
    }
    
    const currentVideo = appState.video.videos[appState.video.currentIndex];
    const downloadBtn = document.getElementById('downloadBtn');
    
    // Disable button and show loading
    downloadBtn.disabled = true;
    downloadBtn.textContent = '⏳ Downloading...';
    downloadBtn.classList.add('loading');
    
    // Simulate download process
    setTimeout(() => {
        appState.user.dailyDownloads++;
        appState.user.downloads.push({
            title: currentVideo.title,
            url: currentVideo.url,
            date: new Date().toLocaleString(),
            size: '15.2 MB'
        });
        
        updateDownloadDisplay();
        saveUserData();
        
        // Reset button
        downloadBtn.disabled = false;
        downloadBtn.textContent = '📥 Download Video';
        downloadBtn.classList.remove('loading');
        
        showNotification(`✅ ${currentVideo.title} downloaded successfully!`, 'success');
        updateDownloadsList();
        
    }, 2000);
}

function updateDownloadDisplay() {
    const limit = appState.user.plan === 'free' ? 1 : '∞';
    document.getElementById('downloadCount').textContent = `${appState.user.dailyDownloads}/${limit}`;
    
    const premiumStatus = appState.user.plan === 'free' ? 'Not Active' : 'Active';
    document.getElementById('premiumStatus').textContent = premiumStatus;
}

function updateDownloadsList() {
    const downloadsList = document.getElementById('downloadsList');
    downloadsList.innerHTML = '';
    
    if (appState.user.downloads.length === 0) {
        downloadsList.innerHTML = '<p style="text-align:center;opacity:0.7;">No downloads yet</p>';
        return;
    }
    
    appState.user.downloads.forEach((download, index) => {
        const item = document.createElement('div');
        item.className = 'download-item';
        item.innerHTML = `
            <div>
                <strong>${download.title}</strong>
                <br><small>${download.date} • ${download.size}</small>
            </div>
            <button class="btn btn-primary" onclick="playDownload(${index})">▶️ Play</button>
        `;
        downloadsList.appendChild(item);
    });
}

function playDownload(index) {
    const download = appState.user.downloads[index];
    const video = document.getElementById('videoPlayer');
    video.src = download.url;
    video.load();
    showSection('video');
    showNotification(`Playing: ${download.title}`, 'info');
}

function upgradeToPremium() {
    selectPlan('gold');
}

// Task 1: Comments System with Translation and Moderation
function postComment() {
    const commentText = document.getElementById('commentText').value.trim();
    const language = document.getElementById('commentLang').value;
    
    if (!commentText) {
        showNotification('Please enter a comment', 'error');
        return;
    }
    
    // Check for special characters (as per requirement)
    const specialCharPattern = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/;
    if (specialCharPattern.test(commentText)) {
        showNotification('Comments with special characters are not allowed', 'error');
        document.getElementById('commentText').classList.add('error');
        setTimeout(() => {
            document.getElementById('commentText').classList.remove('error');
        }, 2000);
        return;
    }
    
    const cities = ['Mumbai', 'Delhi', 'Chennai', 'Bangalore', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad'];
    const randomCity = cities[Math.floor(Math.random() * cities.length)];
    
    const newComment = {
        id: appState.comments.length + 1,
        text: commentText,
        author: appState.user.email || 'Anonymous',
        city: randomCity,
        language: language,
        likes: 0,
        dislikes: 0,
        timestamp: new Date().toLocaleString()
    };
    
    appState.comments.push(newComment);
    document.getElementById('commentText').value = '';
    displayComments();
    showNotification('Comment posted successfully! 💬', 'success');
}

function displayComments() {
    const commentsList = document.getElementById('commentsList');
    commentsList.innerHTML = '';
    
    // Filter out comments with 2+ dislikes
    const visibleComments = appState.comments.filter(comment => comment.dislikes < 2);
    
    if (visibleComments.length === 0) {
        commentsList.innerHTML = '<p style="text-align:center;opacity:0.7;">No comments yet. Be the first to comment!</p>';
        return;
    }
    
    visibleComments.forEach(comment => {
        const commentDiv = document.createElement('div');
        commentDiv.className = 'comment fade-in';
        commentDiv.innerHTML = `
            <div class="comment-header">
                <span><strong>${comment.author}</strong> from ${comment.city}</span>
                <span>${comment.timestamp}</span>
            </div>
            <div class="comment-text" data-lang="${comment.language}">
                ${comment.text}
            </div>
            <div class="comment-actions">
                <button onclick="likeComment(${comment.id})">👍 ${comment.likes}</button>
                <button onclick="dislikeComment(${comment.id})">👎 ${comment.dislikes}</button>
                <button onclick="translateComment(${comment.id})">🌍 Translate</button>
            </div>
        `;
        commentsList.appendChild(commentDiv);
    });
}

function likeComment(commentId) {
    const comment = appState.comments.find(c => c.id === commentId);
    if (comment) {
        comment.likes++;
        displayComments();
        showNotification('Comment liked! 👍', 'success');
    }
}

function dislikeComment(commentId) {
    const comment = appState.comments.find(c => c.id === commentId);
    if (comment) {
        comment.dislikes++;
        if (comment.dislikes >= 2) {
            showNotification('Comment removed due to excessive dislikes', 'info');
        }
        displayComments();
    }
}

function translateComment(commentId) {
    const targetLang = document.getElementById('translateLang').value;
    if (!targetLang) {
        showNotification('Please select target language for translation', 'error');
        return;
    }
    
    const comment = appState.comments.find(c => c.id === commentId);
    if (comment) {
        // Mock translation responses
        const translations = {
            'en': 'This is a translated comment in English.',
            'hi': 'यह हिंदी में अनुवादित टिप्पणी है।',
            'ta': 'இது தமிழில் மொழிபெயர்க்கப்பட்ட கருத்து.',
            'te': 'ఇది తెలుగులో అనువదించబడిన వ్యాఖ్య.',
            'kn': 'ಇದು ಕನ್ನಡದಲ್ಲಿ ಅನುವಾದಿಸಲಾದ ಕಾಮೆಂಟ್.',
            'ml': 'ഇത് മലയാളത്തിൽ വിവർത്തനം ചെയ്ത അഭിപ്രായമാണ്.'
        };
        
        const translatedText = translations[targetLang] || comment.text;
        comment.text = `[Translated to ${targetLang}] ${translatedText}`;
        comment.language = targetLang;
        
        displayComments();
        showNotification(`Comment translated to ${targetLang}! 🌍`, 'success');
    }
}

function translateAllComments() {
    const targetLang = document.getElementById('translateLang').value;
    if (!targetLang) {
        showNotification('Please select target language', 'error');
        return;
    }
    
    let translatedCount = 0;
    appState.comments.forEach(comment => {
        if (comment.language !== targetLang && comment.dislikes < 2) {
            translateComment(comment.id);
            translatedCount++;
        }
    });
    
    if (translatedCount > 0) {
        showNotification(`${translatedCount} comments translated! 🌍`, 'success');
    } else {
        showNotification('No comments to translate', 'info');
    }
}

// Task 6: VoIP Video Calling with Screen Share and Recording
function startCall() {
    const friendId = document.getElementById('friendId').value.trim();
    if (!friendId) {
        showNotification('Please enter friend\'s ID', 'error');
        return;
    }
    
    appState.voip.isConnected = true;
    
    document.getElementById('callStatus').innerHTML = `
        <div class="status status-success">
            📞 Video call connected with <strong>${friendId}</strong>
            <br>🎥 Both cameras are active
        </div>
    `;
    
    // Simulate video streams
    document.getElementById('localStream').innerHTML = `
        <div style="padding: 20px; text-align: center;">
            <div style="font-size: 3em;">📹</div>
            <div>Your Video</div>
            <div style="font-size: 0.8em; opacity: 0.7;">Camera: ON</div>
        </div>
    `;
    document.getElementById('localStream').classList.add('active');
    
    document.getElementById('remoteStream').innerHTML = `
        <div style="padding: 20px; text-align: center;">
            <div style="font-size: 3em;">👤</div>
            <div>${friendId}</div>
            <div style="font-size: 0.8em; opacity: 0.7;">Camera: ON</div>
        </div>
    `;
    document.getElementById('remoteStream').classList.add('active');
    
    showNotification(`📞 Video call started with ${friendId}!`, 'success');
}

function shareScreen() {
    if (!appState.voip.isConnected) {
        showNotification('Please start a call first', 'error');
        return;
    }
    
    appState.voip.screenShare = !appState.voip.screenShare;
    
    if (appState.voip.screenShare) {
        document.getElementById('localStream').innerHTML = `
            <div style="padding: 20px; text-align: center;">
                <div style="font-size: 3em;">🖥️</div>
                <div>Screen Share</div>
                <div style="font-size: 0.8em; opacity: 0.7;">Sharing: Video Platform</div>
            </div>
        `;
        
        document.getElementById('callStatus').innerHTML += `
            <div class="status status-info">
                🖥️ Screen sharing active - Friend can see your screen
            </div>
        `;
        
        showNotification('Screen sharing started! 🖥️', 'info');
    } else {
        startCall(); // Reset to video call
        showNotification('Screen sharing stopped', 'info');
    }
}

function endCall() {
    appState.voip.isConnected = false;
    appState.voip.screenShare = false;
    appState.voip.isRecording = false;
    
    document.getElementById('localStream').innerHTML = 'Your Video (Disconnected)';
    document.getElementById('localStream').classList.remove('active');
    document.getElementById('remoteStream').innerHTML = 'Friend\'s Video (Disconnected)';
    document.getElementById('remoteStream').classList.remove('active');
    
    document.getElementById('callStatus').innerHTML = `
        <div class="status status-error">📵 Call ended</div>
    `;
    
    document.getElementById('recordBtn').textContent = '🎥 Record';
    
    showNotification('Call ended', 'info');
}

function toggleRecording() {
    if (!appState.voip.isConnected) {
        showNotification('Please start a call first', 'error');
        return;
    }
    
    const recordBtn = document.getElementById('recordBtn');
    
    if (!appState.voip.isRecording) {
        appState.voip.isRecording = true;
        recordBtn.textContent = '⏹️ Stop';
        recordBtn.classList.remove('btn-primary');
        recordBtn.classList.add('btn-danger');
        
        document.getElementById('callStatus').innerHTML += `
            <div class="status status-warning">🎥 Recording in progress...</div>
        `;
        
        showNotification('Call recording started! 🎥', 'success');
    } else {
        appState.voip.isRecording = false;
        recordBtn.textContent = '🎥 Record';
        recordBtn.classList.remove('btn-danger');
        recordBtn.classList.add('btn-primary');
        
        // Save recording
        appState.user.recordings.push({
            title: `Call Recording - ${new Date().toLocaleString()}`,
            date: new Date().toLocaleString(),
            duration: '00:05:23',
            size: '25.4 MB'
        });
        
        updateRecordingsList();
        saveUserData();
        showNotification('Recording saved successfully! 💾', 'success');
    }
}

function updateRecordingsList() {
    const recordingsList = document.getElementById('recordingsList');
    recordingsList.innerHTML = '';
    
    if (appState.user.recordings.length === 0) {
        recordingsList.innerHTML = '<p style="text-align:center;opacity:0.7;">No recordings yet</p>';
        return;
    }
    
    appState.user.recordings.forEach((recording, index) => {
        const item = document.createElement('div');
        item.className = 'recording-item';
        item.innerHTML = `
            <div>
                <strong>${recording.title}</strong>
                <br><small>${recording.date} • ${recording.duration} • ${recording.size}</small>
            </div>
            <button class="btn btn-primary" onclick="playRecording(${index})">▶️ Play</button>
        `;
        recordingsList.appendChild(item);
    });
}

function playRecording(index) {
    const recording = appState.user.recordings[index];
    showNotification(`Playing: ${recording.title} 🎥`, 'info');
}

// Navigation and UI Management
function showSection(sectionName) {
    const sections = {
        'video': 'video-section',
        'download': 'download-section', 
        'comments': 'comments-section',
        'calling': 'calling-section'
    };
    
    // Hide all sections
    Object.values(sections).forEach(className => {
        const elements = document.getElementsByClassName(className);
        for (let element of elements) {
            element.style.display = 'none';
        }
    });
    
    // Show selected section
    if (sections[sectionName]) {
        const elements = document.getElementsByClassName(sections[sectionName]);
        for (let element of elements) {
            element.style.display = 'block';
        }
    }
    
    // Special handling for video section
    if (sectionName === 'video') {
        document.querySelector('.video-section').scrollIntoView({ 
            behavior: 'smooth' 
        });
    }
}

// Utility Functions
function showNotification(message, type = 'info', duration = 4000) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    const container = document.getElementById('notifications');
    container.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, duration);
}

function saveUserData() {
    try {
        localStorage.setItem('videoplatform_userdata', JSON.stringify(appState.user));
    } catch (error) {
        console.log('Could not save user data:', error);
    }
}

function loadUserData() {
    try {
        const saved = localStorage.getItem('videoplatform_userdata');
        if (saved) {
            const userData = JSON.parse(saved);
            Object.assign(appState.user, userData);
            
            if (appState.user.isLoggedIn) {
                document.getElementById('authSection').style.display = 'none';
                document.getElementById('mainContent').classList.remove('hidden');
                updatePlanDisplay();
                updateDownloadDisplay();
                updateDownloadsList();
                updateRecordingsList();
            }
        }
    } catch (error) {
        console.log('Could not load user data:', error);
    }
}

// Auto-save every 30 seconds
setInterval(saveUserData, 30000);

// Save data before page unload
window.addEventListener('beforeunload', saveUserData);