// Block Builder - Visual Programming Game
class BlockBuilder {
    constructor() {
        this.canvas = document.getElementById('worldCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameState = 'ready'; // ready, running, paused, completed, failed
        this.currentLevel = 1;
        this.maxLevel = 30;
        this.executionSpeed = 1000; // milliseconds between steps
        this.stepCount = 0;
        this.itemsCollected = 0;
        this.programBlocks = [];
        this.executionIndex = 0;
        this.isExecuting = false;
        this.achievements = {
            'first-steps': false,
            'loop-master': false,
            'logic-genius': false
        };
        
        this.initializeGame();
        this.setupEventListeners();
        this.loadLevel(1);
        this.gameLoop();
    }

    initializeGame() {
        // Game world setup
        this.gridSize = 40;
        this.worldWidth = 10;
        this.worldHeight = 10;
        
        // Character setup
        this.character = {
            x: 1,
            y: 1,
            direction: 0, // 0=right, 1=down, 2=left, 3=up
            inventory: []
        };
        
        // Level definitions
        this.levels = {
            1: {
                name: "First Steps",
                goal: "Move to the star!",
                world: this.createSimpleWorld(),
                availableBlocks: ['movement'],
                hint: "Try using the 'Move Forward' block to reach the star!",
                maxSteps: 10
            },
            2: {
                name: "Turn Around",
                goal: "Navigate around the wall!",
                world: this.createTurnWorld(),
                availableBlocks: ['movement'],
                hint: "Use 'Turn Right' or 'Turn Left' to change direction!",
                maxSteps: 15
            },
            3: {
                name: "Collect and Go",
                goal: "Collect the key and reach the star!",
                world: this.createCollectWorld(),
                availableBlocks: ['movement', 'actions'],
                hint: "Use 'Collect Item' when you're next to the key!",
                maxSteps: 20
            },
            4: {
                name: "Loop the Loop",
                goal: "Use a loop to move efficiently!",
                world: this.createLoopWorld(),
                availableBlocks: ['movement', 'loops'],
                hint: "Try using a 'Repeat' block instead of many 'Move Forward' blocks!",
                maxSteps: 8
            },
            5: {
                name: "Smart Decisions",
                goal: "Use conditions to navigate!",
                world: this.createConditionWorld(),
                availableBlocks: ['movement', 'conditions', 'sensors'],
                hint: "Use 'If Wall Ahead' to check before moving!",
                maxSteps: 25
            }
        };
        
        this.updateUI();
    }

    createSimpleWorld() {
        const world = Array(this.worldHeight).fill().map(() => Array(this.worldWidth).fill(0));
        
        // Add walls around the border
        for (let y = 0; y < this.worldHeight; y++) {
            for (let x = 0; x < this.worldWidth; x++) {
                if (x === 0 || x === this.worldWidth - 1 || y === 0 || y === this.worldHeight - 1) {
                    world[y][x] = 1; // wall
                }
            }
        }
        
        // Add goal
        world[1][8] = 3; // star
        
        return world;
    }

    createTurnWorld() {
        const world = Array(this.worldHeight).fill().map(() => Array(this.worldWidth).fill(0));
        
        // Border walls
        for (let y = 0; y < this.worldHeight; y++) {
            for (let x = 0; x < this.worldWidth; x++) {
                if (x === 0 || x === this.worldWidth - 1 || y === 0 || y === this.worldHeight - 1) {
                    world[y][x] = 1;
                }
            }
        }
        
        // Internal wall
        for (let y = 1; y < 6; y++) {
            world[y][4] = 1;
        }
        
        // Goal
        world[7][8] = 3;
        
        return world;
    }

    createCollectWorld() {
        const world = Array(this.worldHeight).fill().map(() => Array(this.worldWidth).fill(0));
        
        // Border walls
        for (let y = 0; y < this.worldHeight; y++) {
            for (let x = 0; x < this.worldWidth; x++) {
                if (x === 0 || x === this.worldWidth - 1 || y === 0 || y === this.worldHeight - 1) {
                    world[y][x] = 1;
                }
            }
        }
        
        // Key and goal
        world[1][5] = 2; // key
        world[7][8] = 3; // star
        
        return world;
    }

    createLoopWorld() {
        const world = Array(this.worldHeight).fill().map(() => Array(this.worldWidth).fill(0));
        
        // Border walls
        for (let y = 0; y < this.worldHeight; y++) {
            for (let x = 0; x < this.worldWidth; x++) {
                if (x === 0 || x === this.worldWidth - 1 || y === 0 || y === this.worldHeight - 1) {
                    world[y][x] = 1;
                }
            }
        }
        
        // Goal at the end of a long path
        world[1][8] = 3;
        
        return world;
    }

    createConditionWorld() {
        const world = Array(this.worldHeight).fill().map(() => Array(this.worldWidth).fill(0));
        
        // Border walls
        for (let y = 0; y < this.worldHeight; y++) {
            for (let x = 0; x < this.worldWidth; x++) {
                if (x === 0 || x === this.worldWidth - 1 || y === 0 || y === this.worldHeight - 1) {
                    world[y][x] = 1;
                }
            }
        }
        
        // Maze-like structure
        world[3][2] = 1;
        world[3][3] = 1;
        world[3][4] = 1;
        world[5][5] = 1;
        world[5][6] = 1;
        world[5][7] = 1;
        
        // Goal
        world[8][8] = 3;
        
        return world;
    }

    setupEventListeners() {
        // Control buttons
        document.getElementById('runBtn').addEventListener('click', () => this.runProgram());
        document.getElementById('stepBtn').addEventListener('click', () => this.stepProgram());
        document.getElementById('stopBtn').addEventListener('click', () => this.stopProgram());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetLevel());
        
        // Workspace buttons
        document.getElementById('clearBtn').addEventListener('click', () => this.clearProgram());
        document.getElementById('undoBtn').addEventListener('click', () => this.undoLastBlock());
        document.getElementById('hintBtn').addEventListener('click', () => this.showHint());
        
        // Level navigation
        document.getElementById('prevLevelBtn').addEventListener('click', () => this.previousLevel());
        document.getElementById('nextLevelBtn').addEventListener('click', () => this.nextLevel());
        
        // Modal buttons
        document.getElementById('nextLevelModalBtn').addEventListener('click', () => {
            this.hideModal('successModal');
            this.nextLevel();
        });
        document.getElementById('replayLevelBtn').addEventListener('click', () => {
            this.hideModal('successModal');
            this.resetLevel();
        });
        document.getElementById('closeHintBtn').addEventListener('click', () => this.hideModal('hintModal'));
        document.getElementById('closeErrorBtn').addEventListener('click', () => this.hideModal('errorModal'));
        
        // Drag and drop setup
        this.setupDragAndDrop();
    }

