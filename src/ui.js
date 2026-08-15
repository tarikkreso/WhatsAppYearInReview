export function initUI(state) {
    console.log('UI Initialized');
    renderUploadScreen(state);
}

function renderUploadScreen(state) {
    const app = document.querySelector('#app');
    app.innerHTML = `
    <div class="screen active" id="upload-screen">
      <h1>My Chat Wrapped</h1>
      <p>Drop your WhatsApp chat export (.txt) here</p>
      <!-- Drop zone will act as the input trigger -->
      <div id="drop-zone" style="border: 2px dashed #555; padding: 3rem; margin-top: 2rem; border-radius: 1rem; cursor: pointer;">
        Drag & Drop or Click to Upload
      </div>
      <input type="file" id="file-input" accept=".txt" style="display: none;" />
    </div>
  `;

    // Setup listeners
    setupUploadListeners(state);
}

function setupUploadListeners(state) {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');

    // Click to upload
    dropZone.addEventListener('click', () => fileInput.click());

    // File Input Change
    fileInput.addEventListener('change', (e) => handleFile(e.target.files[0], state));

    // Drag & Drop
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        if (e.dataTransfer.files.length) {
            handleFile(e.dataTransfer.files[0], state);
        }
    });
}

function handleFile(file, state) {
    if (!file) return;

    if (file.type !== 'text/plain' && !file.name.endsWith('.txt')) {
        alert('Please upload a valid WhatsApp .txt file');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const content = e.target.result;

        // Dynamic import to keep initial load fast
        Promise.all([
            import('./parser.js'),
            import('./analytics.js')
        ]).then(([parserMod, analyticsMod]) => {
            const chatData = parserMod.parseChat(content);
            const stats = analyticsMod.analyzeChat(chatData);

            state.chatData = chatData;
            state.stats = stats;
            state.step = 'results';

            renderResults(state);
        });
    };
    reader.readAsText(file);
}

function renderResults(state) {
    const app = document.getElementById('app');
    const stats = state.stats;

    if (!stats) {
        alert('Could not analyze chat. Please check the file format.');
        return;
    }

    // Determine top sender
    const topSender = Object.entries(stats.participants)
        .sort((a, b) => b[1] - a[1])[0];

    // Generate Slides HTML
    app.innerHTML = `
        <div id="deck" class="deck">
            <!-- Slide 0: Intro -->
            <div class="slide active" style="background: #000;">
                <h1 class="animate-pop">Ready for your<br><span style="color: var(--whatsapp-teal)">Chat Wrapped?</span></h1>
                <p>Analyzing ${stats.totalMessages.toLocaleString()} messages...</p>
            </div>

            <!-- Slide 1: Total Messages -->
            <div class="slide" style="background: #440a67;">
                <h2>You exchanged</h2>
                <h1 class="big-number animate-slide-up">${stats.totalMessages.toLocaleString()}</h1>
                <h2>messages this year</h2>
            </div>
            
            <!-- Slide 2: Top Sender -->
            <div class="slide" style="background: #0b525b;">
                <h2>The Chatbox Chatterbox is</h2>
                <h1 class="animate-pop" style="color: #4ecdc4">${topSender[0]}</h1>
                <p>with ${topSender[1].toLocaleString()} messages</p>
                <div class="bar-chart-container" id="participants-chart"></div>
            </div>

            <!-- Slide 3: Peak Time -->
            <div class="slide" style="background: #9336b4;">
                <h2>You are most active at</h2>
                <h1 class="big-number">${getPeakHour(stats.hourly)}:00</h1>
                <p>Night Owl or Early Bird?</p>
                <div class="chart" id="hourly-chart" style="height: 100px; display: flex; align-items: flex-end; gap: 2px;"></div>
            </div>
            
             <!-- Slide 4: Longest Streak -->
            <div class="slide" style="background: #e0218a;">
                <h2>Longest Streak</h2>
                <h1 class="big-number">${stats.streak.longest} Days</h1>
                <p>Can you beat it next year?</p>
            </div>

            <!-- Slide 5: Top Emojis -->
            <div class="slide" style="background: #ffe135; color: #000;">
                <h2>Your Vibe</h2>
                <div class="emoji-container">
                    ${stats.topEmojis.map((e, i) => `
                        <div class="emoji-item animate-pop" style="animation-delay: ${i * 0.2}s">
                            <span style="font-size: ${4 - i * 0.5}rem">${e[0]}</span>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Slide 6: Outro -->
            <div class="slide" style="background: #000;">
                <h1>That's a wrap!</h1>
                <button id="restart-btn" style="margin-top: 2rem;">Analyze Another</button>
            </div>
        </div>
        
        <div class="controls">
            <div class="progress-bar-container">
                <div id="progress-bar" class="progress-bar"></div>
            </div>
        </div>
        
        <div id="tap-zones">
            <div id="prev-zone"></div>
            <div id="next-zone"></div>
        </div>
    `;

    // Render Charts
    renderHourlyChart(stats.hourly);

    // Initialize Deck Navigation
    initDeck();

    document.getElementById('restart-btn').addEventListener('click', () => location.reload());
}

function getPeakHour(hourly) {
    let max = 0;
    let hour = 0;
    hourly.forEach((count, h) => {
        if (count > max) {
            max = count;
            hour = h;
        }
    });
    return hour;
}

function renderHourlyChart(hourly) {
    const container = document.getElementById('hourly-chart');
    if (!container) return;

    const max = Math.max(...hourly);

    container.innerHTML = hourly.map(vals => {
        const h = (vals / max) * 100;
        return `<div style="width: 4%; height: ${h}%; background: rgba(255,255,255,0.7); border-radius: 2px;"></div>`;
    }).join('');
}

function initDeck() {
    const slides = document.querySelectorAll('.slide');
    const progressBar = document.getElementById('progress-bar');
    let currentSlide = 0;

    // Auto advance timer
    let timer = null;
    const SLIDE_DURATION = 4000;

    function showSlide(index) {
        if (index < 0) index = 0;
        if (index >= slides.length) {
            // End of deck
            return;
        }

        slides.forEach(s => s.classList.remove('active'));
        slides[index].classList.add('active');
        currentSlide = index;

        // Update progress
        const pct = ((index + 1) / slides.length) * 100;
        progressBar.style.width = `${pct}%`;

        resetTimer();
    }

    function next() { showSlide(currentSlide + 1); }
    function prev() { showSlide(currentSlide - 1); }

    function resetTimer() {
        if (timer) clearTimeout(timer);
        if (currentSlide < slides.length - 1) { // Don't auto advance last slide
            timer = setTimeout(next, SLIDE_DURATION);
        }
    }

    // Tap Zones
    document.getElementById('prev-zone').style.cssText = "position: absolute; left: 0; top: 0; width: 30%; height: 100%; z-index: 10;";
    document.getElementById('next-zone').style.cssText = "position: absolute; right: 0; top: 0; width: 70%; height: 100%; z-index: 10;";

    document.getElementById('prev-zone').addEventListener('click', () => { prev(); resetTimer(); });
    document.getElementById('next-zone').addEventListener('click', () => { next(); resetTimer(); });

    // Start
    showSlide(0);
}
