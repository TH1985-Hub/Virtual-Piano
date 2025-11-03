class VirtualPiano {
    constructor() {
        this.keys = [
            { note: 'C', key: 'A', audio: null },
            { note: 'D', key: 'S', audio: null },
            { note: 'E', key: 'D', audio: null },
            { note: 'F', key: 'F', audio: null },
            { note: 'G', key: 'G', audio: null },
            { note: 'A', key: 'H', audio: null },
            { note: 'B', key: 'J', audio: null }
        ];
        
        this.isPlayingSequence = false;
        this.currentEditIndex = null;
        this.audioContext = null;
        
        this.init();
    }

    init() {
        this.createLayout();
        this.loadSounds();
        this.setupEventListeners();
    }

    createLayout() {
        const container = document.createElement('div');
        container.className = 'container';
        
        
        const header = document.createElement('header');
        const title = document.createElement('h1');
        title.textContent = 'Virtual Piano';
        const subtitle = document.createElement('div');
        subtitle.className = 'subtitle';
        subtitle.textContent = 'Play by clicking keys or pressing A,S,D,F,G,H,J';
        
        header.appendChild(title);
        header.appendChild(subtitle);
        container.appendChild(header);
        
        
        const piano = document.createElement('div');
        piano.className = 'piano';
        piano.id = 'piano';
        
        this.keys.forEach((keyData, index) => {
            const keyElement = this.createKeyElement(keyData, index);
            piano.appendChild(keyElement);
        });
        
        container.appendChild(piano);
        
        const controls = document.createElement('div');
        controls.className = 'controls';
        
        const inputContainer = document.createElement('div');
        inputContainer.className = 'sequence-input-container';
        
        const sequenceInput = document.createElement('input');
        sequenceInput.type = 'text';
        sequenceInput.className = 'sequence-input';
        sequenceInput.placeholder = 'Enter sequence (e.g., ASDFGHJ)';
        sequenceInput.maxLength = this.keys.length * 2; 
        const playButton = document.createElement('button');
        playButton.className = 'play-btn';
        playButton.textContent = 'Play Sequence';
        
        const instructions = document.createElement('div');
        instructions.className = 'instructions';
        instructions.textContent = `Enter up to ${this.keys.length * 2} characters (A,S,D,F,G,H,J)`;
        
        inputContainer.appendChild(sequenceInput);
        inputContainer.appendChild(playButton);
        inputContainer.appendChild(instructions);
        controls.appendChild(inputContainer);
        container.appendChild(controls);
        
        
        this.createEditModal();
        
        document.body.appendChild(container);
    }

    createKeyElement(keyData, index) {
        const key = document.createElement('div');
        key.className = 'key';
        key.dataset.index = index;
        
        const keyLabel = document.createElement('div');
        keyLabel.className = 'key-label';
        keyLabel.textContent = keyData.key;
        
        const keyNote = document.createElement('div');
        keyNote.className = 'key-note';
        keyNote.textContent = keyData.note;
        
        const editBtn = document.createElement('button');
        editBtn.className = 'edit-btn';
        editBtn.textContent = '✎';
        editBtn.title = 'Change key assignment';
        
        key.appendChild(keyLabel);
        key.appendChild(keyNote);
        key.appendChild(editBtn);
        
        return key;
    }

    createEditModal() {
        const overlay = document.createElement('div');
        overlay.className = 'edit-modal-overlay';
        
        const modal = document.createElement('div');
        modal.className = 'edit-modal';
        
        const title = document.createElement('h3');
        title.textContent = 'Change Key Assignment';
        
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'edit-input';
        input.maxLength = 1;
        
        const buttons = document.createElement('div');
        buttons.className = 'modal-buttons';
        
        const confirmBtn = document.createElement('button');
        confirmBtn.className = 'modal-btn confirm-btn';
        confirmBtn.textContent = 'Confirm (Enter)';
        
        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'modal-btn cancel-btn';
        cancelBtn.textContent = 'Cancel (Esc)';
        
        buttons.appendChild(confirmBtn);
        buttons.appendChild(cancelBtn);
        
        modal.appendChild(title);
        modal.appendChild(input);
        modal.appendChild(buttons);
        
        document.body.appendChild(overlay);
        document.body.appendChild(modal);
        
        this.editModal = modal;
        this.editOverlay = overlay;
        this.editInput = input;
        this.confirmBtn = confirmBtn;
        this.cancelBtn = cancelBtn;
    }

    loadSounds() {
        this.keys.forEach((keyData, index) => {
            keyData.audio = this.createPianoSound(261.63 * Math.pow(2, index / 12)); // C4 to B4
        });
    }

    createPianoSound(frequency) {
        return () => {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = 'triangle';
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 1);
        };
    }

    setupEventListeners() {
        document.addEventListener('click', (e) => {
            if (this.isPlayingSequence) return;
            
            const keyElement = e.target.closest('.key');
            const editBtn = e.target.closest('.edit-btn');
            
            if (editBtn && keyElement) {
                this.openEditModal(parseInt(keyElement.dataset.index));
                return;
            }
            
            if (keyElement) {
                this.playKey(parseInt(keyElement.dataset.index));
            }
        });
        
        
        document.addEventListener('keydown', (e) => {
            if (this.isPlayingSequence) return;
            
            const key = e.key.toUpperCase();
            const keyIndex = this.keys.findIndex(k => k.key === key);
            
            if (keyIndex !== -1 && !e.repeat) {
                this.playKey(keyIndex);
                e.preventDefault();
            }
            
            
            if (this.editModal.style.display === 'flex') {
                if (e.key === 'Enter') {
                    this.confirmEdit();
                } else if (e.key === 'Escape') {
                    this.closeEditModal();
                }
            }
        });
        
        
        document.addEventListener('keyup', (e) => {
            const key = e.key.toUpperCase();
            const keyIndex = this.keys.findIndex(k => k.key === key);
            
            if (keyIndex !== -1) {
                this.setKeyActive(keyIndex, false);
            }
        });
        
        
        const sequenceInput = document.querySelector('.sequence-input');
        sequenceInput.addEventListener('input', (e) => {
            let value = e.target.value.toUpperCase();
            value = value.replace(/[^ASDFGHJ]/g, '');
            
            if (value.length > this.keys.length * 2) {
                value = value.slice(0, this.keys.length * 2);
            }
            
            e.target.value = value;
        });
        
        
        const playButton = document.querySelector('.play-btn');
        playButton.addEventListener('click', () => {
            this.playSequence();
        });
        
        
        this.editInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.confirmEdit();
            } else if (e.key === 'Escape') {
                this.closeEditModal();
            } else {
                if (!/^[a-zA-Z]$/.test(e.key)) {
                    e.preventDefault();
                }
            }
        });
        
        this.confirmBtn.addEventListener('click', () => this.confirmEdit());
        this.cancelBtn.addEventListener('click', () => this.closeEditModal());
        this.editOverlay.addEventListener('click', () => this.closeEditModal());
    }

    playKey(keyIndex) {
        if (this.isPlayingSequence) return;
        
        const keyData = this.keys[keyIndex];
        const keyElement = document.querySelector(`.key[data-index="${keyIndex}"]`);
        
        
        if (keyData.audio) {
            keyData.audio();
        }
        
        
        this.setKeyActive(keyIndex, true);
        
        
        setTimeout(() => {
            this.setKeyActive(keyIndex, false);
        }, 300);
    }

    setKeyActive(keyIndex, isActive) {
        const keyElement = document.querySelector(`.key[data-index="${keyIndex}"]`);
        if (keyElement) {
            if (isActive) {
                keyElement.classList.add('active');
            } else {
                keyElement.classList.remove('active');
            }
        }
    }

    openEditModal(keyIndex) {
        this.currentEditIndex = keyIndex;
        const currentKey = this.keys[keyIndex].key;
        
        this.editInput.value = currentKey;
        this.editModal.classList.add('active');
        this.editOverlay.classList.add('active');
        
        setTimeout(() => {
            this.editInput.focus();
            this.editInput.select();
        }, 100);
    }

    closeEditModal() {
        this.editModal.classList.remove('active');
        this.editOverlay.classList.remove('active');
        this.currentEditIndex = null;
    }

    confirmEdit() {
        if (this.currentEditIndex === null) return;
        
        const newKey = this.editInput.value.toUpperCase();
        
        
        if (!newKey || !/^[A-Z]$/.test(newKey)) {
            alert('Please enter a single English letter (A-Z)');
            return;
        }
        
        
        const isKeyTaken = this.keys.some((key, index) => 
            index !== this.currentEditIndex && key.key === newKey
        );
        
        if (isKeyTaken) {
            alert('This key is already assigned to another note!');
            return;
        }
        
        
        this.keys[this.currentEditIndex].key = newKey;
        
        
        const keyElement = document.querySelector(`.key[data-index="${this.currentEditIndex}"]`);
        const keyLabel = keyElement.querySelector('.key-label');
        keyLabel.textContent = newKey;
        
        this.closeEditModal();
    }

    async playSequence() {
        if (this.isPlayingSequence) return;
        
        const sequenceInput = document.querySelector('.sequence-input');
        const playButton = document.querySelector('.play-btn');
        const sequence = sequenceInput.value.toUpperCase();
        
        if (!sequence) {
            alert('Please enter a sequence to play');
            return;
        }
        
        this.isPlayingSequence = true;
        sequenceInput.disabled = true;
        playButton.disabled = true;
        
        const sequenceArray = sequence.split('');
        
        for (let i = 0; i < sequenceArray.length; i++) {
            const keyChar = sequenceArray[i];
            const keyIndex = this.keys.findIndex(k => k.key === keyChar);
            
            if (keyIndex !== -1) {
                this.setKeyActive(keyIndex, true);
                if (this.keys[keyIndex].audio) {
                    this.keys[keyIndex].audio();
                }
                
                
                await this.delay(500);
                
                this.setKeyActive(keyIndex, false);
                if (i < sequenceArray.length - 1) {
                    await this.delay(100);
                }
            }
        }
        
        
        this.isPlayingSequence = false;
        sequenceInput.disabled = false;
        playButton.disabled = false;
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}


document.addEventListener('DOMContentLoaded', () => {
    new VirtualPiano();
});