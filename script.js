// ============================================
// NEVO BITES CHAT APPLICATION - COMPLETE VERSION
// ============================================

class NeooBitesChat {
    constructor() {
        this.conversationFlow = 0;
        this.userFeedback = {};
        this.feedbackSubmitted = false;
        this.isTyping = false;
        this.currentSessionId = this.generateSessionId();
        
        this.initializeElements();
        this.initializeEventListeners();
        this.setupScrollHandler();
        this.initializeChat();
        
        // Initialize database
        this.db = new NeooBitesDB();
        
        console.log('🚀 NeooBitesChat initialized with session:', this.currentSessionId);
    }

    initializeElements() {
        this.chatContainer = document.getElementById('chat-container');
        this.messageInput = document.getElementById('message-input');
        this.sendButton = document.getElementById('send-button');
        this.typingIndicator = document.getElementById('typing-indicator');
        this.successNotification = document.getElementById('success-notification');
        this.saveIndicator = document.getElementById('save-indicator');
        this.offlineIndicator = document.getElementById('offline-indicator');
        this.progressSteps = document.querySelectorAll('.progress-step');
        
        console.log('✅ UI Elements initialized');
    }

    initializeEventListeners() {
        // Send button click
        this.sendButton.addEventListener('click', () => this.sendMessage());
        
        // Enter key press
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (!this.sendButton.disabled) {
                    this.sendMessage();
                }
            }
        });

        // Input change - enable/disable send button
        this.messageInput.addEventListener('input', () => {
            const hasText = this.messageInput.value.trim().length > 0;
            this.sendButton.disabled = !hasText || this.isTyping;
        });

        // Auto-focus input after splash screen
        setTimeout(() => {
            this.messageInput.focus();
        }, 1500);

        // Handle virtual keyboard on mobile
        if ('visualViewport' in window) {
            window.visualViewport.addEventListener('resize', () => {
                setTimeout(() => this.scrollToBottom(), 100);
            });
        }

        console.log('✅ Event listeners initialized');
    }

    setupScrollHandler() {
        // MutationObserver untuk auto-scroll ketika ada message baru
        this.observer = new MutationObserver((mutations) => {
            mutations.forEach(() => {
                this.scrollToBottom();
            });
        });

        this.observer.observe(this.chatContainer, {
            childList: true,
            subtree: false
        });

        console.log('✅ Scroll handler initialized');
    }

    initializeChat() {
        // Clear chat container
        this.chatContainer.innerHTML = '';
        
        // Start conversation after splash screen
        setTimeout(() => {
            this.showTypingIndicator();
            setTimeout(() => {
                this.addAIMessage("Halo! Selamat datang di Kotak Saran Digital Neoo Bites. 🎯");
                this.showTypingIndicator();
                setTimeout(() => {
                    this.addAIMessage(this.getRandomOpeningQuestion());
                    this.conversationFlow = 1;
                    this.updateProgress(1);
                }, 1500);
            }, 2000);
        }, 1200);
        
        console.log('✅ Chat initialized');
    }

    // ============================================
    // MESSAGE HANDLING
    // ============================================

    addMessage(text, isAI = true) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isAI ? 'ai' : 'user'}`;
        
        const time = new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        messageDiv.innerHTML = `
            <div class="message-content">${this.escapeHtml(text)}</div>
            <span class="message-time">${time}</span>
        `;
        
        this.chatContainer.appendChild(messageDiv);
        
        // Add animation
        setTimeout(() => {
            messageDiv.style.animation = 'messageSlideIn 0.4s forwards';
        }, 10);
        
        // Focus input for next message
        setTimeout(() => {
            this.messageInput.focus();
        }, 100);
        
        return messageDiv;
    }

    addAIMessage(text) {
        const message = this.addMessage(text, true);
        this.hideTypingIndicator();
        return message;
    }

    addUserMessage(text) {
        const message = this.addMessage(text, false);
        this.scrollToBottom();
        return message;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ============================================
    // UI CONTROLS
    // ============================================

    showTypingIndicator() {
        this.isTyping = true;
        this.sendButton.disabled = true;
        this.typingIndicator.classList.add('active');
        this.scrollToBottom();
        console.log('⌨️ Typing indicator shown');
    }

    hideTypingIndicator() {
        this.isTyping = false;
        this.sendButton.disabled = !this.messageInput.value.trim();
        this.typingIndicator.classList.remove('active');
        console.log('⌨️ Typing indicator hidden');
    }

    scrollToBottom() {
        setTimeout(() => {
            this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
        }, 100);
    }

    updateProgress(step) {
        this.progressSteps.forEach((stepEl, index) => {
            if (index < step) {
                stepEl.classList.add('active');
            } else {
                stepEl.classList.remove('active');
            }
        });
        console.log(`📊 Progress updated to step ${step}`);
    }

    showSaveIndicator() {
        this.saveIndicator.classList.add('show');
        setTimeout(() => {
            this.saveIndicator.classList.remove('show');
        }, 2000);
        console.log('💾 Save indicator shown');
    }

    showOfflineIndicator() {
        this.offlineIndicator.classList.add('show');
        setTimeout(() => {
            this.offlineIndicator.classList.remove('show');
        }, 3000);
        console.log('📴 Offline indicator shown');
    }

    showSuccessNotification() {
        this.successNotification.classList.add('show');
        setTimeout(() => {
            this.successNotification.classList.remove('show');
        }, 3000);
        console.log('✅ Success notification shown');
    }

    // ============================================
    // CONVERSATION FLOW
    // ============================================

    getRandomOpeningQuestion() {
        const openingQuestions = [
            "Bisakah Anda ceritakan pengalaman terakhir Anda dengan produk Neoo Bites?",
            "Bagaimana pendapat Anda tentang inovasi terbaru dari Neoo Bites?",
            "Apa yang membuat Anda tertarik dengan Neoo Bites?",
            "Dari pengalaman Anda, apa yang menurut Anda menjadi keunggulan Neoo Bites?",
            "Sebagai bagian dari kebangkitan Neoo Bites, kami ingin mendengar masukan langsung dari pelanggan. Bisa ceritakan pengalaman Anda?"
        ];
        
        return openingQuestions[Math.floor(Math.random() * openingQuestions.length)];
    }

    getFollowUpQuestion() {
        // 50% chance untuk pertanyaan tentang kebangkitan Neoo Bites
        if (Math.random() < 0.5) {
            return this.getTransformationQuestion();
        }
        
        const followUpQuestions = [
            "Apa yang menurut Anda bisa kami tingkatkan untuk membuat Neoo Bites lebih baik lagi?",
            "Jika Neoo Bites meluncurkan varian baru, produk seperti apa yang Anda harapkan?",
            "Bagaimana pendapat Anda tentang perjalanan transformasi Neoo Bites belakangan ini?",
            "Apa yang membuat Anda tetap setia memilih Neoo Bites dibanding brand lain?",
            "Sebagai bagian dari 'Kebangkitan Neoo Bites', fitur atau layanan apa yang paling Anda nantikan?"
        ];
        
        return followUpQuestions[Math.floor(Math.random() * followUpQuestions.length)];
    }

    getTransformationQuestion() {
        const transformationQuestions = [
            "Bagaimana pendapat Anda tentang transformasi dan 'kebangkitan' Neoo Bites belakangan ini?",
            "Apa yang paling Anda sukai dari perubahan Neoo Bites akhir-akhir ini?",
            "Jika Neoo Bites adalah bagian dari hidup Anda, ceritakan momen spesialnya!",
            "Apa harapan Anda untuk Neoo Bites di masa depan?",
            "Dari semua inovasi Neoo Bites, mana yang paling berdampak untuk Anda?"
        ];
        
        return transformationQuestions[Math.floor(Math.random() * transformationQuestions.length)];
    }

    createSummary() {
        const initial = this.userFeedback.initial.length > 80 
            ? this.userFeedback.initial.substring(0, 80) + "..."
            : this.userFeedback.initial;
            
        const followUp = this.userFeedback.followUp.length > 80
            ? this.userFeedback.followUp.substring(0, 80) + "..."
            : this.userFeedback.followUp;
        
        return `Saya rangkum masukan Anda:\n\n1. "${initial}"\n\n2. "${followUp}"`;
    }

    analyzeSentiment(text) {
        const positiveWords = ['enak', 'bagus', 'mantap', 'puas', 'cepat', 'ramah', 'recommended', 'terbaik', 'sukses', 'suka', 'keren', 'inovasi', 'fresh', 'kebangkitan', 'improve', 'sempurna', 'wow', 'hebat', 'luar biasa', 'nikmat', 'memuaskan'];
        const negativeWords = ['lambat', 'buruk', 'jelek', 'kecewa', 'mahal', 'kurang', 'gagal', 'masalah', 'biasa', 'sedang', 'gagal', 'mengecewakan', 'jelek', 'tidak puas', 'mahal', 'kurang enak', 'tidak suka', 'buruk', 'hambar'];
        
        const lowerText = text.toLowerCase();
        let positiveCount = 0;
        let negativeCount = 0;
        
        positiveWords.forEach(word => {
            const regex = new RegExp(word, 'gi');
            const matches = lowerText.match(regex);
            if (matches) positiveCount += matches.length;
        });
        
        negativeWords.forEach(word => {
            const regex = new RegExp(word, 'gi');
            const matches = lowerText.match(regex);
            if (matches) negativeCount += matches.length;
        });
        
        if (positiveCount > negativeCount) return 'positif';
        if (negativeCount > positiveCount) return 'negatif';
        return 'netral';
    }

    async sendMessage() {
        const message = this.messageInput.value.trim();
        
        if (!message || this.feedbackSubmitted || this.isTyping) {
            console.log('❌ Cannot send message:', { 
                hasMessage: !!message, 
                feedbackSubmitted: this.feedbackSubmitted, 
                isTyping: this.isTyping 
            });
            return;
        }

        console.log('📤 Sending message:', message.substring(0, 50) + (message.length > 50 ? '...' : ''));
        
        // Add user message
        this.addUserMessage(message);
        this.messageInput.value = '';
        this.sendButton.disabled = true;

        // Process based on conversation flow
        switch(this.conversationFlow) {
            case 1: // Initial feedback
                await this.handleInitialFeedback(message);
                break;
                
            case 3: // Follow-up response
                await this.handleFollowUpResponse(message);
                break;
                
            case 5: // Confirmation
                await this.handleConfirmation(message);
                break;
                
            case 6: // Additional feedback
                await this.handleAdditionalFeedback(message);
                break;
                
            default:
                console.error('❌ Unknown conversation flow:', this.conversationFlow);
                break;
        }
    }

    async handleInitialFeedback(message) {
        this.userFeedback.initial = message;
        this.userFeedback.sentiment = this.analyzeSentiment(message);
        this.userFeedback.sessionId = this.currentSessionId;
        this.conversationFlow = 2;
        this.updateProgress(2);
        
        this.showTypingIndicator();
        setTimeout(() => {
            const followUp = this.getFollowUpQuestion();
            this.addAIMessage(followUp);
            this.conversationFlow = 3;
            this.updateProgress(3);
        }, 1500);
    }

    async handleFollowUpResponse(message) {
        this.userFeedback.followUp = message;
        this.conversationFlow = 4;
        this.updateProgress(4);
        
        this.showTypingIndicator();
        setTimeout(() => {
            const summary = this.createSummary();
            this.addAIMessage(summary);
            
            this.showTypingIndicator();
            setTimeout(() => {
                this.addAIMessage("Apakah ringkasan ini sudah sesuai? (Jawab 'ya' untuk konfirmasi atau 'tidak' untuk mengulang)");
                this.conversationFlow = 5;
            }, 1500);
        }, 1500);
    }

    async handleConfirmation(message) {
        const lowerMessage = message.toLowerCase();
        const isConfirmed = lowerMessage.includes('ya') || 
                           lowerMessage.includes('benar') || 
                           lowerMessage.includes('betul') ||
                           lowerMessage.includes('ok') ||
                           lowerMessage.includes('sip') ||
                           lowerMessage.includes('iya') ||
                           lowerMessage === 'y';
        
        if (isConfirmed) {
            await this.saveFeedbackToDatabase();
            this.showTypingIndicator();
            setTimeout(() => {
                this.addAIMessage("Terima kasih atas masukan berharga Anda! Ini sangat berarti bagi kebangkitan Neoo Bites. Tim kami akan meninjau saran ini dengan serius.");
                this.showSuccessNotification();
                this.feedbackSubmitted = true;
                
                // Tampilkan prompt untuk feedback tambahan
                setTimeout(() => {
                    this.showTypingIndicator();
                    setTimeout(() => {
                        this.addAIMessage("Happy Nice Day :)");
                        this.conversationFlow = 6;
                    }, 1500);
                }, 2000);
            }, 1500);
        } else {
            this.showTypingIndicator();
            setTimeout(() => {
                this.addAIMessage("Maaf jika ada kesalahan. Mari kita ulang dari awal. Bisakah Anda ceritakan pengalaman Anda dengan Neoo Bites?");
                this.conversationFlow = 1;
                this.userFeedback = {};
                this.updateProgress(1);
            }, 1500);
        }
    }

    async handleAdditionalFeedback(message) {
        this.userFeedback.additional = message;
        await this.saveAdditionalFeedback();
        this.showTypingIndicator();
        setTimeout(() => {
            this.addAIMessage("Terima kasih! Masukan tambahan Anda telah tercatat. Semua saran akan menjadi bahan pertimbangan untuk perkembangan Neoo Bites.");
            this.showSuccessNotification();
            
            // Reset untuk feedback baru
            setTimeout(() => {
                this.resetConversation();
            }, 3000);
        }, 1500);
    }

    // ============================================
    // DATA SAVING
    // ============================================

    async saveFeedbackToDatabase() {
        console.log('💾 Saving main feedback to database...');
        
        const feedbackData = {
            initial_feedback: this.userFeedback.initial,
            follow_up_feedback: this.userFeedback.followUp,
            sentiment: this.userFeedback.sentiment,
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString('id-ID'),
            time: new Date().toLocaleTimeString('id-ID'),
            device: navigator.userAgent.substring(0, 200),
            session_id: this.currentSessionId,
            feedback_type: 'utama'
        };

        try {
            const result = await this.db.saveFeedback(feedbackData);
            
            this.showSaveIndicator();
            
            if (result.offline) {
                this.showOfflineIndicator();
            }
            
            console.log('✅ Main feedback saved:', result);
            
        } catch (error) {
            console.error('❌ Error saving main feedback:', error);
            this.saveToLocalStorage(feedbackData);
            this.showSaveIndicator();
        }
    }

    async saveAdditionalFeedback() {
        console.log('💾 Saving additional feedback...');
        
        const additionalData = {
            additional_feedback: this.userFeedback.additional,
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString('id-ID'),
            time: new Date().toLocaleTimeString('id-ID'),
            session_id: this.currentSessionId,
            feedback_type: 'tambahan'
        };

        try {
            await this.db.saveFeedback(additionalData);
            this.showSaveIndicator();
            console.log('✅ Additional feedback saved');
        } catch (error) {
            console.error('❌ Error saving additional feedback:', error);
            this.saveToLocalStorage(additionalData);
            this.showSaveIndicator();
        }
    }

    saveToLocalStorage(data) {
        try {
            let feedbacks = JSON.parse(localStorage.getItem('neooBitesFeedbacks')) || [];
            feedbacks.push(data);
            localStorage.setItem('neooBitesFeedbacks', JSON.stringify(feedbacks));
            
            // Save untuk Excel backup
            this.saveToExcelBackup(data);
            
            console.log('💾 Saved to localStorage, total:', feedbacks.length);
        } catch (error) {
            console.error('❌ Error saving to localStorage:', error);
        }
    }

    saveToExcelBackup(data) {
        const excelData = {
            'Tanggal': data.date,
            'Waktu': data.time,
            'Masukan Utama': data.initial_feedback || '',
            'Follow-up': data.follow_up_feedback || '',
            'Masukan Tambahan': data.additional_feedback || '',
            'Sentimen': data.sentiment || 'netral',
            'Tipe Feedback': data.feedback_type,
            'Session ID': data.session_id,
            'Device Info': data.device || navigator.userAgent.substring(0, 100)
        };

        let excelBackup = JSON.parse(localStorage.getItem('neooBitesExcelBackup')) || [];
        excelBackup.push(excelData);
        localStorage.setItem('neooBitesExcelBackup', JSON.stringify(excelBackup));
    }

    generateSessionId() {
        return 'neoo_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    resetConversation() {
        this.conversationFlow = 0;
        this.userFeedback = {};
        this.feedbackSubmitted = false;
        this.currentSessionId = this.generateSessionId();
        
        this.showTypingIndicator();
        setTimeout(() => {
            this.addAIMessage("Halo lagi! Ada masukan lain untuk Neoo Bites?");
            this.showTypingIndicator();
            setTimeout(() => {
                this.addAIMessage(this.getRandomOpeningQuestion());
                this.conversationFlow = 1;
                this.updateProgress(1);
            }, 1500);
        }, 1500);
        
        console.log('🔄 Conversation reset, new session:', this.currentSessionId);
    }
}

// ============================================
// DATABASE CLASS
// ============================================

class NeooBitesDB {
    constructor() {
        // URL Google Apps Script Anda
        this.API_URL = 'https://script.google.com/macros/s/AKfycbx4TnYr3uMNHG_x8tA2jNuzlFBbBmZZOxii8BZUMJnoUTGM72YSnPQi4V9RPhomM0I3xA/exec';
        
        this.isOnline = navigator.onLine;
        this.offlineQueue = [];
        
        console.log('💾 Database initialized');
        console.log('🌐 Online status:', this.isOnline);
        console.log('🔗 API URL:', this.API_URL);
        
        this.init();
    }

    init() {
        // Load offline queue
        this.loadOfflineQueue();
        
        // Setup online/offline detection
        window.addEventListener('online', () => {
            this.isOnline = true;
            console.log('🌐 Connection restored');
            this.processOfflineQueue();
        });
        
        window.addEventListener('offline', () => {
            this.isOnline = false;
            console.log('📴 Offline mode');
        });
        
        // Test connection
        this.testConnection();
    }

    async testConnection() {
        try {
            const response = await fetch(this.API_URL);
            const data = await response.json();
            console.log('✅ API Test Successful:', data);
            return true;
        } catch (error) {
            console.warn('⚠️ API Test Failed:', error);
            return false;
        }
    }

    async saveFeedback(data) {
        console.log('💾 Saving feedback data...');
        
        // Always save locally first
        const localResult = this.saveLocally(data);
        
        // Try to send to cloud if online
        if (this.isOnline) {
            try {
                const cloudResult = await this.sendToCloud(data);
                console.log('✅ Cloud save successful:', cloudResult);
                return { ...cloudResult, localSaved: true };
            } catch (cloudError) {
                console.warn('⚠️ Cloud save failed, saving to offline queue:', cloudError);
                this.addToOfflineQueue(data);
                return { ...localResult, offline: true, error: cloudError.message };
            }
        } else {
            console.log('📴 Offline - saving to queue');
            this.addToOfflineQueue(data);
            return { ...localResult, offline: true };
        }
    }

    async sendToCloud(data) {
        console.log('☁️ Sending to Google Sheets...');
        
        // Format data untuk API
        const payload = {
            data: {
                initial_feedback: data.initial_feedback || '',
                follow_up_feedback: data.follow_up_feedback || '',
                additional_feedback: data.additional_feedback || '',
                sentiment: data.sentiment || 'netral',
                date: data.date || this.getCurrentDate(),
                time: data.time || this.getCurrentTime(),
                session_id: data.session_id || '',
                device: data.device || navigator.userAgent.substring(0, 100),
                feedback_type: data.feedback_type || 'utama'
            }
        };
        
        console.log('📤 Payload:', JSON.stringify(payload, null, 2));
        
        try {
            const response = await fetch(this.API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
            
            console.log('📨 Response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const result = await response.json();
            console.log('📨 Response data:', result);
            
            return result;
            
        } catch (error) {
            console.error('❌ Send error:', error);
            throw error;
        }
    }

    saveLocally(data) {
        try {
            // Save ke localStorage
            const localData = {
                ...data,
                local_saved: new Date().toISOString(),
                synced: false
            };

            // Save ke main storage
            let allData = JSON.parse(localStorage.getItem('neooBitesAllData')) || [];
            allData.push(localData);
            localStorage.setItem('neooBitesAllData', JSON.stringify(allData));

            // Save ke CSV format
            this.saveToCSVFormat(localData);

            console.log('💾 Local save successful. Total records:', allData.length);
            
            return { 
                success: true, 
                local: true, 
                count: allData.length 
            };
        } catch (error) {
            console.error('❌ Local save error:', error);
            return { success: false, error: error.message };
        }
    }

    saveToCSVFormat(data) {
        const csvRow = {
            'Timestamp': new Date().toLocaleString('id-ID'),
            'Tanggal': data.date || '',
            'Waktu': data.time || '',
            'Masukan Utama': data.initial_feedback || '',
            'Follow-up': data.follow_up_feedback || '',
            'Masukan Tambahan': data.additional_feedback || '',
            'Sentimen': data.sentiment || 'netral',
            'Tipe': data.feedback_type || 'utama',
            'Session ID': data.session_id || '',
            'Device': data.device || navigator.userAgent.substring(0, 50) || ''
        };

        let csvData = JSON.parse(localStorage.getItem('neooBitesCSVData')) || [];
        csvData.push(csvRow);
        localStorage.setItem('neooBitesCSVData', JSON.stringify(csvData));
    }

    loadOfflineQueue() {
        try {
            this.offlineQueue = JSON.parse(localStorage.getItem('neooBitesOfflineQueue')) || [];
            console.log('📂 Offline queue loaded:', this.offlineQueue.length, 'items');
        } catch (error) {
            console.error('❌ Error loading offline queue:', error);
            this.offlineQueue = [];
        }
    }

    saveOfflineQueue() {
        try {
            localStorage.setItem('neooBitesOfflineQueue', JSON.stringify(this.offlineQueue));
        } catch (error) {
            console.error('❌ Error saving offline queue:', error);
        }
    }

    addToOfflineQueue(data) {
        const queueItem = {
            ...data,
            queued_at: new Date().toISOString(),
            synced: false
        };
        
        this.offlineQueue.push(queueItem);
        this.saveOfflineQueue();
        
        console.log('📝 Added to offline queue. Queue size:', this.offlineQueue.length);
    }

    async processOfflineQueue() {
        if (!this.isOnline || this.offlineQueue.length === 0) return;
        
        console.log('🔄 Processing offline queue...', this.offlineQueue.length, 'items');
        
        const successful = [];
        const failed = [];
        
        for (let i = 0; i < this.offlineQueue.length; i++) {
            const item = this.offlineQueue[i];
            
            if (!item.synced) {
                try {
                    await this.sendToCloud(item);
                    item.synced = true;
                    item.synced_at = new Date().toISOString();
                    successful.push(item);
                    console.log(`✅ Synced item ${i + 1}/${this.offlineQueue.length}`);
                } catch (error) {
                    console.error(`❌ Failed to sync item ${i + 1}:`, error);
                    failed.push(item);
                    break;
                }
            }
        }
        
        // Update queue
        this.offlineQueue = [...failed, ...this.offlineQueue.slice(successful.length + failed.length)];
        this.saveOfflineQueue();
        
        console.log(`📊 Sync complete: ${successful.length} synced, ${failed.length} failed, ${this.offlineQueue.length} remaining`);
        
        // Update local storage dengan status sync
        if (successful.length > 0) {
            this.updateLocalDataSyncStatus(successful);
        }
    }

    updateLocalDataSyncStatus(syncedItems) {
        try {
            let allData = JSON.parse(localStorage.getItem('neooBitesAllData')) || [];
            
            allData = allData.map(localItem => {
                const syncedItem = syncedItems.find(si => 
                    si.session_id === localItem.session_id && 
                    si.timestamp === localItem.timestamp
                );
                
                if (syncedItem) {
                    return { ...localItem, synced: true, synced_at: syncedItem.synced_at };
                }
                
                return localItem;
            });
            
            localStorage.setItem('neooBitesAllData', JSON.stringify(allData));
            console.log('📝 Updated local data sync status');
        } catch (error) {
            console.error('❌ Error updating sync status:', error);
        }
    }

    getCurrentDate() {
        return new Date().toLocaleDateString('id-ID', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    }

    getCurrentTime() {
        return new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }

    // ============================================
    // ADMIN FUNCTIONS
    // ============================================

    exportToExcel() {
        const csvData = JSON.parse(localStorage.getItem('neooBitesCSVData')) || [];
        
        if (csvData.length === 0) {
            alert('Belum ada data untuk di-export');
            return 0;
        }

        // Add sequential numbers
        const numberedData = csvData.map((item, index) => ({
            'No.': index + 1,
            ...item
        }));

        // Convert to CSV
        const headers = Object.keys(numberedData[0]).join(',');
        const rows = numberedData.map(item => {
            return Object.values(item).map(value => {
                const stringValue = String(value);
                if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
                    return `"${stringValue.replace(/"/g, '""')}"`;
                }
                return stringValue;
            }).join(',');
        }).join('\n');

        const csvContent = headers + '\n' + rows;
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.href = url;
        link.download = `neoo_bites_feedback_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        console.log(`📤 Exported ${numberedData.length} records to CSV`);
        
        return numberedData.length;
    }

    getStats() {
        const allData = JSON.parse(localStorage.getItem('neooBitesAllData')) || [];
        const queue = JSON.parse(localStorage.getItem('neooBitesOfflineQueue')) || [];
        
        const sentiments = { positif: 0, netral: 0, negatif: 0 };
        allData.forEach(item => {
            const sentiment = item.sentiment || 'netral';
            sentiments[sentiment] = (sentiments[sentiment] || 0) + 1;
        });
        
        return {
            total: allData.length,
            sentiments,
            pending_sync: queue.length,
            online: this.isOnline,
            synced: allData.filter(d => d.synced).length
        };
    }

    clearLocalData() {
        if (confirm('Hapus semua data lokal? Tindakan ini tidak dapat dibatalkan!')) {
            localStorage.removeItem('neooBitesAllData');
            localStorage.removeItem('neooBitesCSVData');
            localStorage.removeItem('neooBitesOfflineQueue');
            localStorage.removeItem('neooBitesFeedbacks');
            localStorage.removeItem('neooBitesExcelBackup');
            
            this.offlineQueue = [];
            
            alert('✅ Semua data lokal telah dihapus!');
            console.log('🗑️ Local data cleared');
        }
    }
}

// ============================================
// ADMIN PANEL
// ============================================

function setupAdminPanel() {
    console.log('👨‍💼 Setting up admin panel...');
    
    const adminPanel = document.createElement('div');
    adminPanel.id = 'admin-panel';
    adminPanel.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 1000;
        display: flex;
        flex-direction: column;
        gap: 10px;
        align-items: flex-end;
    `;
    
    const buttons = [
        {
            text: '📊 Export Excel',
            color: '#FF6FB1',
            action: () => {
                const count = window.neooChat.db.exportToExcel();
                if (count > 0) {
                    alert(`✅ ${count} data berhasil di-export ke CSV!`);
                }
            }
        },
        {
            text: '📈 View Stats',
            color: '#6F8BFF',
            action: () => {
                const stats = window.neooChat.db.getStats();
                const message = `📊 STATISTIK FEEDBACK\n\n` +
                              `Total Data: ${stats.total}\n` +
                              `✅ Positif: ${stats.sentiments.positif}\n` +
                              `⚠️ Netral: ${stats.sentiments.netral}\n` +
                              `❌ Negatif: ${stats.sentiments.negatif}\n` +
                              `🔄 Pending Sync: ${stats.pending_sync}\n` +
                              `🌐 Status: ${stats.online ? 'Online' : 'Offline'}`;
                alert(message);
            }
        },
        {
            text: '🔄 Sync Now',
            color: '#4CAF50',
            action: () => {
                if (window.neooChat.db.isOnline) {
                    window.neooChat.db.processOfflineQueue();
                    alert('🔄 Memulai sinkronisasi...');
                } else {
                    alert('📴 Anda sedang offline!');
                }
            }
        },
        {
            text: '🗑️ Clear Data',
            color: '#FF6F6F',
            action: () => {
                window.neooChat.db.clearLocalData();
            }
        },
        {
            text: '🐛 Debug Info',
            color: '#FF9800',
            action: () => {
                const debugInfo = {
                    sessionId: window.neooChat.currentSessionId,
                    conversationFlow: window.neooChat.conversationFlow,
                    feedbackSubmitted: window.neooChat.feedbackSubmitted,
                    dbOnline: window.neooChat.db.isOnline,
                    localStorage: {
                        allData: JSON.parse(localStorage.getItem('neooBitesAllData'))?.length || 0,
                        csvData: JSON.parse(localStorage.getItem('neooBitesCSVData'))?.length || 0,
                        offlineQueue: JSON.parse(localStorage.getItem('neooBitesOfflineQueue'))?.length || 0
                    }
                };
                console.log('🐛 Debug Info:', debugInfo);
                alert('Debug info logged to console (F12)');
            }
        }
    ];
    
    buttons.forEach(button => {
        const btn = document.createElement('button');
        btn.textContent = button.text;
        btn.style.cssText = `
            background: ${button.color};
            color: white;
            border: none;
            padding: 12px 20px;
            border-radius: 25px;
            font-family: 'Nunito', sans-serif;
            font-weight: 600;
            font-size: 14px;
            cursor: pointer;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            transition: transform 0.2s, box-shadow 0.2s;
        `;
        
        btn.addEventListener('mouseenter', () => {
            btn.style.transform = 'translateY(-2px)';
            btn.style.boxShadow = '0 6px 20px rgba(0,0,0,0.15)';
        });
        
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translateY(0)';
            btn.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)';
        });
        
        btn.addEventListener('click', button.action);
        
        adminPanel.appendChild(btn);
    });
    
    document.body.appendChild(adminPanel);
    console.log('✅ Admin panel setup complete');
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('📱 DOM Content Loaded - Initializing Neoo Bites Chat...');
    
    try {
        // Initialize main chat
        window.neooChat = new NeooBitesChat();
        
        // Setup admin panel if hash is #admin
        if (window.location.hash === '#admin') {
            console.log('🔓 Admin mode detected');
            setTimeout(() => {
                setupAdminPanel();
            }, 2000);
        }
        
        // Test API connection
        setTimeout(() => {
            window.neooChat.db.testConnection();
        }, 3000);
        
        console.log('✅ Neoo Bites Chat initialized successfully!');
        
    } catch (error) {
        console.error('❌ Failed to initialize chat:', error);
        
        // Show error to user
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #FF6F6F;
            color: white;
            padding: 20px;
            border-radius: 10px;
            z-index: 10000;
            text-align: center;
            max-width: 80%;
        `;
        errorDiv.innerHTML = `
            <h3>Terjadi Kesalahan</h3>
            <p>Silakan refresh halaman atau hubungi support.</p>
            <button onclick="location.reload()" style="background:white;color:#FF6F6F;border:none;padding:10px 20px;border-radius:5px;margin-top:10px;cursor:pointer;">
                Refresh Halaman
            </button>
        `;
        document.body.appendChild(errorDiv);
    }
});

// Prevent form submission
document.addEventListener('submit', (e) => e.preventDefault());

// Export functions for console debugging
window.NeooBitesDebug = {
    testAPI: function() {
        return window.neooChat.db.testConnection();
    },
    viewData: function() {
        return {
            allData: JSON.parse(localStorage.getItem('neooBitesAllData')) || [],
            csvData: JSON.parse(localStorage.getItem('neooBitesCSVData')) || [],
            offlineQueue: JSON.parse(localStorage.getItem('neooBitesOfflineQueue')) || []
        };
    },
    clearData: function() {
        window.neooChat.db.clearLocalData();
    },
    testSend: function(message) {
        const testData = {
            initial_feedback: message || 'Test dari console',
            follow_up_feedback: 'Test follow up',
            sentiment: 'positif',
            date: new Date().toLocaleDateString('id-ID'),
            time: new Date().toLocaleTimeString('id-ID'),
            session_id: 'console_test_' + Date.now(),
            feedback_type: 'test'
        };
        
        return window.neooChat.db.saveFeedback(testData);
    }
};

console.log('🎉 Neoo Bites Chat script loaded successfully!');