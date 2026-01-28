// Initialize chatbot event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Chatbot open/close buttons
    const chatbotToggle = document.getElementById('chatbotToggle');
    const closeBtn = document.querySelector('[data-action="close-chatbot"]');
    const sendBtn = document.querySelector('[data-action="send-chat"]');
    const chatInput = document.getElementById('chatInput');
    const voiceBtn = document.getElementById('voiceBtn');

    if (chatbotToggle) {
        chatbotToggle.addEventListener('click', openChatbot);
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', closeChatbot);
    }

    if (sendBtn) {
        sendBtn.addEventListener('click', sendMessage);
    }

    if (chatInput) {
        chatInput.addEventListener('keypress', handleChatKeyPress);
    }

    if (voiceBtn) {
        voiceBtn.addEventListener('click', toggleVoiceRecognition);
    }

    // Initialize voice recognition
    initializeVoiceRecognition();
});

// Chatbot state
let chatbotOpen = false;

function openChatbot() {
    document.getElementById('chatbotPopup').classList.add('active');
    document.getElementById('chatbotToggle').style.display = 'none';
    chatbotOpen = true;
}

function closeChatbot() {
    document.getElementById('chatbotPopup').classList.remove('active');
    document.getElementById('chatbotToggle').style.display = 'flex';
    chatbotOpen = false;
}

function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (message) {
        // Add user message
        addMessage(message, 'user');
        input.value = '';
        
        // Show typing indicator
        showTypingIndicator();
        
        // Send to backend
        fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: message })
        })
        .then(response => response.json())
        .then(data => {
            removeTypingIndicator();
            addMessage(data.reply, 'bot');
        })
        .catch(error => {
            removeTypingIndicator();
            addMessage('Sorry, I encountered an error. Please try again.', 'bot');
        });
    }
}

