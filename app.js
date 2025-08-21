class NQueensVisualizer {
    constructor() {
        this.solutions = [];
        this.currentSolutionIndex = 0;
        this.isPlaying = false;
        this.playInterval = null;
        this.animationSpeed = 1;
        this.boardSize = 8;
        this.isAnimating = false;
        
        // Solution counts for different board sizes
        this.solutionCounts = {
            4: 2, 5: 10, 6: 4, 7: 40, 8: 92, 
            9: 352, 10: 724, 11: 2680, 12: 14200
        };
        
        this.initializeElements();
        this.bindEvents();
        this.initializeBoard();
    }

    initializeElements() {
        this.boardSizeInput = document.getElementById('board-size');
        this.solveBtn = document.getElementById('solve-btn');
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.playPauseBtn = document.getElementById('play-pause-btn');
        this.playPauseIcon = document.getElementById('play-pause-icon');
        this.speedSlider = document.getElementById('speed-slider');
        this.speedValue = document.getElementById('speed-value');
        this.solutionDisplay = document.getElementById('solution-display');
        this.chessboard = document.getElementById('chessboard');
        this.loadingOverlay = document.getElementById('loading-overlay');
        this.currentSizeDisplay = document.getElementById('current-size');
        this.totalSolutionsDisplay = document.getElementById('total-solutions');
        this.btnText = document.querySelector('.btn-text');
        this.loadingSpinner = document.querySelector('.loading-spinner');
    }

    bindEvents() {
        this.solveBtn.addEventListener('click', () => this.handleSolve());
        this.prevBtn.addEventListener('click', () => this.previousSolution());
        this.nextBtn.addEventListener('click', () => this.nextSolution());
        this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        this.speedSlider.addEventListener('input', () => this.updateSpeed());
        this.boardSizeInput.addEventListener('change', () => this.updateBoardSize());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.togglePlayPause();
            } else if (e.code === 'ArrowLeft') {
                this.previousSolution();
            } else if (e.code === 'ArrowRight') {
                this.nextSolution();
            }
        });
    }

    initializeBoard() {
        this.createBoard();
        this.updateStats();
    }

    createBoard() {
        this.chessboard.innerHTML = '';
        this.chessboard.setAttribute('data-size', this.boardSize);
        
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const square = document.createElement('div');
                square.className = `chess-square chess-square--${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.row = row;
                square.dataset.col = col;
                this.chessboard.appendChild(square);
            }
        }
    }

    updateBoardSize() {
        const newSize = parseInt(this.boardSizeInput.value);
        if (newSize >= 4 && newSize <= 12) {
            this.boardSize = newSize;
            this.solutions = [];
            this.currentSolutionIndex = 0;
            this.stopAnimation();
            this.createBoard();
            this.updateStats();
            this.updateNavigationButtons();
            this.updateSolutionDisplay();
        }
    }

    updateSpeed() {
        this.animationSpeed = parseFloat(this.speedSlider.value);
        this.speedValue.textContent = `${this.animationSpeed}x`;
        
        if (this.isPlaying) {
            this.stopAnimation();
            this.startAnimation();
        }
    }

    async handleSolve() {
        if (this.isAnimating) return;
        
        this.showLoading();
        this.solutions = [];
        this.currentSolutionIndex = 0;
        this.stopAnimation();
        
        // Use setTimeout to allow UI to update
        setTimeout(() => {
            this.solveNQueens();
            this.hideLoading();
            
            if (this.solutions.length > 0) {
                this.displaySolution(0);
                this.updateNavigationButtons();
            }
        }, 100);
    }

    showLoading() {
        this.solveBtn.classList.add('loading');
        this.loadingOverlay.classList.remove('hidden');
        this.btnText.style.opacity = '0';
        this.loadingSpinner.classList.remove('hidden');
    }

    hideLoading() {
        this.solveBtn.classList.remove('loading');
        this.loadingOverlay.classList.add('hidden');
        this.btnText.style.opacity = '1';
        this.loadingSpinner.classList.add('hidden');
    }

    solveNQueens() {
        const board = Array(this.boardSize).fill().map(() => Array(this.boardSize).fill(false));
        this.solutions = [];
        this.backtrack(board, 0);
        this.updateStats();
    }

    backtrack(board, row) {
        if (row === this.boardSize) {
            // Found a solution
            const solution = [];
            for (let i = 0; i < this.boardSize; i++) {
                for (let j = 0; j < this.boardSize; j++) {
                    if (board[i][j]) {
                        solution.push({ row: i, col: j });
                    }
                }
            }
            this.solutions.push(solution);
            return;
        }

        for (let col = 0; col < this.boardSize; col++) {
            if (this.isSafe(board, row, col)) {
                board[row][col] = true;
                this.backtrack(board, row + 1);
                board[row][col] = false;
            }
        }
    }

    isSafe(board, row, col) {
        // Check column
        for (let i = 0; i < row; i++) {
            if (board[i][col]) return false;
        }

        // Check diagonal (top-left to bottom-right)
        for (let i = row - 1, j = col - 1; i >= 0 && j >= 0; i--, j--) {
            if (board[i][j]) return false;
        }

        // Check diagonal (top-right to bottom-left)
        for (let i = row - 1, j = col + 1; i >= 0 && j < this.boardSize; i--, j++) {
            if (board[i][j]) return false;
        }

        return true;
    }

    async displaySolution(index) {
        if (index < 0 || index >= this.solutions.length) {
            return;
        }

        // Prevent multiple animations from running
        if (this.isAnimating) {
            return;
        }

        this.isAnimating = true;
        this.currentSolutionIndex = index;
        
        // Clear all queens first
        const allQueens = this.chessboard.querySelectorAll('.queen');
        
        // Remove visible class first
        allQueens.forEach(queen => {
            queen.classList.remove('visible');
        });

        // Wait for queens to fade out, then remove them
        if (allQueens.length > 0) {
            await this.delay(300);
            allQueens.forEach(queen => queen.remove());
        }

        // Add new queens with staggered animation
        const solution = this.solutions[index];
        const baseDelay = Math.max(100, 800 / this.animationSpeed);
        
        for (let i = 0; i < solution.length; i++) {
            setTimeout(() => {
                const { row, col } = solution[i];
                const square = this.chessboard.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                if (square) {
                    const queen = document.createElement('div');
                    queen.className = 'queen';
                    queen.textContent = '👑';
                    square.appendChild(queen);
                    
                    // Trigger animation after a small delay
                    requestAnimationFrame(() => {
                        setTimeout(() => {
                            queen.classList.add('visible');
                        }, 50);
                    });
                }
            }, i * baseDelay);
        }

        // Mark animation as complete after all queens are placed
        const totalAnimationTime = solution.length * baseDelay + 600;
        setTimeout(() => {
            this.isAnimating = false;
            this.chessboard.classList.add('solution-complete');
            setTimeout(() => {
                this.chessboard.classList.remove('solution-complete');
            }, 2000);
        }, totalAnimationTime);

        this.updateSolutionDisplay();
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    previousSolution() {
        if (this.solutions.length === 0 || this.isAnimating) return;
        
        const newIndex = this.currentSolutionIndex > 0 
            ? this.currentSolutionIndex - 1 
            : this.solutions.length - 1;
        
        this.displaySolution(newIndex);
    }

    nextSolution() {
        if (this.solutions.length === 0 || this.isAnimating) return;
        
        const newIndex = this.currentSolutionIndex < this.solutions.length - 1 
            ? this.currentSolutionIndex + 1 
            : 0;
        
        this.displaySolution(newIndex);
    }

    togglePlayPause() {
        if (this.solutions.length === 0) return;
        
        if (this.isPlaying) {
            this.stopAnimation();
        } else {
            this.startAnimation();
        }
    }

    startAnimation() {
        if (this.solutions.length === 0) return;
        
        this.isPlaying = true;
        this.playPauseIcon.textContent = '⏸️';
        this.playPauseBtn.classList.add('glow-btn');
        
        const interval = Math.max(2000, 4000 / this.animationSpeed);
        this.playInterval = setInterval(() => {
            if (!this.isAnimating) {
                this.nextSolution();
            }
        }, interval);
    }

    stopAnimation() {
        this.isPlaying = false;
        this.playPauseIcon.textContent = '▶️';
        this.playPauseBtn.classList.remove('glow-btn');
        
        if (this.playInterval) {
            clearInterval(this.playInterval);
            this.playInterval = null;
        }
    }

    updateNavigationButtons() {
        const hasSolutions = this.solutions.length > 0;
        
        this.prevBtn.disabled = !hasSolutions;
        this.nextBtn.disabled = !hasSolutions;
        this.playPauseBtn.disabled = !hasSolutions;
        
        // Update visual states
        if (hasSolutions) {
            this.prevBtn.classList.remove('disabled');
            this.nextBtn.classList.remove('disabled');
            this.playPauseBtn.classList.remove('disabled');
        } else {
            this.prevBtn.classList.add('disabled');
            this.nextBtn.classList.add('disabled');
            this.playPauseBtn.classList.add('disabled');
        }
    }

    updateSolutionDisplay() {
        const current = this.solutions.length > 0 ? this.currentSolutionIndex + 1 : 0;
        const total = this.solutions.length;
        this.solutionDisplay.textContent = `Solution ${current} of ${total}`;
    }

    updateStats() {
        this.currentSizeDisplay.textContent = this.boardSize;
        const expectedSolutions = this.solutionCounts[this.boardSize] || 0;
        this.totalSolutionsDisplay.textContent = this.solutions.length || expectedSolutions;
    }

    // Touch support for mobile
    addTouchSupport() {
        let startX = 0;
        let startY = 0;
        
        this.chessboard.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });
        
        this.chessboard.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;
            
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            
            const diffX = startX - endX;
            const diffY = startY - endY;
            
            // Minimum swipe distance
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
                if (diffX > 0) {
                    // Swiped left - next solution
                    this.nextSolution();
                } else {
                    // Swiped right - previous solution
                    this.previousSolution();
                }
            }
            
            startX = 0;
            startY = 0;
        });
    }
}

// Initialize the application
let nQueensVisualizer;

document.addEventListener('DOMContentLoaded', () => {
    nQueensVisualizer = new NQueensVisualizer();
    
    // Store reference globally for debugging
    window.nQueensVisualizer = nQueensVisualizer;
    
    // Add touch support
    nQueensVisualizer.addTouchSupport();
    
    // Add some visual flair to the initial load
    setTimeout(() => {
        document.body.classList.add('fade-in');
    }, 100);
    
    // Initial solve for demonstration
    setTimeout(() => {
        nQueensVisualizer.handleSolve();
    }, 500);
});

// Add some interactive hover effects
document.addEventListener('DOMContentLoaded', () => {
    // Add sparkle effect on button hover
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            if (!btn.disabled) {
                btn.style.transform = 'scale(1.05)';
            }
        });
        
        btn.addEventListener('mouseleave', () => {
            if (!btn.disabled) {
                btn.style.transform = 'scale(1)';
            }
        });
    });

    // Add glow effect on input focus
    const inputs = document.querySelectorAll('.glass-input, .glass-slider');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.style.boxShadow = '0 0 20px rgba(0, 243, 255, 0.4)';
        });
        
        input.addEventListener('blur', () => {
            input.style.boxShadow = 'none';
        });
    });

    // Add click feedback
    document.addEventListener('click', (e) => {
        if (e.target.matches('.btn') && !e.target.disabled) {
            e.target.style.transform = 'scale(0.95)';
            setTimeout(() => {
                e.target.style.transform = 'scale(1.05)';
                setTimeout(() => {
                    e.target.style.transform = 'scale(1)';
                }, 100);
            }, 100);
        }
    });
});

// Performance optimization for animations
const optimizeAnimations = () => {
    // Reduce animations on slower devices
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) {
        document.documentElement.style.setProperty('--queen-animation-duration', '0.3s');
    }
    
    // Reduce motion for users who prefer it
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.documentElement.style.setProperty('--queen-animation-duration', '0.1s');
        document.documentElement.style.setProperty('--duration-normal', '0.1s');
    }
};

// Call optimization
optimizeAnimations();

// Add error handling for the application
window.addEventListener('error', (e) => {
    console.error('Application error:', e.error);
    // You could add user-friendly error display here
});

// Add resize handler for responsive updates
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        // Trigger any resize-dependent updates
        if (window.nQueensVisualizer && window.nQueensVisualizer.solutions.length > 0) {
            // Refresh current solution display
            window.nQueensVisualizer.displaySolution(window.nQueensVisualizer.currentSolutionIndex);
        }
    }, 250);
});

// Add visual feedback for successful operations
const showSuccessMessage = (message) => {
    const toast = document.createElement('div');
    toast.className = 'success-toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(57, 255, 20, 0.2);
        color: #39ff14;
        padding: 12px 20px;
        border-radius: 8px;
        border: 1px solid rgba(57, 255, 20, 0.3);
        backdrop-filter: blur(12px);
        z-index: 1000;
        animation: slideIn 0.3s ease-out, fadeOut 0.3s ease-in 2.7s forwards;
    `;
    
    document.body.appendChild(toast);
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 3000);
};

// Add the animations for success toast
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
`;
document.head.appendChild(style);