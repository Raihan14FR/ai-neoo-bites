class NeooBitesChat {
    constructor() {
        this.conversationFlow = 0;
        this.userFeedback = {};
        this.feedbackSubmitted = false; // Mulai dengan false, tidak terkunci
        this.isTyping = false;
        this.currentSessionId = this.generateSessionId();
        
        // GOOGLE SHEETS API URL
        this.GOOGLE_SHEETS_URL = 'https://script.google.com/macros/s/AKfycbx4TnYr3uMNHG_x8tA2jNuzlFBbBmZZOxii8BZUMJnoUTGM72YSnPQi4V9RPhomM0I3xA/exec';
        
        this.initializeElements();
        this.initializeEventListeners();
        this.setupScrollHandler();
        this.initializeChat();
        
        console.log('🚀 NeooBitesChat initialized - Input aktif dari awal');
    }

    initializeElements() {
        this.chatContainer = document.getElementById('chat-container');
        this.messageInput = document.getElementById('message-input');
        this.sendButton = document.getElementById('send-button');
        this.typingIndicator = document.getElementById('typing-indicator');
        this.successNotification = document.getElementById('success-notification');
        this.progressSteps = document.querySelectorAll('.progress-step');
        
        // Pastikan input aktif
        this.enableInput();
    }

    enableInput() {
        this.messageInput.disabled = false;
        this.messageInput.placeholder = "Tulis masukan Anda...";
        this.sendButton.disabled = !this.messageInput.value.trim();
        this.messageInput.style.backgroundColor = 'white';
        this.messageInput.style.cursor = 'text';
        
        // Remove hint jika ada
        const hint = document.querySelector('.refresh-hint');
        if (hint) hint.remove();
    }

    disableInput() {
        this.messageInput.disabled = true;
        this.messageInput.placeholder = "Terima kasih! Anda sudah memberikan masukan.";
        this.sendButton.disabled = true;
        this.messageInput.style.backgroundColor = '#f5f5f5';
        this.messageInput.style.cursor = 'not-allowed';
        
        // Add hint text
        const hint = document.createElement('p');
        hint.className = 'refresh-hint';
        hint.innerHTML = '↻ Refresh halaman untuk memberikan masukan lagi';
        hint.style.cssText = `
            text-align: center;
            color: #FF6FB1;
            font-size: 12px;
            margin-top: 5px;
            font-weight: 600;
        `;
        
        const inputContainer = document.querySelector('.input-wrapper');
        if (inputContainer) {
            inputContainer.parentNode.insertBefore(hint, inputContainer.nextSibling);
        }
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

        // Input change - aktifkan tombol jika ada teks
        this.messageInput.addEventListener('input', () => {
            const hasText = this.messageInput.value.trim().length > 0;
            this.sendButton.disabled = !hasText || this.isTyping;
        });

        // Auto-focus input setelah splash screen
        setTimeout(() => {
            this.messageInput.focus();
        }, 1500);
        
        console.log('✅ Event listeners initialized');
    }

    setupScrollHandler() {
        // Scroll otomatis ketika ada pesan baru
        this.observer = new MutationObserver(() => {
            setTimeout(() => {
                this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
            }, 100);
        });
        this.observer.observe(this.chatContainer, { childList: true });
    }

    initializeChat() {
        // Clear chat container
        this.chatContainer.innerHTML = '';
        
        // Mulai percakapan setelah splash screen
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
        
        console.log('✅ Chat initialized - Ready for input');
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
        this.scrollToBottom();
        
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
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.isTyping = false;
        // Aktifkan tombol jika ada teks di input
        this.sendButton.disabled = !this.messageInput.value.trim();
        this.typingIndicator.classList.remove('active');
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
    }

    getRandomOpeningQuestion() {
        const questions = [
            "Bisakah Anda ceritakan pengalaman terakhir Anda dengan produk Neoo Bites?",
            "Bagaimana pendapat Anda tentang inovasi terbaru dari Neoo Bites?",
            "Apa yang membuat Anda tertarik dengan Neoo Bites?",
            "Dari pengalaman Anda, apa yang menurut Anda menjadi keunggulan Neoo Bites?",
            "Sebagai bagian dari kebangkitan Neoo Bites, kami ingin mendengar masukan langsung dari pelanggan. Bisa ceritakan pengalaman Anda?"
        ];
        return questions[Math.floor(Math.random() * questions.length)];
    }

    getFollowUpQuestion() {
        if (Math.random() < 0.5) {
            const transformationQuestions = [
                "Bagaimana pendapat Anda tentang transformasi dan 'kebangkitan' Neoo Bites belakangan ini?",
                "Apa yang paling Anda sukai dari perubahan Neoo Bites akhir-akhir ini?",
                "Jika Neoo Bites adalah bagian dari hidup Anda, ceritakan momen spesialnya!",
                "Apa harapan Anda untuk Neoo Bites di masa depan?",
                "Dari semua inovasi Neoo Bites, mana yang paling berdampak untuk Anda?"
            ];
            return transformationQuestions[Math.floor(Math.random() * transformationQuestions.length)];
        }
        
        const questions = [
            "Apa yang menurut Anda bisa kami tingkatkan untuk membuat Neoo Bites lebih baik lagi?",
            "Jika Neoo Bites meluncurkan varian baru, produk seperti apa yang Anda harapkan?",
            "Bagaimana pendapat Anda tentang perjalanan transformasi Neoo Bites belakangan ini?",
            "Apa yang membuat Anda tetap setia memilih Neoo Bites dibanding brand lain?",
            "Sebagai bagian dari 'Kebangkitan Neoo Bites', fitur atau layanan apa yang paling Anda nantikan?"
        ];
        return questions[Math.floor(Math.random() * questions.length)];
    }

    async sendMessage() {
        // Cek apakah sudah submit
        if (this.feedbackSubmitted) {
            this.showTypingIndicator();
            setTimeout(() => {
                this.addAIMessage("Anda sudah memberikan masukan. Refresh halaman untuk memberikan masukan lagi.");
            }, 1000);
            return;
        }

        const message = this.messageInput.value.trim();
        if (!message || this.isTyping) {
            console.log('❌ Cannot send:', { message, isTyping: this.isTyping });
            return;
        }

        console.log('📤 Sending message:', message.substring(0, 50));
        
        // Add user message
        this.addUserMessage(message);
        this.messageInput.value = '';
        this.sendButton.disabled = true;

        // Process berdasarkan conversation flow
        switch(this.conversationFlow) {
            case 1: // Initial feedback
                this.userFeedback.initial = message;
                this.userFeedback.sentiment = this.analyzeSentiment(message);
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
                    this.addAIMessage(this.createSummary());
                    
                    this.showTypingIndicator();
                    setTimeout(() => {
                        this.addAIMessage("Apakah ringkasan ini sudah sesuai? (Jawab 'ya' untuk konfirmasi)");
                        this.conversationFlow = 5;
                    }, 1500);
                }, 1500);
                break;
                
            case 5: // Confirmation
                const lowerMessage = message.toLowerCase();
                if (lowerMessage.includes('ya') || 
                    lowerMessage.includes('benar') || 
                    lowerMessage.includes('iya') || 
                    lowerMessage.includes('betul') ||
                    lowerMessage === 'y' ||
                    lowerMessage === 'yes') {
                    
                    // MARK AS SUBMITTED
                    this.feedbackSubmitted = true;
                    
                    // Save feedback
                    await this.saveFeedback();
                    
                    // Disable input
                    this.disableInput();
                    
                    this.showTypingIndicator();
                    setTimeout(() => {
                        this.addAIMessage("Terima kasih atas masukan berharga Anda! 🎉");
                        this.showTypingIndicator();
                        setTimeout(() => {
                            this.addAIMessage("Masukan Anda telah disimpan dan akan kami tinjau. Refresh halaman jika ingin memberikan masukan lagi.");
                            this.showSuccessNotification();
                        }, 1500);
                    }, 1500);
                } else {
                    this.showTypingIndicator();
                    setTimeout(() => {
                        this.addAIMessage("Mari kita ulang dari awal. Bisakah Anda ceritakan pengalaman Anda dengan Neoo Bites?");
                        this.conversationFlow = 1;
                        this.userFeedback = {};
                        this.updateProgress(1);
                    }, 1500);
                }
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
        const lowerText = text.toLowerCase();
        const positiveWords = ['enak', 'bagus', 'mantap', 'puas', 'cepat', 'ramah', 'terbaik', 'sukses', 'suka', 'keren', 'recommended', 'fresh', 'nikmat'];
        const negativeWords = ['lambat', 'buruk', 'kecewa', 'mahal', 'kurang', 'jelek', 'gagal', 'mengecewakan', 'tidak puas'];
        
        let positive = 0, negative = 0;
        positiveWords.forEach(word => lowerText.includes(word) && positive++);
        negativeWords.forEach(word => lowerText.includes(word) && negative++);
        
        if (positive > negative) return 'positif';
        if (negative > positive) return 'negatif';
        return 'netral';
    }

    async saveFeedback() {
        const feedbackData = {
            initial_feedback: this.userFeedback.initial || '',
            follow_up_feedback: this.userFeedback.followUp || '',
            sentiment: this.userFeedback.sentiment || 'netral',
            date: new Date().toLocaleDateString('id-ID'),
            time: new Date().toLocaleTimeString('id-ID'),
            session_id: this.currentSessionId,
            timestamp: new Date().toISOString(),
            device: navigator.userAgent.substring(0, 200),
            feedback_type: 'utama'
        };

        console.log('💾 Saving feedback:', feedbackData);

        try {
            // Simpan ke Google Sheets
            await this.saveToGoogleSheets(feedbackData);
            
            // Simpan ke localStorage sebagai backup
            this.saveToLocalStorage(feedbackData);
            
            // Tampilkan indikator sukses
            this.showSaveIndicator('✓ Data tersimpan ke Google Sheets');
            
        } catch (error) {
            console.error('❌ Error saving to Google Sheets:', error);
            
            // Simpan ke localStorage saja
            this.saveToLocalStorage(feedbackData);
            this.showSaveIndicator('✓ Data tersimpan lokal');
        }
    }

    async saveToGoogleSheets(data) {
        const payload = {
            action: 'save_feedback',
            data: data
        };

        try {
            // Gunakan mode 'no-cors' untuk Google Apps Script
            await fetch(this.GOOGLE_SHEETS_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            });

            console.log('✅ Data sent to Google Sheets');
            
        } catch (error) {
            console.error('❌ Google Sheets error:', error);
            throw error;
        }
    }

    saveToLocalStorage(data) {
        try {
            // Simpan ke storage utama
            let allData = JSON.parse(localStorage.getItem('neooFeedbackData')) || [];
            allData.push(data);
            localStorage.setItem('neooFeedbackData', JSON.stringify(allData));

            // Simpan ke format CSV
            this.saveToCSV(data);
            
            console.log('💾 Saved locally, total records:', allData.length);
            
        } catch (error) {
            console.error('❌ Error saving to localStorage:', error);
        }
    }

    saveToCSV(data) {
        const csvData = {
            'Tanggal': data.date,
            'Waktu': data.time,
            'Masukan Utama': data.initial_feedback || '',
            'Follow-up': data.follow_up_feedback || '',
            'Sentimen': data.sentiment || 'netral',
            'Session ID': data.session_id,
            'Device': data.device || '',
            'Status': 'Submitted'
        };

        let csv = JSON.parse(localStorage.getItem('neooCSVData')) || [];
        csv.push(csvData);
        localStorage.setItem('neooCSVData', JSON.stringify(csv));
    }

    showSaveIndicator(message) {
        const indicator = document.createElement('div');
        indicator.textContent = message;
        indicator.style.cssText = `
            position: fixed;
            top: 70px;
            right: 10px;
            background: #4CAF50;
            color: white;
            padding: 10px 15px;
            border-radius: 20px;
            font-family: Nunito;
            font-weight: 600;
            z-index: 1000;
            box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
        `;
        
        document.body.appendChild(indicator);
        
        setTimeout(() => {
            indicator.style.opacity = '0';
            indicator.style.transition = 'opacity 0.5s';
            setTimeout(() => {
                document.body.removeChild(indicator);
            }, 500);
        }, 2000);
    }

    showSuccessNotification() {
        this.successNotification.classList.add('show');
        setTimeout(() => {
            this.successNotification.classList.remove('show');
        }, 3000);
    }

    generateSessionId() {
        return 'neoo_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
}