function addMessage(text, sender) {
    const messagesContainer = document.getElementById('chatbotMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    // Create icon element safely
    const iconSpan = document.createElement('span');
    iconSpan.innerHTML = sender === 'bot' ? 
        '<i class="fas fa-robot me-2"></i>' : 
        '<i class="fas fa-user me-2"></i>';
    messageDiv.appendChild(iconSpan);
    
    // Create text element and use textContent to prevent XSS
    const textSpan = document.createElement('span');
    textSpan.textContent = text;
    messageDiv.appendChild(textSpan);
    
    messagesContainer.appendChild(messageDiv);
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function showTypingIndicator() {
    const messagesContainer = document.getElementById('chatbotMessages');
    const typingDiv = document.createElement('div');
    typingDiv.id = 'typingIndicator';
    typingDiv.className = 'message bot-message';
    typingDiv.innerHTML = '<i class="fas fa-robot me-2"></i><div class="loading"></div>';
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// ==================== Voice Recognition ====================

let recognition = null;
let isListening = false;

function initializeVoiceRecognition() {
    // Check for browser support
    if ('webkitSpeechRecognition' in window) {
        recognition = new webkitSpeechRecognition();
    } else if ('SpeechRecognition' in window) {
        recognition = new SpeechRecognition();
    } else {
        console.log('Speech recognition not supported in this browser');
        const voiceBtn = document.getElementById('voiceBtn');
        if (voiceBtn) {
            voiceBtn.style.display = 'none';
        }
        return;
    }

    // Configure recognition
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    // Handle recognition results
    recognition.onresult = function(event) {
        const transcript = event.results[event.results.length - 1][0].transcript;
        const input = document.getElementById('chatInput');
        
        if (event.results[event.results.length - 1].isFinal) {
            input.value = transcript;
            sendMessage();
        } else {
            input.value = transcript;
        }
    };

    // Handle errors
    recognition.onerror = function(event) {
        console.error('Speech recognition error:', event.error);
        stopListening();
        
        if (event.error === 'no-speech') {
            showNotification('No speech detected. Please try again.', 'warning');
        } else if (event.error === 'not-allowed') {
            showNotification('Microphone access denied. Please allow microphone access.', 'danger');
        } else {
            showNotification('Voice recognition error: ' + event.error, 'danger');
        }
    };

    // Handle end of recognition
    recognition.onend = function() {
        if (isListening) {
            stopListening();
        }
    };
}

function toggleVoiceRecognition() {
    if (!recognition) {
        showNotification('Voice recognition is not supported in your browser', 'warning');
        return;
    }

    if (isListening) {
        recognition.stop();
        stopListening();
    } else {
        startListening();
    }
}

function startListening() {
    try {
        recognition.start();
        isListening = true;
        updateVoiceButton(true);
    } catch (error) {
        console.error('Failed to start recognition:', error);
    }
}

function stopListening() {
    if (recognition && isListening) {
        recognition.stop();
    }
    isListening = false;
    updateVoiceButton(false);
}

function updateVoiceButton(listening) {
    const voiceBtn = document.getElementById('voiceBtn');
    if (voiceBtn) {
        const icon = voiceBtn.querySelector('i');
        if (listening) {
            voiceBtn.classList.add('listening');
            icon.className = 'fas fa-microphone-slash';
            voiceBtn.title = 'Stop listening';
        } else {
            voiceBtn.classList.remove('listening');
            icon.className = 'fas fa-microphone';
            voiceBtn.title = 'Voice Input';
        }
    }
}

// ==================== Text-to-Speech ====================

let speechSynthesis = window.speechSynthesis;
let speechUtterance = null;

function speakResponse(text) {
    // Check if speech synthesis is supported
    if (!speechSynthesis) {
        console.log('Speech synthesis not supported');
        return;
    }

    // Cancel any ongoing speech
    speechSynthesis.cancel();

    // Create utterance
    speechUtterance = new SpeechSynthesisUtterance(text);
    speechUtterance.lang = 'en-US';
    speechUtterance.rate = 1;
    speechUtterance.pitch = 1;
    speechUtterance.volume = 1;

    // Get available voices and prefer English voices
    const voices = speechSynthesis.getVoices();
    const englishVoice = voices.find(voice => voice.lang.includes('en'));
    if (englishVoice) {
        speechUtterance.voice = englishVoice;
    }

    // Speak the text
    speechSynthesis.speak(speechUtterance);

    // Update UI to show speaking state
    const voiceBtn = document.getElementById('voiceBtn');
    if (voiceBtn) {
        voiceBtn.classList.add('speaking');
    }

    // Handle end of speech
    speechUtterance.onend = function() {
        if (voiceBtn) {
            voiceBtn.classList.remove('speaking');
        }
    };

    speechUtterance.onerror = function(event) {
        console.error('Speech synthesis error:', event);
        if (voiceBtn) {
            voiceBtn.classList.remove('speaking');
        }
    };
}

function stopSpeaking() {
    if (spepeechSynthesis) {
        speechSynthesis.cancel();
    }
    const voiceBtn = document.getElementById('voiceBtn');
    if (voiceBtn) {
        voiceBtn.classList.remove('speaking');
    }
}

// Load voices (needed for some browsers)
if (speechSynthesis) {
    speechSynthesis.onvoiceschanged = function() {
        speechSynthesis.getVoices();
    };
}

// Modify addMessage to optionally speak the response
const originalAddMessage = addMessage;
addMessage = function(text, sender) {
    originalAddMessage(text, sender);
    
    // Auto-speak bot responses (user can disable this)
    if (sender === 'bot' && text) {
        // Check if user has enabled voice feedback (stored in localStorage)
        const voiceEnabled = localStorage.getItem('chatbotVoiceFeedback') !== 'false';
        if (voiceEnabled) {
            speakResponse(text);
        }
    }
};

// Toggle voice feedback setting
function toggleVoiceFeedback() {
    const current = localStorage.getItem('chatbotVoiceFeedback');
    const newValue = current === 'false' ? 'true' : 'false';
    localStorage.setItem('chatbotVoiceFeedback', newValue);
    showNotification('Voice feedback ' + (newValue === 'true' ? 'enabled' : 'disabled'), 'info');
    return newValue === 'true';
}

// Close chatbot when clicking outside
document.addEventListener('click', function(event) {
    const chatbotPopup = document.getElementById('chatbotPopup');
    const chatbotToggle = document.getElementById('chatbotToggle');
    
    if (chatbotOpen && 
        !chatbotPopup.contains(event.target) && 
        !chatbotToggle.contains(event.target)) {
        closeChatbot();
    }
});

// Tool functionality
document.addEventListener('DOMContentLoaded', function() {
    // Add click handlers to tool cards
    const toolCards = document.querySelectorAll('.tool-card');
    toolCards.forEach(card => {
        card.addEventListener('click', function(e) {
            if (!e.target.classList.contains('btn')) {
                const toolTitle = this.querySelector('.card-title').textContent;
                showToolInfo(toolTitle);
            }
        });
    });
});

function showToolInfo(toolTitle) {
    // Show a modal or alert with tool information
    alert(`You clicked on: ${toolTitle}\n\nThis would open the tool interface.`);
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Initialize tooltips
document.addEventListener('DOMContentLoaded', function() {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
});

// Add animations to elements when they come into view
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate__animated', 'animate__fadeInUp');
        }
    });
}, observerOptions);

