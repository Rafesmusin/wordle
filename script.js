class WordleGame {
    constructor() {
        this.words = [];
        this.targetWord = '';
        this.currentRow = 0;
        this.currentTile = 0;
        this.gameOver = false;
        this.maxAttempts = 6;
        this.wordLength = 5;
        
        this.gameBoard = document.getElementById('game-board');
        this.keyboard = document.getElementById('keyboard');
        this.message = document.getElementById('message');
        this.modal = document.getElementById('modal');
        this.modalTitle = document.getElementById('modal-title');
        this.modalText = document.getElementById('modal-text');
        this.newGameBtn = document.getElementById('new-game-btn');
        
        this.init();
    }
    
    async init() {
        await this.loadWords();
        this.createBoard();
        this.addEventListeners();
        this.startNewGame();
        this.hideModal();
    }
    
    async loadWords() {
        try {
            const response = await fetch('clean_five_letter_words.txt');
            const text = await response.text();
            this.words = text.split('\n')
                .map(word => word.trim().toLowerCase())
                .filter(word => word.length === this.wordLength && word.match(/^[a-z]+$/));
            
            if (this.words.length === 0) {
                throw new Error('Nenhuma palavra válida encontrada');
            }
            
            console.log(`Carregadas ${this.words.length} palavras`);
        } catch (error) {
            console.error('Erro ao carregar palavras:', error);
            // Fallback com palavras sem acentos
            this.words = [
                'casa', 'gato', 'livro', 'mesa', 'porta', 'carro', 'praia',
                'flor', 'pedra', 'agua', 'fogo', 'terra', 'vento', 'chuva',
                'sol', 'lua', 'nuvem', 'mar', 'rio', 'lago', 'monte',
                'vale', 'campo', 'cidade', 'rua', 'ponte', 'escola', 'banco',
                'loja', 'parque', 'jardim', 'bosque', 'animal', 'peixe', 'cavalo',
                'gato', 'rato', 'leao', 'tigre', 'urso', 'lobo', 'raposa',
                'coelho', 'veado', 'zebra', 'macaco', 'cobra', 'sapo', 'pato',
                'porco', 'vaca', 'ovelha', 'cabra', 'burro', 'mula', 'boi',
                'touro', 'potro', 'egua', 'camelo', 'bisao', 'bufalo', 'teste',
                'mundo', 'tempo', 'lugar', 'forma', 'parte', 'grupo', 'problema'
            ].filter(word => word.length === this.wordLength);
            
            this.showMessage('Usando lista de palavras padrão', 'info');
        }
    }
    
    createBoard() {
        this.gameBoard.innerHTML = '';
        for (let i = 0; i < this.maxAttempts; i++) {
            const row = document.createElement('div');
            row.className = 'row';
            row.id = `row-${i}`;
            
            for (let j = 0; j < this.wordLength; j++) {
                const tile = document.createElement('div');
                tile.className = 'tile';
                tile.id = `tile-${i}-${j}`;
                row.appendChild(tile);
            }
            
            this.gameBoard.appendChild(row);
        }
    }
    
    addEventListeners() {
        // Eventos do teclado virtual
        this.keyboard.addEventListener('click', (e) => {
            if (e.target.classList.contains('key')) {
                const key = e.target.dataset.key;
                this.handleKeyPress(key);
            }
        });
        
        // Eventos do teclado físico
        document.addEventListener('keydown', (e) => {
            if (this.gameOver) return;
            
            const key = e.key.toLowerCase();
            
            if (key === 'enter') {
                this.handleKeyPress('Enter');
            } else if (key === 'backspace') {
                this.handleKeyPress('Backspace');
            } else if (key.match(/^[a-z]$/)) {
                this.handleKeyPress(key);
            }
        });
        
        // Evento do botão novo jogo
        this.newGameBtn.addEventListener('click', () => {
            this.hideModal();
            this.startNewGame();
        });
        
        // Fechar modal clicando fora
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.hideModal();
                this.startNewGame();
            }
        });
    }
    
    handleKeyPress(key) {
        if (this.gameOver) return;
        
        if (key === 'Enter') {
            this.submitGuess();
        } else if (key === 'Backspace') {
            this.deleteLetter();
        } else if (key.match(/^[a-z]$/)) {
            this.addLetter(key);
        }
    }
    
    addLetter(letter) {
        if (this.currentTile < this.wordLength) {
            const tile = document.getElementById(`tile-${this.currentRow}-${this.currentTile}`);
            tile.textContent = letter.toUpperCase();
            tile.classList.add('filled');
            this.currentTile++;
        }
    }
    
    deleteLetter() {
        if (this.currentTile > 0) {
            this.currentTile--;
            const tile = document.getElementById(`tile-${this.currentRow}-${this.currentTile}`);
            tile.textContent = '';
            tile.classList.remove('filled');
        }
    }
    
    submitGuess() {
        if (this.currentTile !== this.wordLength) {
            this.showMessage('Palavra incompleta!', 'error');
            this.shakeRow();
            return;
        }
        
        const guess = this.getCurrentGuess();
        
        if (!this.isValidWord(guess)) {
            this.showMessage('Palavra não encontrada no dicionário!', 'error');
            this.shakeRow();
            return;
        }
        
        this.checkGuess(guess);
        this.updateKeyboard(guess);
        
        if (guess === this.targetWord) {
            this.gameOver = true;
            setTimeout(() => {
                this.showModal('Parabéns!', `Você descobriu a palavra "${this.targetWord.toUpperCase()}" em ${this.currentRow + 1} tentativa(s)!`);
            }, 1500);
        } else if (this.currentRow === this.maxAttempts - 1) {
            this.gameOver = true;
            setTimeout(() => {
                this.showModal('Fim de jogo!', `A palavra era "${this.targetWord.toUpperCase()}". Tente novamente!`);
            }, 1500);
        } else {
            this.currentRow++;
            this.currentTile = 0;
        }
    }
    
    getCurrentGuess() {
        let guess = '';
        for (let i = 0; i < this.wordLength; i++) {
            const tile = document.getElementById(`tile-${this.currentRow}-${i}`);
            guess += tile.textContent.toLowerCase();
        }
        return guess;
    }
    
    isValidWord(word) {
        // Verificar se a palavra contém apenas letras a-z
        if (!word.match(/^[a-z]+$/)) {
            return false;
        }
        return this.words.includes(word.toLowerCase());
    }
    
    checkGuess(guess) {
        const targetArray = this.targetWord.split('');
        const guessArray = guess.split('');
        const result = new Array(this.wordLength).fill('absent');
        
        // Primeiro passo: marcar letras corretas (posição exata)
        for (let i = 0; i < this.wordLength; i++) {
            if (guessArray[i] === targetArray[i]) {
                result[i] = 'correct';
                targetArray[i] = null; // Marcar como usado
                guessArray[i] = null; // Marcar como processado
            }
        }
        
        // Segundo passo: marcar letras presentes (posição incorreta)
        for (let i = 0; i < this.wordLength; i++) {
            if (guessArray[i] !== null) {
                const targetIndex = targetArray.indexOf(guessArray[i]);
                if (targetIndex !== -1) {
                    result[i] = 'present';
                    targetArray[targetIndex] = null; // Marcar como usado
                }
            }
        }
        
        // Aplicar resultado visual
        for (let i = 0; i < this.wordLength; i++) {
            const tile = document.getElementById(`tile-${this.currentRow}-${i}`);
            setTimeout(() => {
                tile.classList.add(result[i]);
            }, i * 100);
        }
    }
    
    updateKeyboard(guess) {
        const targetArray = this.targetWord.split('');
        const guessArray = guess.split('');
        
        for (let i = 0; i < this.wordLength; i++) {
            const letter = guessArray[i];
            const key = document.querySelector(`[data-key="${letter}"]`);
            
            if (!key) continue;
            
            let status = 'absent';
            if (letter === targetArray[i]) {
                status = 'correct';
            } else if (targetArray.includes(letter)) {
                status = 'present';
            }
            
            // Só atualiza se não for uma classificação pior
            if (!key.classList.contains('correct')) {
                if (status === 'correct' || (status === 'present' && !key.classList.contains('present'))) {
                    key.classList.remove('absent', 'present', 'correct');
                    key.classList.add(status);
                } else if (status === 'absent' && !key.classList.contains('present')) {
                    key.classList.add('absent');
                }
            }
        }
    }
    
    shakeRow() {
        const row = document.getElementById(`row-${this.currentRow}`);
        row.classList.add('shake');
        setTimeout(() => {
            row.classList.remove('shake');
        }, 500);
    }
    
    showMessage(text, type) {
        this.message.textContent = text;
        this.message.className = `message ${type}`;
        this.message.classList.remove('hidden');
        
        setTimeout(() => {
            this.message.classList.add('hidden');
        }, 3000);
    }
    
    showModal(title, text) {
        this.modalTitle.textContent = title;
        this.modalText.textContent = text;
        this.modal.classList.remove('hidden');
    }
    
    hideModal() {
        this.modal.classList.add('hidden');
    }
    
    startNewGame() {
        // Resetar estado do jogo
        this.currentRow = 0;
        this.currentTile = 0;
        this.gameOver = false;
        
        // Escolher nova palavra aleatória
        this.targetWord = this.words[Math.floor(Math.random() * this.words.length)];
        console.log('Palavra alvo:', this.targetWord); // Para debug - remover em produção
        
        // Limpar tabuleiro
        this.createBoard();
        
        // Resetar teclado
        const keys = document.querySelectorAll('.key');
        keys.forEach(key => {
            key.classList.remove('correct', 'present', 'absent');
        });
        
        // Esconder mensagens
        this.message.classList.add('hidden');
        this.hideModal();
        
        this.showMessage('Novo jogo iniciado! Boa sorte!', 'info');
    }
}

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new WordleGame();
});
