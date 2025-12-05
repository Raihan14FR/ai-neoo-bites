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
        
        console.log('✅ Elements initialized');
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

        // Input change
        this.messageInput.addEventListener('input', () => {
            const hasText = this.messageInput.value.trim().length > 0;
            this.sendButton.disabled = !hasText || this.isTyping;
        });

        // Auto-focus input
        setTimeout(() => {
            this.messageInput.focus();
        }, 1500);

        console.log('✅ Event listeners initialized');
    }

    setupScrollHandler() {
        // Observer untuk scroll otomatis
        this.observer = new MutationObserver(() => {
            this.scrollToBottomSmooth();
        });

        this.observer.observe(this.chatContainer, {
            childList: true,
            subtree: true
        });

        console.log('✅ Scroll handler initialized');
    }

    initializeChat() {
        // Clear chat container
        this.chatContainer.innerHTML = '';
        
        // Start conversation
        setTimeout(() => {
            this.showTypingIndicator();
            setTimeout(() => {
                this.addAIMessage("Halo! Selamat datang di Kotak Saran Digital Neoo Bites. Saya siap mendengarkan masukan Anda untuk membantu kami meningkatkan layanan.");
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
        
        // Trigger animation
        setTimeout(() => {
            messageDiv.style.animation = 'messageSlideIn 0.4s forwards';
        }, 10);
        
        // Focus input
        setTimeout(() => {
            this.messageInput.focus();
        }, 100);
        
        console.log(`📝 Message added: ${isAI ? 'AI' : 'User'} - ${text.substring(0, 50)}...`);
        
        return messageDiv;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    addAIMessage(text) {
        this.addMessage(text, true);
        this.hideTypingIndicator();
    }

    addUserMessage(text) {
        this.addMessage(text, false);
    }

    showTypingIndicator() {
        this.isTyping = true;
        this.sendButton.disabled = true;
        this.typingIndicator.classList.add('active');
        console.log('⌨️ Typing indicator shown');
    }

    hideTypingIndicator() {
        this.isTyping = false;
        this.sendButton.disabled = !this.messageInput.value.trim();
        this.typingIndicator.classList.remove('active');
        console.log('⌨️ Typing indicator hidden');
    }

    scrollToBottomSmooth() {
        setTimeout(() => {
            if (this.chatContainer.scrollHeight > this.chatContainer.clientHeight) {
                this.chatContainer.scrollTo({
                    top: this.chatContainer.scrollHeight,
                    behavior: 'smooth'
                });
            }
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

    async sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message || this.feedbackSubmitted || this.isTyping) {
            console.log('❌ Cannot send message:', { message, feedbackSubmitted: this.feedbackSubmitted, isTyping: this.isTyping });
            return;
        }

        console.log('📤 Sending message:', message.substring(0, 50));
        
        // Add user message
        this.addUserMessage(message);
        this.messageInput.value = '';
        this.sendButton.disabled = true;

        // Process based on conversation flow
        switch(this.conversationFlow) {
            case 1: // Initial feedback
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
                break;
                
            case 3: // Follow-up response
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
                break;
                
            case 5: // Confirmation
                const lowerMessage = message.toLowerCase();
                const isConfirmed = lowerMessage.includes('ya') || 
                                   lowerMessage.includes('benar') || 
                                   lowerMessage.includes('betul') ||
                                   lowerMessage.includes('ok') ||
                                   lowerMessage.includes('sip') ||
                                   lowerMessage.includes('iya');
                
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
                                this.addAIMessage("Happy Nice Day! - @neoo.bites");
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
                break;
                
            case 6: // Additional feedback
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
                break;
                
            default:
                console.error('❌ Unknown conversation flow:', this.conversationFlow);
                break;
        }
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
        const positiveWords = ['enak', 'bagus', 'mantap', 'puas', 'cepat', 'ramah', 'recommended', 'terbaik', 'sukses', 'suka', 'keren', 'inovasi', 'fresh', 'kebangkitan', 'improve', 'sempurna', 'wow', 'hebat', 'luar biasa', 'nikmat'];
        const negativeWords = ['lambat', 'buruk', 'jelek', 'kecewa', 'mahal', 'kurang', 'gagal', 'masalah', 'biasa', 'sedang', 'gagal', 'mengecewakan', 'jelek', 'tidak puas', 'mahal', 'kurang enak', 'tidak suka', 'buruk'];
        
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

    async saveFeedbackToDatabase() {
        console.log('💾 Saving feedback to database...');
        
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
            
            console.log('✅ Feedback saved:', result);
            
        } catch (error) {
            console.error('❌ Error saving feedback:', error);
            this.saveToLocalStorage(feedbackData);
            this.showSaveIndicator();
        }
    }

    async saveAdditionalFeedback() {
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
            
            // Simpan juga sebagai backup untuk Excel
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

    showSaveIndicator() {
        this.saveIndicator.classList.add('show');
        setTimeout(() => {
            this.saveIndicator.classList.remove('show');
        }, 2000);
    }

    showOfflineIndicator() {
        this.offlineIndicator.classList.add('show');
        setTimeout(() => {
            this.offlineIndicator.classList.remove('show');
        }, 3000);
    }

    showSuccessNotification() {
        this.successNotification.classList.add('show');
        setTimeout(() => {
            this.successNotification.classList.remove('show');
        }, 3000);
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

// ==============================
// DATABASE CLASS - SIMPLIFIED
// ==============================
class NeooBitesDB {
    constructor() {
        // GANTI INI DENGAN URL ANDA:
        this.API_URL = 'https://script.google.com/macros/s/AKfycbx4TnYr3uMNHG_x8tA2jNuzlFBbBmZZOxii8BZUMJnoUTGM72YSnPQi4V9RPhomM0I3xA/exec';
        
        this.isOnline = navigator.onLine;
        this.init();
        
        console.log('💾 Database initialized, online:', this.isOnline);
    }

    init() {
        // Online/offline detection
        window.addEventListener('online', () => {
            this.isOnline = true;
            console.log('🌐 Online: Syncing data...');
            this.syncOfflineData();
        });
        
        window.addEventListener('offline', () => {
            this.isOnline = false;
            console.log('📴 Offline mode');
        });
    }

    async saveFeedback(data) {
        console.log('💾 Attempting to save feedback:', data);
        
        // Always save locally first
        const localResult = this.saveLocally(data);
        
        // Try to save to Google Sheets if online
        if (this.isOnline) {
            try {
                const sheetsResult = await this.saveToGoogleSheets(data);
                console.log('✅ Saved to Google Sheets:', sheetsResult);
                return { ...sheetsResult, local: true };
            } catch (error) {
                console.warn('⚠️ Failed to save to Google Sheets, staying offline:', error);
                return { ...localResult, offline: true };
            }
        } else {
            console.log('📴 Offline: Only saved locally');
            return { ...localResult, offline: true };
        }
    }

    async saveToGoogleSheets(data) {
        console.log('📤 Sending to Google Sheets...');
        
        const payload = {
            action: 'save_feedback',
            data: {
                initial_feedback: data.initial_feedback || '',
                follow_up_feedback: data.follow_up_feedback || '',
                additional_feedback: data.additional_feedback || '',
                sentiment: data.sentiment || 'netral',
                date: data.date || new Date().toLocaleDateString('id-ID'),
                time: data.time || new Date().toLocaleTimeString('id-ID'),
                session_id: data.session_id || '',
                device: data.device || navigator.userAgent.substring(0, 100),
                feedback_type: data.feedback_type || 'utama'
            }
        };

        try {
            const response = await fetch(this.API_URL, {
                method: 'POST',
                mode: 'no-cors', // Important for Google Apps Script
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            });

            // With no-cors mode, we can't read the response
            // But we assume it succeeded if no error
            console.log('📨 Sent to Google Sheets (no-cors mode)');
            
            // Save to offline queue as backup
            this.addToOfflineQueue(data);
            
            return { 
                success: true, 
                message: 'Data sent to Google Sheets',
                timestamp: new Date().toISOString()
            };
            
        } catch (error) {
            console.error('❌ Error sending to Google Sheets:', error);
            throw error;
        }
    }

    saveLocally(data) {
        try {
            // Save to localStorage in multiple formats
            const localData = {
                ...data,
                local_saved: new Date().toISOString(),
                synced: false
            };

            // 1. Save to main storage
            let allData = JSON.parse(localStorage.getItem('neooBitesAllData')) || [];
            allData.push(localData);
            localStorage.setItem('neooBitesAllData', JSON.stringify(allData));

            // 2. Save to CSV format
            this.saveToCSVFormat(localData);

            // 3. Add to offline queue
            this.addToOfflineQueue(localData);

            console.log('💾 Saved locally, total records:', allData.length);
            
            return { 
                success: true, 
                local: true, 
                count: allData.length 
            };
        } catch (error) {
            console.error('❌ Error saving locally:', error);
            return { success: false, error: error.message };
        }
    }

    addToOfflineQueue(data) {
        try {
            let queue = JSON.parse(localStorage.getItem('neooBitesOfflineQueue')) || [];
            const queueItem = {
                ...data,
                queued_at: new Date().toISOString(),
                synced: false
            };
            
            queue.push(queueItem);
            localStorage.setItem('neooBitesOfflineQueue', JSON.stringify(queue));
            
            console.log('📝 Added to offline queue, size:', queue.length);
            
            return queue.length;
        } catch (error) {
            console.error('❌ Error adding to offline queue:', error);
            return 0;
        }
    }

    saveToCSVFormat(data) {
        const csvRow = {
            'No.': 'Auto',
            'Timestamp': new Date().toLocaleString('id-ID'),
            'Tanggal': data.date || '',
            'Waktu': data.time || '',
            'Masukan Utama': data.initial_feedback || '',
            'Follow-up': data.follow_up_feedback || '',
            'Masukan Tambahan': data.additional_feedback || '',
            'Sentimen': data.sentiment || 'netral',
            'Tipe': data.feedback_type || 'utama',
            'Session ID': data.session_id || '',
            'Device': data.device || '',
            'Status': this.isOnline ? 'Online' : 'Offline'
        };

        let csvData = JSON.parse(localStorage.getItem('neooBitesCSVData')) || [];
        csvData.push(csvRow);
        localStorage.setItem('neooBitesCSVData', JSON.stringify(csvData));
    }

    async syncOfflineData() {
        if (!this.isOnline) return;

        const queue = JSON.parse(localStorage.getItem('neooBitesOfflineQueue')) || [];
        
        if (queue.length === 0) return;

        console.log(`🔄 Syncing ${queue.length} offline items...`);

        for (let i = 0; i < queue.length; i++) {
            const item = queue[i];
            
            if (!item.synced) {
                try {
                    await this.saveToGoogleSheets(item);
                    item.synced = true;
                    item.synced_at = new Date().toISOString();
                    console.log(`✅ Synced item ${i + 1}/${queue.length}`);
                } catch (error) {
                    console.error(`❌ Failed to sync item ${i + 1}:`, error);
                    break;
                }
            }
        }

        // Update queue
        const updatedQueue = queue.filter(item => !item.synced);
        localStorage.setItem('neooBitesOfflineQueue', JSON.stringify(updatedQueue));

        console.log(`📊 Sync complete: ${queue.length - updatedQueue.length} synced, ${updatedQueue.length} remaining`);
    }

    getStats() {
        const allData = JSON.parse(localStorage.getItem('neooBitesAllData')) || [];
        const queue = JSON.parse(localStorage.getItem('neooBitesOfflineQueue')) || [];
        
        return {
            total: allData.length,
            synced: allData.filter(d => d.synced).length,
            pending: queue.length,
            online: this.isOnline
        };
    }

    exportAllData() {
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
}

// ==============================
// INITIALIZATION
// ==============================
document.addEventListener('DOMContentLoaded', () => {
    console.log('📱 DOM Content Loaded');
    
    try {
        // Initialize chat
        window.neooChat = new NeooBitesChat();
        
        // Add admin buttons if needed
        if (window.location.hash === '#admin') {
            addAdminButtons();
        }
        
        console.log('✅ Neoo Bites Chat ready!');
    } catch (error) {
        console.error('❌ Failed to initialize chat:', error);
        alert('Terjadi kesalahan. Silakan refresh halaman.');
    }
});

function addAdminButtons() {
    console.log('👨‍💼 Adding admin buttons');
    
    // Export button
    const exportBtn = document.createElement('button');
    exportBtn.innerHTML = '📊 Export Data';
    exportBtn.style.cssText = `
        position: fixed;
        bottom: 80px;
        right: 20px;
        background: linear-gradient(135deg, #FF6FB1 0%, #FF8EC8 100%);
        color: white;
        border: none;
        padding: 12px 20px;
        border-radius: 25px;
        font-family: 'Nunito', sans-serif;
        font-weight: 600;
        font-size: 14px;
        z-index: 1000;
        box-shadow: 0 4px 15px rgba(255, 111, 177, 0.3);
        cursor: pointer;
    `;
    exportBtn.onclick = () => {
        const count = window.neooChat.db.exportAllData();
        if (count > 0) {
            alert(`✅ ${count} data berhasil di-export!`);
        }
    };
    document.body.appendChild(exportBtn);
    
    // Stats button
    const statsBtn = document.createElement('button');
    statsBtn.innerHTML = '📈 View Stats';
    statsBtn.style.cssText = `
        position: fixed;
        bottom: 130px;
        right: 20px;
        background: linear-gradient(135deg, #6F8BFF 0%, #8EA1FF 100%);
        color: white;
        border: none;
        padding: 12px 20px;
        border-radius: 25px;
        font-family: 'Nunito', sans-serif;
        font-weight: 600;
        font-size: 14px;
        z-index: 1000;
        box-shadow: 0 4px 15px rgba(111, 139, 255, 0.3);
        cursor: pointer;
    `;
    statsBtn.onclick = () => {
        const stats = window.neooChat.db.getStats();
        const allData = JSON.parse(localStorage.getItem('neooBitesAllData')) || [];
        
        // Count sentiments
        const sentiments = {
            positif: 0,
            netral: 0,
            negatif: 0
        };
        
        allData.forEach(item => {
            const sentiment = item.sentiment || 'netral';
            sentiments[sentiment] = (sentiments[sentiment] || 0) + 1;
        });
        
        const message = `📊 STATISTIK FEEDBACK\n\n` +
                      `Total Data: ${stats.total}\n` +
                      `✅ Positif: ${sentiments.positif}\n` +
                      `⚠️ Netral: ${sentiments.netral}\n` +
                      `❌ Negatif: ${sentiments.negatif}\n` +
                      `📤 Pending Sync: ${stats.pending}\n` +
                      `🌐 Status: ${stats.online ? 'Online' : 'Offline'}`;
        
        alert(message);
    };
    document.body.appendChild(statsBtn);
    
    // Clear data button (for testing)
    const clearBtn = document.createElement('button');
    clearBtn.innerHTML = '🗑️ Clear Test Data';
    clearBtn.style.cssText = `
        position: fixed;
        bottom: 180px;
        right: 20px;
        background: linear-gradient(135deg, #FF6F6F 0%, #FF8E8E 100%);
        color: white;
        border: none;
        padding: 12px 20px;
        border-radius: 25px;
        font-family: 'Nunito', sans-serif;
        font-weight: 600;
        font-size: 14px;
        z-index: 1000;
        box-shadow: 0 4px 15px rgba(255, 111, 111, 0.3);
        cursor: pointer;
        display: none; // Hidden by default
    `;
    clearBtn.onclick = () => {
        if (confirm('Hapus semua data lokal? Ini hanya untuk testing!')) {
            localStorage.removeItem('neooBitesAllData');
            localStorage.removeItem('neooBitesCSVData');
            localStorage.removeItem('neooBitesOfflineQueue');
            localStorage.removeItem('neooBitesExcelBackup');
            localStorage.removeItem('neooBitesFeedbacks');
            alert('✅ Semua data lokal telah dihapus!');
        }
    };
    document.body.appendChild(clearBtn);
    
    // Show clear button only if there's data
    const hasData = localStorage.getItem('neooBitesAllData') || 
                    localStorage.getItem('neooBitesCSVData');
    if (hasData) {
        clearBtn.style.display = 'block';
    }
}

// Prevent form submission
document.addEventListener('submit', (e) => e.preventDefault());