// Observe category sections
document.querySelectorAll('.category-section').forEach(section => {
    observer.observe(section);
});

// Add form validation
function validateFormInput(formId) {
    const form = document.getElementById(formId);
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            // Form validation logic would be added here
        });
    }
}

// Validate a sample form
validateFormInput('sampleForm');

// Add a function to show notifications
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// Add a function to copy text to clipboard
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Copied to clipboard!', 'success');
    }).catch(() => {
        showNotification('Failed to copy', 'danger');
    });
}

// Add a function to format currency
function formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency
    }).format(amount);
}

// Add a function to format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Add a function to debounce input
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Add a function to throttle function calls
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

// Add a function to detect device type
function getDeviceType() {
    const width = window.innerWidth;
    if (width < 768) return 'mobile';
    if (width < 1024) return 'tablet';
    return 'desktop';
}

// Add a function to handle file uploads
function handleFileUpload(inputId, previewId) {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    
    if (input && preview) {
        input.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    preview.src = e.target.result;
                    preview.style.display = 'block';
                }
                reader.readAsDataURL(file);
            }
        });
    }
}

// Add a function to create a progress bar
function createProgressBar(containerId, percentage = 0) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = `
            <div class="progress">
                <div class="progress-bar" role="progressbar" style="width: ${percentage}%" aria-valuenow="${percentage}" aria-valuemin="0" aria-valuemax="100">
                    ${percentage}%
                </div>
            </div>
        `;
    }
}

// Add a function to create a simple chart
function createChart(canvasId, data, labels, type = 'bar') {
    const canvas = document.getElementById(canvasId);
    if (canvas) {
        const ctx = canvas.getContext('2d');
        new Chart(ctx, {
            type: type,
            data: {
                labels: labels,
                datasets: [{
                    label: 'Data',
                    data: data,
                    backgroundColor: [
                        'rgba(255, 99, 132, 0.2)',
                        'rgba(54, 162, 235, 0.2)',
                        'rgba(255, 206, 86, 0.2)',
                        'rgba(75, 192, 192, 0.2)',
                        'rgba(153, 102, 255, 0.2)'
                    ],
                    borderColor: [
                        'rgba(255, 99, 132, 1)',
                        'rgba(54, 162, 235, 1)',
                        'rgba(255, 206, 86, 1)',
                        'rgba(75, 192, 192, 1)',
                        'rgba(153, 102, 255, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

// Add a function to handle API calls with error handling
async function apiCall(url, options = {}) {
    try {
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        throw error;
    }
}

// Add a function to handle form submission
async function submitForm(formId, endpoint) {
    const form = document.getElementById(formId);
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(form);
            const data = Object.fromEntries(formData);
            
            try {
                const result = await apiCall(`/api/${endpoint}`, {
                    method: 'POST',
                    body: JSON.stringify(data)
                });
                
                showNotification('Form submitted successfully!', 'success');
                form.reset();
            } catch (error) {
                showNotification('Failed to submit form', 'danger');
            }
        });
    }
}

// Add a function to handle password strength
function checkPasswordStrength(password) {
    let strength = 0;
    let feedback = [];
    
    if (password.length >= 8) strength++;
    else feedback.push('At least 8 characters');
    
    if (password.length >= 12) strength++;
    
    if (/[a-z]/.test(password)) strength++;
    else feedback.push('Lowercase letters');
    
    if (/[A-Z]/.test(password)) strength++;
    else feedback.push('Uppercase letters');
    
    if (/[0-9]/.test(password)) strength++;
    else feedback.push('Numbers');
    
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    else feedback.push('Special characters');
    
    let strengthText = '';
    let strengthClass = '';
    
    if (strength <= 2) {
        strengthText = 'Weak';
        strengthClass = 'danger';
    } else if (strength <= 3) {
        strengthText = 'Medium';
        strengthClass = 'warning';
    } else {
        strengthText = 'Strong';
        strengthClass = 'success';
    }
    
    return { strength, strengthText, strengthClass, feedback };
}

// Add a function to handle password visibility toggle
function togglePasswordVisibility(inputId, buttonId) {
    const input = document.getElementById(inputId);
    const button = document.getElementById(buttonId);
    
    if (input && button) {
        button.addEventListener('click', function() {
            const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
            input.setAttribute('type', type);
            this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        });
    }
}

// Add a function to handle search functionality
function setupSearch(searchInputId, resultsContainerId, data) {
    const searchInput = document.getElementById(searchInputId);
    const resultsContainer = document.getElementById(resultsContainerId);
    
    if (searchInput && resultsContainer) {
        const debouncedSearch = debounce(function() {
            const query = searchInput.value.toLowerCase();
            
            if (query.length > 0) {
                const filteredData = data.filter(item => 
                    item.toLowerCase().includes(query)
                );
                
                if (filteredData.length > 0) {
                    resultsContainer.innerHTML = filteredData.map(item => 
                        `<div class="search-result">${item}</div>`
                    ).join('');
                } else {
                    resultsContainer.innerHTML = '<div class="no-results">No results found</div>';
                }
            } else {
                resultsContainer.innerHTML = '';
            }
        }, 300);
        
        searchInput.addEventListener('input', debouncedSearch);
    }
}

// Add a function to handle infinite scroll
function setupInfiniteScroll(containerId, loadMoreFunction, threshold = 100) {
    const container = document.getElementById(containerId);
    
    if (container) {
        let loading = false;
        
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && !loading) {
                loading = true;
                loadMoreFunction(() => {
                    loading = false;
                });
            }
        }, { threshold: 0.1 });
        
        // Create sentinel element
        const sentinel = document.createElement('div');
        sentinel.id = 'scroll-sentinel';
        container.appendChild(sentinel);
        observer.observe(sentinel);
    }
}

// Add a function to handle drag and drop
function setupDragAndDrop(dropZoneId, onDrop) {
    const dropZone = document.getElementById(dropZoneId);
    
    if (dropZone) {
        dropZone.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.classList.add('drag-over');
        });
        
        dropZone.addEventListener('dragleave', function() {
            this.classList.remove('drag-over');
        });
        
        dropZone.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('drag-over');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                onDrop(files);
            }
        });
    }
}