// ============================================
// ADMIN FUNCTIONS
// ============================================

function exportToCSV() {
    const csvData = JSON.parse(localStorage.getItem('neooCSVData')) || [];
    
    if (csvData.length === 0) {
        alert('Belum ada data untuk di-export');
        return;
    }

    const headers = Object.keys(csvData[0]).join(',');
    const rows = csvData.map((item, index) => {
        const values = Object.values(item).map(value => {
            const str = String(value);
            return str.includes(',') || str.includes('"') || str.includes('\n')
                ? `"${str.replace(/"/g, '""')}"`
                : str;
        });
        return (index + 1) + ',' + values.join(',');
    }).join('\n');

    const csvContent = 'No.,' + headers + '\n' + rows;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.href = url;
    link.download = `neoo_bites_feedback_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    alert(`✅ ${csvData.length} data berhasil di-export!`);
}

function viewStats() {
    const allData = JSON.parse(localStorage.getItem('neooFeedbackData')) || [];
    const sentiments = { positif: 0, netral: 0, negatif: 0 };
    
    allData.forEach(item => {
        const sentiment = item.sentiment || 'netral';
        sentiments[sentiment] = (sentiments[sentiment] || 0) + 1;
    });
    
    const total = allData.length;
    const message = `
📊 STATISTIK FEEDBACK NEOO BITES

Total Masukan: ${total}

✅ Positif: ${sentiments.positif}
⚠️ Netral: ${sentiments.netral}
❌ Negatif: ${sentiments.negatif}

💾 Data tersimpan di: Google Sheets + Local Storage
    `;
    
    alert(message);
}

// ============================================
// INITIALIZATION
// ============================================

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
    // Export button
    const exportBtn = document.createElement('button');
    exportBtn.innerHTML = '📊 Export CSV';
    exportBtn.style.cssText = `
        position: fixed;
        bottom: 80px;
        right: 20px;
        background: #FF6FB1;
        color: white;
        border: none;
        padding: 12px 20px;
        border-radius: 25px;
        font-family: Nunito;
        font-weight: 600;
        z-index: 1000;
        cursor: pointer;
        box-shadow: 0 4px 15px rgba(255, 111, 177, 0.3);
    `;
    exportBtn.onclick = exportToCSV;
    document.body.appendChild(exportBtn);
    
    // Stats button
    const statsBtn = document.createElement('button');
    statsBtn.innerHTML = '📈 View Stats';
    statsBtn.style.cssText = `
        position: fixed;
        bottom: 130px;
        right: 20px;
        background: #6F8BFF;
        color: white;
        border: none;
        padding: 12px 20px;
        border-radius: 25px;
        font-family: Nunito;
        font-weight: 600;
        z-index: 1000;
        cursor: pointer;
        box-shadow: 0 4px 15px rgba(111, 139, 255, 0.3);
    `;
    statsBtn.onclick = viewStats;
    document.body.appendChild(statsBtn);
}

// Prevent form submission
document.addEventListener('submit', (e) => e.preventDefault());