    setupDragAndDrop() {
        const blockPalette = document.getElementById('blockPalette');
        const dropZone = document.getElementById('dropZone');
        
        // Make blocks draggable
        blockPalette.addEventListener('dragstart', (e) => {
            if (e.target.classList.contains('code-block')) {
                e.dataTransfer.setData('text/plain', JSON.stringify({
                    type: e.target.dataset.type,
                    html: e.target.outerHTML
                }));
                e.target.classList.add('dragging');
            }
        });
        
        blockPalette.addEventListener('dragend', (e) => {
            if (e.target.classList.contains('code-block')) {
                e.target.classList.remove('dragging');
            }
        });
        
        // Drop zone events
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('drag-over');
        });
        
        dropZone.addEventListener('dragleave', (e) => {
            if (!dropZone.contains(e.relatedTarget)) {
                dropZone.classList.remove('drag-over');
            }
        });
        
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('drag-over');
            
            try {
                const data = JSON.parse(e.dataTransfer.getData('text/plain'));
                this.addBlockToProgram(data);
            } catch (error) {
                console.error('Error parsing dropped data:', error);
            }
        });
        
        // Allow dropping on existing blocks for nesting
        document.addEventListener('dragover', (e) => {
            const dropTarget = e.target.closest('.drop-zone');
            if (dropTarget) {
                e.preventDefault();
                dropTarget.classList.add('drag-over');
            }
        });
        
        document.addEventListener('drop', (e) => {
            const dropTarget = e.target.closest('.drop-zone');
            if (dropTarget && dropTarget !== dropZone) {
                e.preventDefault();
                dropTarget.classList.remove('drag-over');
                
                try {
                    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
                    this.addBlockToContainer(data, dropTarget);
                } catch (error) {
                    console.error('Error parsing dropped data:', error);
                }
            }
        });
    }

    addBlockToProgram(blockData) {
        const blockElement = document.createElement('div');
        blockElement.innerHTML = blockData.html;
        const newBlock = blockElement.firstChild;
        newBlock.classList.add('program-block');
        
        // Add remove functionality
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-block-btn';
        removeBtn.innerHTML = '❌';
        removeBtn.style.cssText = 'position:absolute;top:-5px;right:-5px;background:#f56565;color:white;border:none;border-radius:50%;width:20px;height:20px;font-size:10px;cursor:pointer;';
        removeBtn.addEventListener('click', () => {
            newBlock.remove();
            this.updateProgramBlocks();
        });
        
        newBlock.style.position = 'relative';
        newBlock.appendChild(removeBtn);
        
        // Insert before the drop hint
        const dropHint = document.querySelector('.drop-hint');
        if (dropHint) {
            dropZone.insertBefore(newBlock, dropHint);
        } else {
            dropZone.appendChild(newBlock);
        }
        
        this.updateProgramBlocks();
    }

    addBlockToContainer(blockData, container) {
        const blockElement = document.createElement('div');
        blockElement.innerHTML = blockData.html;
        const newBlock = blockElement.firstChild;
        newBlock.classList.add('program-block');
        
        // Add remove functionality
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-block-btn';
        removeBtn.innerHTML = '❌';
        removeBtn.style.cssText = 'position:absolute;top:-5px;right:-5px;background:#f56565;color:white;border:none;border-radius:50%;width:20px;height:20px;font-size:10px;cursor:pointer;';
        removeBtn.addEventListener('click', () => {
            newBlock.remove();
            this.updateProgramBlocks();
        });
        
        newBlock.style.position = 'relative';
        newBlock.appendChild(removeBtn);
        
        container.appendChild(newBlock);
        this.updateProgramBlocks();
    }

    updateProgramBlocks() {
        this.programBlocks = [];
        const programElements = document.querySelectorAll('#dropZone .program-block, .drop-zone .program-block');
        
        programElements.forEach(element => {
            const blockType = element.dataset.type;
            const block = { type: blockType, element: element };
            
            // Handle blocks with parameters
            if (blockType === 'repeat') {
                const input = element.querySelector('.block-input');
                block.count = input ? parseInt(input.value) || 1 : 3;
                block.children = this.getChildBlocks(element);
            } else if (blockType === 'if' || blockType === 'while') {
                const select = element.querySelector('.block-select');
                block.condition = select ? select.value : 'wall-ahead';
                block.children = this.getChildBlocks(element);
            }
            
            this.programBlocks.push(block);
        });
    }

    getChildBlocks(containerElement) {
        const children = [];
        const dropZone = containerElement.querySelector('.drop-zone');
        if (dropZone) {
            const childElements = dropZone.querySelectorAll(':scope > .program-block');
            childElements.forEach(child => {
                const blockType = child.dataset.type;
                const block = { type: blockType, element: child };
                
                if (blockType === 'repeat') {
                    const input = child.querySelector('.block-input');
                    block.count = input ? parseInt(input.value) || 1 : 3;
                    block.children = this.getChildBlocks(child);
                } else if (blockType === 'if' || blockType === 'while') {
                    const select = child.querySelector('.block-select');
                    block.condition = select ? select.value : 'wall-ahead';
                    block.children = this.getChildBlocks(child);
                }
                
                children.push(block);
            });
        }
        return children;
    }

    loadLevel(levelNum) {
        this.currentLevel = levelNum;
        const level = this.levels[levelNum];
        
        if (!level) {
            console.error('Level not found:', levelNum);
            return;
        }
        
        this.world = JSON.parse(JSON.stringify(level.world)); // Deep copy
        this.character = { x: 1, y: 1, direction: 0, inventory: [] };
        this.stepCount = 0;
        this.itemsCollected = 0;
        this.gameState = 'ready';
        
        // Show/hide available block categories
        document.querySelectorAll('.block-category').forEach(category => {
            const categoryType = category.dataset.category;
            category.style.display = level.availableBlocks.includes(categoryType) ? 'block' : 'none';
        });
        
        this.updateUI();
        this.render();
    }

    runProgram() {
        if (this.gameState !== 'ready' || this.programBlocks.length === 0) return;
        
        this.gameState = 'running';
        this.executionIndex = 0;
        this.stepCount = 0;
        this.isExecuting = true;
        
        this.executeNextStep();
    }

    stepProgram() {
        if (this.gameState !== 'ready' && this.gameState !== 'paused') return;
        
        if (this.gameState === 'ready') {
            this.gameState = 'running';
            this.executionIndex = 0;
            this.stepCount = 0;
            this.isExecuting = false;
        }
        
        this.executeNextStep();
        this.gameState = 'paused';
    }

    stopProgram() {
        this.gameState = 'ready';
        this.isExecuting = false;
        this.executionIndex = 0;
        this.clearHighlights();
        this.updateUI();
    }

    resetLevel() {
        this.stopProgram();
        this.loadLevel(this.currentLevel);
        this.clearProgram();
    }

    executeNextStep() {
        if (this.executionIndex >= this.programBlocks.length) {
            this.completeExecution();
            return;
        }
        
        const block = this.programBlocks[this.executionIndex];
        this.highlightBlock(block.element);
        
        this.executeBlock(block, () => {
            this.executionIndex++;
            
            if (this.gameState === 'running' && this.isExecuting) {
                setTimeout(() => this.executeNextStep(), this.executionSpeed);
            } else if (this.gameState === 'paused') {
                this.updateUI();
            }
        });
    }

    executeBlock(block, callback) {
        this.stepCount++;
        
        switch (block.type) {
            case 'move':
                this.moveCharacter();
                break;
            case 'turn-left':
                this.turnCharacter(-1);
                break;
            case 'turn-right':
                this.turnCharacter(1);
                break;
            case 'collect':
                this.collectItem();
                break;
            case 'use-key':
                this.useKey();
                break;
            case 'repeat':
                this.executeRepeatBlock(block, callback);
                return; // Don't call callback immediately
            case 'if':
                this.executeIfBlock(block, callback);
                return; // Don't call callback immediately
            case 'while':
                this.executeWhileBlock(block, callback);
                return; // Don't call callback immediately
        }
        
        this.render();
        this.updateUI();
        
        // Check win/lose conditions
        if (this.checkWinCondition()) {
            this.gameState = 'completed';
            this.showSuccessModal();
        } else if (this.checkLoseCondition()) {
            this.gameState = 'failed';
            this.showErrorModal('Your character is stuck or made an invalid move!');
        }
        
        if (callback) callback();
    }

    executeRepeatBlock(block, callback) {
        let count = 0;
        const maxCount = block.count || 3;
        
        const executeRepeat = () => {
            if (count >= maxCount) {
                if (callback) callback();
                return;
            }
            
            if (block.children && block.children.length > 0) {
                this.executeBlockSequence(block.children, () => {
                    count++;
                    executeRepeat();
                });
            } else {
                count++;
                executeRepeat();
            }
        };
        
        executeRepeat();
    }

    executeIfBlock(block, callback) {
        const condition = this.evaluateCondition(block.condition);
        
        if (condition && block.children && block.children.length > 0) {
            this.executeBlockSequence(block.children, callback);
        } else {
            if (callback) callback();
        }
    }

    executeWhileBlock(block, callback) {
        const executeWhile = () => {
            const condition = this.evaluateCondition(block.condition);
            
            if (condition && block.children && block.children.length > 0) {
                this.executeBlockSequence(block.children, () => {
                    setTimeout(executeWhile, 100); // Small delay to prevent infinite loops
                });
            } else {
                if (callback) callback();
            }
        };
        
        executeWhile();
    }

    executeBlockSequence(blocks, callback) {
        let index = 0;
        
        const executeNext = () => {
            if (index >= blocks.length) {
                if (callback) callback();
                return;
            }
            
            const block = blocks[index];
            this.highlightBlock(block.element);
            
            this.executeBlock(block, () => {
                index++;
                executeNext();
            });
        };
        
        executeNext();
    }

    evaluateCondition(condition) {
        const { x, y, direction } = this.character;
        const dx = [1, 0, -1, 0][direction];
        const dy = [0, 1, 0, -1][direction];
        const frontX = x + dx;
        const frontY = y + dy;
        
        switch (condition) {
            case 'wall-ahead':
                return this.isWall(frontX, frontY);
            case 'item-ahead':
                return this.isItem(frontX, frontY);
            case 'can-move':
                return !this.isWall(frontX, frontY);
            case 'path-clear':
                return !this.isWall(frontX, frontY);
            case 'item-present':
                return this.isItem(x, y);
            default:
                return false;
        }
    }

    moveCharacter() {
        const { x, y, direction } = this.character;
        const dx = [1, 0, -1, 0][direction];
        const dy = [0, 1, 0, -1][direction];
        const newX = x + dx;
        const newY = y + dy;
        
        if (!this.isWall(newX, newY)) {
            this.character.x = newX;
            this.character.y = newY;
        }
    }

    turnCharacter(direction) {
        this.character.direction = (this.character.direction + direction + 4) % 4;
    }

    collectItem() {
        const { x, y } = this.character;
        if (this.world[y] && this.world[y][x] === 2) {
            this.world[y][x] = 0;
            this.character.inventory.push('key');
            this.itemsCollected++;
        }
    }

    useKey() {
        const { x, y, direction } = this.character;
        const dx = [1, 0, -1, 0][direction];
        const dy = [0, 1, 0, -1][direction];
        const frontX = x + dx;
        const frontY = y + dy;
        
        if (this.world[frontY] && this.world[frontY][frontX] === 4 && this.character.inventory.includes('key')) {
            this.world[frontY][frontX] = 0; // Remove door
            this.character.inventory = this.character.inventory.filter(item => item !== 'key');
        }
    }

    isWall(x, y) {
        return this.world[y] && this.world[y][x] === 1;
    }

    isItem(x, y) {
        return this.world[y] && (this.world[y][x] === 2 || this.world[y][x] === 3);
    }

    checkWinCondition() {
        const { x, y } = this.character;
        return this.world[y] && this.world[y][x] === 3; // Reached star
    }

    checkLoseCondition() {
        const level = this.levels[this.currentLevel];
        return this.stepCount > level.maxSteps;
    }

    completeExecution() {
        this.isExecuting = false;
        this.clearHighlights();
        
        if (this.checkWinCondition()) {
            this.gameState = 'completed';
            this.showSuccessModal();
        } else {
            this.gameState = 'ready';
            this.showErrorModal('Try a different approach to reach the goal!');
        }
        
        this.updateUI();
    }

    highlightBlock(element) {
        this.clearHighlights();
        if (element) {
            element.classList.add('executing');
        }
    }

    clearHighlights() {
        document.querySelectorAll('.executing').forEach(el => {
            el.classList.remove('executing');
        });
    }

    showSuccessModal() {
        const level = this.levels[this.currentLevel];
        const efficiency = Math.max(1, 4 - Math.floor(this.stepCount / (level.maxSteps / 3)));
        const stars = '⭐'.repeat(Math.min(3, efficiency));
        
        document.getElementById('successMessage').textContent = `You completed "${level.name}" successfully!`;
        document.getElementById('finalSteps').textContent = this.stepCount;
        document.getElementById('finalBlocks').textContent = this.programBlocks.length;
        document.getElementById('efficiencyRating').textContent = stars;
        
        // Check for achievements
        this.checkAchievements();
        
        this.showModal('successModal');
    }

    showErrorModal(message) {
        document.getElementById('errorText').textContent = message;
        this.showModal('errorModal');
    }

    showHint() {
        const level = this.levels[this.currentLevel];
        document.getElementById('hintText').textContent = level.hint;
        this.showModal('hintModal');
    }

    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    }

    hideModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    checkAchievements() {
        // First Steps achievement
        if (this.currentLevel >= 1 && !this.achievements['first-steps']) {
            this.achievements['first-steps'] = true;
            this.unlockAchievement('first-steps');
        }
        
        // Loop Master achievement
        if (this.currentLevel >= 4 && this.programBlocks.some(block => block.type === 'repeat') && !this.achievements['loop-master']) {
            this.achievements['loop-master'] = true;
            this.unlockAchievement('loop-master');
        }
        
        // Logic Genius achievement
        if (this.currentLevel >= 5 && this.programBlocks.some(block => block.type === 'if') && !this.achievements['logic-genius']) {
            this.achievements['logic-genius'] = true;
            this.unlockAchievement('logic-genius');
        }
    }

    unlockAchievement(achievementId) {
        const badge = document.querySelector(`[data-achievement="${achievementId}"]`);
        if (badge) {
            badge.classList.remove('locked');
            badge.classList.add('unlocked');
        }
    }

    clearProgram() {
        const dropZone = document.getElementById('dropZone');
        const programBlocks = dropZone.querySelectorAll('.program-block');
        programBlocks.forEach(block => block.remove());
        this.updateProgramBlocks();
    }

    undoLastBlock() {
        const dropZone = document.getElementById('dropZone');
        const programBlocks = dropZone.querySelectorAll('.program-block');
        if (programBlocks.length > 0) {
            programBlocks[programBlocks.length - 1].remove();
            this.updateProgramBlocks();
        }
    }

    previousLevel() {
        if (this.currentLevel > 1) {
            this.loadLevel(this.currentLevel - 1);
        }
    }

    nextLevel() {
        if (this.currentLevel < this.maxLevel && this.levels[this.currentLevel + 1]) {
            this.loadLevel(this.currentLevel + 1);
        }
    }

    updateUI() {
        document.getElementById('currentLevel').textContent = this.currentLevel;
        document.getElementById('levelGoal').textContent = this.levels[this.currentLevel]?.goal || '';
        document.getElementById('stepCount').textContent = this.stepCount;
        document.getElementById('itemCount').textContent = `${this.itemsCollected}/${this.getTotalItems()}`;
        document.getElementById('gameStatus').textContent = this.gameState.charAt(0).toUpperCase() + this.gameState.slice(1);
        
        // Update level display
        const levelName = this.levels[this.currentLevel]?.name || `Level ${this.currentLevel}`;
        document.getElementById('levelDisplay').textContent = `Level ${this.currentLevel}: ${levelName}`;
        
        // Update progress bar
        const completedLevels = Math.max(0, this.currentLevel - 1);
        const progressPercent = (completedLevels / this.maxLevel) * 100;
        document.getElementById('progressFill').style.width = `${progressPercent}%`;
        document.getElementById('progressText').textContent = `${completedLevels}/${this.maxLevel} levels completed`;
        
        // Update navigation buttons
        document.getElementById('prevLevelBtn').disabled = this.currentLevel <= 1;
        document.getElementById('nextLevelBtn').disabled = this.currentLevel >= this.maxLevel || !this.levels[this.currentLevel + 1];
        
        // Update control buttons
        document.getElementById('runBtn').disabled = this.gameState === 'running' || this.programBlocks.length === 0;
        document.getElementById('stepBtn').disabled = this.gameState === 'running';
        document.getElementById('stopBtn').disabled = this.gameState !== 'running' && this.gameState !== 'paused';
    }

    getTotalItems() {
        let count = 0;
        for (let y = 0; y < this.worldHeight; y++) {
            for (let x = 0; x < this.worldWidth; x++) {
                if (this.world[y] && this.world[y][x] === 2) count++;
            }
        }
        return Math.max(1, count);
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw grid background
        this.ctx.strokeStyle = '#e2e8f0';
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x <= this.worldWidth; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.gridSize, 0);
            this.ctx.lineTo(x * this.gridSize, this.worldHeight * this.gridSize);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.worldHeight; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.gridSize);
            this.ctx.lineTo(this.worldWidth * this.gridSize, y * this.gridSize);
            this.ctx.stroke();
        }
        
        // Draw world elements
        for (let y = 0; y < this.worldHeight; y++) {
            for (let x = 0; x < this.worldWidth; x++) {
                const tile = this.world[y][x];
                this.drawTile(x, y, tile);
            }
        }
        
        // Draw character
        this.drawCharacter();
    }

    drawTile(x, y, type) {
        const pixelX = x * this.gridSize;
        const pixelY = y * this.gridSize;
        
        switch (type) {
            case 1: // Wall
                this.ctx.fillStyle = '#4a5568';
                this.ctx.fillRect(pixelX + 2, pixelY + 2, this.gridSize - 4, this.gridSize - 4);
                
                // Add brick pattern
                this.ctx.strokeStyle = '#2d3748';
                this.ctx.lineWidth = 1;
                this.ctx.strokeRect(pixelX + 2, pixelY + 2, this.gridSize - 4, this.gridSize - 4);
                break;
                
            case 2: // Key/Item
                this.ctx.fillStyle = '#ffd700';
                this.ctx.beginPath();
                this.ctx.arc(pixelX + this.gridSize/2, pixelY + this.gridSize/2, this.gridSize/4, 0, Math.PI * 2);
                this.ctx.fill();
                
                // Add key details
                this.ctx.fillStyle = '#333';
                this.ctx.font = `${this.gridSize/3}px Arial`;
                this.ctx.textAlign = 'center';
                this.ctx.fillText('🔑', pixelX + this.gridSize/2, pixelY + this.gridSize/2 + this.gridSize/8);
                break;
                
            case 3: // Goal (Star)
                this.ctx.fillStyle = '#48bb78';
                this.ctx.beginPath();
                this.ctx.arc(pixelX + this.gridSize/2, pixelY + this.gridSize/2, this.gridSize/3, 0, Math.PI * 2);
                this.ctx.fill();
                
                this.ctx.fillStyle = '#fff';
                this.ctx.font = `${this.gridSize/2}px Arial`;
                this.ctx.textAlign = 'center';
                this.ctx.fillText('⭐', pixelX + this.gridSize/2, pixelY + this.gridSize/2 + this.gridSize/6);
                break;
                
            case 4: // Door
                this.ctx.fillStyle = '#8b4513';
                this.ctx.fillRect(pixelX + 5, pixelY + 5, this.gridSize - 10, this.gridSize - 10);
                
                this.ctx.fillStyle = '#333';
                this.ctx.font = `${this.gridSize/3}px Arial`;
                this.ctx.textAlign = 'center';
                this.ctx.fillText('🚪', pixelX + this.gridSize/2, pixelY + this.gridSize/2 + this.gridSize/8);
                break;
        }
    }

    drawCharacter() {
        const pixelX = this.character.x * this.gridSize + this.gridSize/2;
        const pixelY = this.character.y * this.gridSize + this.gridSize/2;
        
        // Draw character body
        this.ctx.fillStyle = '#4299e1';
        this.ctx.beginPath();
        this.ctx.arc(pixelX, pixelY, this.gridSize/3, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Draw direction indicator
        this.ctx.fillStyle = '#2b6cb0';
        this.ctx.save();
        this.ctx.translate(pixelX, pixelY);
        this.ctx.rotate(this.character.direction * Math.PI / 2);
        this.ctx.fillRect(this.gridSize/4, -2, this.gridSize/6, 4);
        this.ctx.restore();
        
        // Draw eyes
        this.ctx.fillStyle = '#fff';
        this.ctx.beginPath();
        this.ctx.arc(pixelX - 6, pixelY - 4, 3, 0, Math.PI * 2);
        this.ctx.arc(pixelX + 6, pixelY - 4, 3, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#000';
        this.ctx.beginPath();
        this.ctx.arc(pixelX - 6, pixelY - 4, 1.5, 0, Math.PI * 2);
        this.ctx.arc(pixelX + 6, pixelY - 4, 1.5, 0, Math.PI * 2);
        this.ctx.fill();
    }

    gameLoop() {
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new BlockBuilder();
});