// Add a function to handle modal functionality
function setupModal(modalId, triggerId) {
    const modal = document.getElementById(modalId);
    const trigger = document.getElementById(triggerId);
    
    if (modal && trigger) {
        trigger.addEventListener('click', function() {
            modal.style.display = 'block';
        });
        
        const closeBtn = modal.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                modal.style.display = 'none';
            });
        }
        
        window.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    }
}

// Add a function to handle tab functionality
function setupTabs(tabContainerId) {
    const tabContainer = document.getElementById(tabContainerId);
    
    if (tabContainer) {
        const tabs = tabContainer.querySelectorAll('.tab');
        const tabContents = tabContainer.querySelectorAll('.tab-content');
        
        tabs.forEach((tab, index) => {
            tab.addEventListener('click', function() {
                // Remove active class from all tabs and contents
                tabs.forEach(t => t.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                // Add active class to clicked tab and corresponding content
                tab.classList.add('active');
                tabContents[index].classList.add('active');
            });
        });
    }
}

// Add a function to handle accordion functionality
function setupAccordion(accordionId) {
    const accordion = document.getElementById(accordionId);
    
    if (accordion) {
        const items = accordion.querySelectorAll('.accordion-item');
        
        items.forEach(item => {
            const header = item.querySelector('.accordion-header');
            const content = item.querySelector('.accordion-content');
            
            header.addEventListener('click', function() {
                const isActive = item.classList.contains('active');
                
                // Close all items
                items.forEach(i => {
                    i.classList.remove('active');
                });
                
                // Open clicked item if it wasn't already open
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        });
    }
}

// Add a function to handle image lazy loading
function setupLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Add a function to handle video lazy loading
function setupVideoLazyLoading() {
    const videos = document.querySelectorAll('video[data-src]');
    
    const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const video = entry.target;
                video.src = video.dataset.src;
                video.removeAttribute('data-src');
                videoObserver.unobserve(video);
            }
        });
    });
    
    videos.forEach(video => videoObserver.observe(video));
}

// Add a function to handle form validation
function validateForm(formId) {
    const form = document.getElementById(formId);
    
    if (form) {
        form.addEventListener('submit', function(e) {
            let isValid = true;
            const inputs = form.querySelectorAll('input, textarea, select');
            
            inputs.forEach(input => {
                if (!input.checkValidity()) {
                    isValid = false;
                    input.classList.add('is-invalid');
                } else {
                    input.classList.remove('is-invalid');
                }
            });
            
            if (!isValid) {
                e.preventDefault();
                showNotification('Please fill in all required fields correctly.', 'danger');
            }
        });
        
        // Real-time validation
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                if (!this.checkValidity()) {
                    this.classList.add('is-invalid');
                } else {
                    this.classList.remove('is-invalid');
                }
            });
        });
    }
}

