// Audio Context
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

// Game State
const state = {
    isRecording: false,
    isPlaying: false,
    recording: [],
    startTime: 0,
    bpm: 120,
    volume: 0.7
};

// DOM Elements
const recordBtn = document.getElementById('recordBtn');
const playBtn = document.getElementById('playBtn');
const clearBtn = document.getElementById('clearBtn');
const bpmSlider = document.getElementById('bpm');
const bpmValue = document.getElementById('bpmValue');
const volumeSlider = document.getElementById('volume');
const volumeValue = document.getElementById('volumeValue');
const drumPads = document.querySelectorAll('.drum-pad');
const recordingStatus = document.getElementById('recordingStatus');
const statusText = document.querySelector('.status-text');
const recordingLength = document.getElementById('recordingLength');
const beatsCount = document.getElementById('beatsCount');
const durationDisplay = document.getElementById('durationDisplay');
const taskbarBtns = document.querySelectorAll('.taskbar-btn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    setupTaskbarFiltering();
});

// Setup Event Listeners
function setupEventListeners() {
    // Record button
    recordBtn.addEventListener('click', toggleRecording);

    // Play button
    playBtn.addEventListener('click', playRecording);

    // Clear button
    clearBtn.addEventListener('click', clearRecording);

    // BPM control
    bpmSlider.addEventListener('input', (e) => {
        state.bpm = parseInt(e.target.value);
        bpmValue.textContent = state.bpm;
    });

    // Volume control
    volumeSlider.addEventListener('input', (e) => {
        state.volume = parseInt(e.target.value) / 100;
        volumeValue.textContent = e.target.value + '%';
    });

    // Drum pads - mouse click
    drumPads.forEach(pad => {
        pad.addEventListener('click', () => playDrumSound(pad));
    });

    // Keyboard events
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
}

// Setup Taskbar Filtering
function setupTaskbarFiltering() {
    taskbarBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active button
            taskbarBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Filter drum pads
            const filter = btn.dataset.filter;
            filterDrumPads(filter);
        });
    });
}

// Filter Drum Pads
function filterDrumPads(filter) {
    drumPads.forEach(pad => {
        const drumType = pad.dataset.drum;
        let show = false;

        if (filter === 'all') {
            show = true;
        } else if (filter === 'kick' && drumType.includes('kick')) {
            show = true;
        } else if (filter === 'snare' && drumType.includes('snare')) {
            show = true;
        } else if (filter === 'hihat' && drumType.includes('hihat')) {
            show = true;
        } else if (filter === 'tom' && drumType.includes('tom')) {
            show = true;
        } else if (filter === 'clap-snap' && (drumType.includes('clap') || drumType.includes('snap'))) {
            show = true;
        } else if (filter === 'cymbal' && drumType.includes('cymbal')) {
            show = true;
        }

        pad.style.display = show ? 'flex' : 'none';
    });
}

// Key mapping
const keyMap = {
    'Q': 'kick-hard',
    'W': 'kick-soft',
    'E': 'clap',
    'R': 'snap',
    'A': 'hihat-closed',
    'S': 'hihat-open',
    'D': 'snare',
    'F': 'snare-rim',
    'Z': 'tom-high',
    'X': 'tom-mid',
    'C': 'tom-low',
    'V': 'cymbal-crash'
};

// Handle Keyboard Down
function handleKeyDown(e) {
    const key = e.key.toUpperCase();
    if (keyMap[key]) {
        const drum = keyMap[key];
        const pad = document.querySelector(`[data-drum="${drum}"]`);
        if (pad) {
            pad.classList.add('active');
            playDrumSound(pad);
        }
    }
}

// Handle Keyboard Up
function handleKeyUp(e) {
    const key = e.key.toUpperCase();
    if (keyMap[key]) {
        const drum = keyMap[key];
        const pad = document.querySelector(`[data-drum="${drum}"]`);
        if (pad) {
            pad.classList.remove('active');
        }
    }
}

// Play Drum Sound
function playDrumSound(padElement) {
    const drumType = padElement.dataset.drum;
    
    // Record the beat if recording
    if (state.isRecording) {
        const timestamp = audioContext.currentTime - state.startTime;
        state.recording.push({
            drum: drumType,
            time: timestamp
        });
        updateRecordingInfo();
    }

    // Play the sound
    playSound(drumType);

    // Visual feedback
    padElement.classList.add('active');
    setTimeout(() => {
        padElement.classList.remove('active');
    }, 100);
}

// Toggle Recording
function toggleRecording() {
    if (state.isRecording) {
        // Stop recording
        state.isRecording = false;
        recordBtn.classList.remove('recording');
        recordingStatus.classList.remove('recording');
        statusText.textContent = 'Recording stopped - Click play to preview';
        recordBtn.textContent = '🔴 Record';
    } else {
        // Start recording
        state.isRecording = true;
        state.recording = [];
        state.startTime = audioContext.currentTime;
        recordBtn.classList.add('recording');
        recordingStatus.classList.add('recording');
        statusText.textContent = 'Recording in progress...';
        recordBtn.textContent = '⏹ Stop';
        updateRecordingInfo();
    }
}