// Add a function to handle autocomplete
function setupAutocomplete(inputId, suggestions, onSelect) {
    const input = document.getElementById(inputId);
    
    if (input) {
        let currentFocus = -1;
        
        input.addEventListener('input', function() {
            const query = this.value;
            
            if (query.length > 0) {
                const filteredSuggestions = suggestions.filter(suggestion =>
                    suggestion.toLowerCase().includes(query.toLowerCase())
                );
                
                if (filteredSuggestions.length > 0) {
                    showSuggestions(filteredSuggestions);
                } else {
                    hideSuggestions();
                }
            } else {
                hideSuggestions();
            }
        });
        
        input.addEventListener('keydown', function(e) {
            const suggestionsList = document.getElementById('suggestions-list');
            
            if (suggestionsList) {
                const items = suggestionsList.querySelectorAll('.suggestion-item');
                
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    currentFocus = Math.min(currentFocus + 1, items.length - 1);
                    updateActiveSuggestion(items);
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    currentFocus = Math.max(currentFocus - 1, -1);
                    updateActiveSuggestion(items);
                } else if (e.key === 'Enter' && currentFocus > -1) {
                    e.preventDefault();
                    items[currentFocus].click();
                } else if (e.key === 'Escape') {
                    hideSuggestions();
                    currentFocus = -1;
                }
            }
        });
        
        function showSuggestions(suggestions) {
            let suggestionsList = document.getElementById('suggestions-list');
            
            if (!suggestionsList) {
                suggestionsList = document.createElement('div');
                suggestionsList.id = 'suggestions-list';
                suggestionsList.className = 'suggestions-list';
                input.parentNode.appendChild(suggestionsList);
            }
            
            suggestionsList.innerHTML = suggestions.map((suggestion, index) => 
                `<div class="suggestion-item" data-index="${index}">${suggestion}</div>`
            ).join('');
            
            const items = suggestionsList.querySelectorAll('.suggestion-item');
            items.forEach(item => {
                item.addEventListener('click', function() {
                    input.value = this.textContent;
                    hideSuggestions();
                    currentFocus = -1;
                    if (onSelect) onSelect(this.textContent);
                });
            });
        }
        
        function hideSuggestions() {
            const suggestionsList = document.getElementById('suggestions-list');
            if (suggestionsList) {
                suggestionsList.remove();
            }
        }
        
        function updateActiveSuggestion(items) {
            items.forEach((item, index) => {
                if (index === currentFocus) {
                    item.classList.add('active');
                } else {
                    item.classList.remove('active');
                }
            });
        }
    }
}

// Add CSS for suggestions
const style = document.createElement('style');
style.textContent = `
    .suggestions-list {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: white;
        border: 1px solid #ddd;
        border-top: none;
        max-height: 200px;
        overflow-y: auto;
        z-index: 1000;
        box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }
    
    .suggestion-item {
        padding: 10px;
        cursor: pointer;
        border-bottom: 1px solid #eee;
    }
    
    .suggestion-item:hover,
    .suggestion-item.active {
        background: #f0f0f0;
    }
`;
document.head.appendChild(style);

// Initialize lazy loading on page load
document.addEventListener('DOMContentLoaded', function() {
    setupLazyLoading();
    setupVideoLazyLoading();
});

// Export some functions for global use
window.showNotification = showNotification;
window.copyToClipboard = copyToClipboard;
window.formatCurrency = formatCurrency;
window.formatDate = formatDate;
window.debounce = debounce;
window.throttle = throttle;
window.getDeviceType = getDeviceType;
window.handleFileUpload = handleFileUpload;
window.createProgressBar = createProgressBar;
window.createChart = createChart;
window.apiCall = apiCall;
window.submitForm = submitForm;
window.checkPasswordStrength = checkPasswordStrength;
window.togglePasswordVisibility = togglePasswordVisibility;
window.setupSearch = setupSearch;
window.setupInfiniteScroll = setupInfiniteScroll;
window.setupDragAndDrop = setupDragAndDrop;
window.setupModal = setupModal;
window.setupTabs = setupTabs;
window.setupAccordion = setupAccordion;
window.validateForm = validateForm;
window.setupAutocomplete = setupAutocomplete;