// Play Recording
function playRecording() {
    if (state.recording.length === 0) return;

    if (state.isPlaying) {
        // Stop playback
        state.isPlaying = false;
        playBtn.textContent = '▶ Play';
        statusText.textContent = 'Playback stopped';
        return;
    }

    // Start playback
    state.isPlaying = true;
    playBtn.textContent = '⏸ Stop';
    statusText.textContent = 'Playing recording...';
    recordBtn.disabled = true;

    const playbackStartTime = audioContext.currentTime;

    state.recording.forEach(beat => {
        const scheduleTime = playbackStartTime + beat.time;
        const delay = scheduleTime - audioContext.currentTime;

        setTimeout(() => {
            if (state.isPlaying) {
                playSound(beat.drum);
                // Visual feedback on pad
                const pad = document.querySelector(`[data-drum="${beat.drum}"]`);
                if (pad) {
                    pad.style.opacity = '0.7';
                    setTimeout(() => {
                        pad.style.opacity = '1';
                    }, 100);
                }
            }
        }, delay * 1000);
    });

    // Stop playback after recording ends
    const recordingDuration = Math.max(...state.recording.map(b => b.time), 0) + 0.5;
    setTimeout(() => {
        state.isPlaying = false;
        playBtn.textContent = '▶ Play';
        recordBtn.disabled = false;
        statusText.textContent = 'Ready to record';
    }, recordingDuration * 1000);
}

// Clear Recording
function clearRecording() {
    if (state.recording.length === 0) return;
    if (!confirm('Are you sure you want to clear your recording?')) return;

    state.recording = [];
    state.isRecording = false;
    state.isPlaying = false;
    recordBtn.classList.remove('recording');
    recordBtn.textContent = '🔴 Record';
    recordingStatus.classList.remove('recording');
    statusText.textContent = 'Ready to record';
    playBtn.textContent = '▶ Play';
    recordBtn.disabled = false;
    updateRecordingInfo();
}

// Update Recording Info
function updateRecordingInfo() {
    if (state.recording.length === 0) {
        recordingLength.textContent = 'No recording yet';
        beatsCount.textContent = '0';
        durationDisplay.textContent = '0s';
        playBtn.disabled = true;
    } else {
        recordingLength.textContent = `${state.recording.length} beat(s)`;
        beatsCount.textContent = state.recording.length;
        const duration = Math.max(...state.recording.map(b => b.time), 0);
        durationDisplay.textContent = duration.toFixed(2) + 's';
        playBtn.disabled = false;
    }
}

// Play Sound Function
function playSound(drumType) {
    const time = audioContext.currentTime;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();

    gain.connect(filter);
    filter.connect(audioContext.destination);
    osc.connect(gain);

    // Set gain
    gain.gain.setValueAtTime(state.volume, time);

    switch (drumType) {
        case 'kick-hard':
            playKick(osc, gain, filter, time, 0.5);
            break;
        case 'kick-soft':
            playKick(osc, gain, filter, time, 0.3);
            break;
        case 'snare':
            playSnare(osc, gain, filter, time);
            break;
        case 'snare-rim':
            playRim(osc, gain, filter, time);
            break;
        case 'hihat-closed':
            playHihat(osc, gain, filter, time, 0.05);
            break;
        case 'hihat-open':
            playHihat(osc, gain, filter, time, 0.2);
            break;
        case 'tom-high':
            playTom(osc, gain, filter, time, 200);
            break;
        case 'tom-mid':
            playTom(osc, gain, filter, time, 150);
            break;
        case 'tom-low':
            playTom(osc, gain, filter, time, 100);
            break;
        case 'clap':
            playClap(osc, gain, filter, time);
            break;
        case 'snap':
            playSnap(osc, gain, filter, time);
            break;
        case 'cymbal-crash':
            playCrash(osc, gain, filter, time);
            break;
    }
}

// Drum Sound Functions
function playKick(osc, gain, filter, time, intensity) {
    osc.frequency.setValueAtTime(150 * intensity, time);
    osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);
    osc.start(time);
    osc.stop(time + 0.5);
}

function playSnare(osc, gain, filter, time) {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(200, time);
    osc.frequency.exponentialRampToValueAtTime(100, time + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1000, time);
    osc.start(time);
    osc.stop(time + 0.15);
}

function playRim(osc, gain, filter, time) {
    osc.type = 'square';
    osc.frequency.setValueAtTime(400, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.08);
    osc.start(time);
    osc.stop(time + 0.08);
}

function playHihat(osc, gain, filter, time, duration) {
    osc.type = 'square';
    osc.frequency.setValueAtTime(300, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration);
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7000, time);
    osc.start(time);
    osc.stop(time + duration);
}

function playTom(osc, gain, filter, time, pitch) {
    osc.frequency.setValueAtTime(pitch, time);
    osc.frequency.exponentialRampToValueAtTime(50, time + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);
    osc.start(time);
    osc.stop(time + 0.2);
}

function playClap(osc, gain, filter, time) {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(250, time);
    osc.frequency.exponentialRampToValueAtTime(100, time + 0.12);
    gain.gain.setValueAtTime(state.volume, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.12);
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(500, time);
    osc.start(time);
    osc.stop(time + 0.12);
}

function playSnap(osc, gain, filter, time) {
    osc.type = 'square';
    osc.frequency.setValueAtTime(600, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.06);
    osc.start(time);
    osc.stop(time + 0.06);
}

function playCrash(osc, gain, filter, time) {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(400, time);
    osc.frequency.exponentialRampToValueAtTime(100, time + 0.8);
    gain.gain.setValueAtTime(state.volume * 0.6, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.8);
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(5000, time);
    osc.start(time);
    osc.stop(time + 0.8);
}
