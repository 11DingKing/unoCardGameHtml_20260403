/**
 * 游戏引擎
 * 核心控制器，管理游戏生命周期
 * 支持暂停、退出、提示功能
 */

class GameEngine {
    constructor(playerCount, uiController, settings = {}) {
        this.playerCount = playerCount;
        this.ui = uiController;
        this.settings = settings;
        
        // 从设置中获取配置
        const simplifiedMode = settings.simplifiedMode || false;
        const difficulty = settings.difficulty || 'normal';
        const speedConfig = settings.speedConfig || null;
        
        // 初始化子系统
        this.cardManager = new CardManager();
        this.timeSystem = new TimeSystem(simplifiedMode);
        this.ruleEngine = new RuleEngine(this.timeSystem, simplifiedMode);
        this.aiController = new AIController(this.ruleEngine, difficulty, speedConfig);

        // 游戏状态
        this.players = [];
        this.currentPlayerIndex = 0;
        this.direction = 1;
        this.isGameRunning = false;
        this.isPaused = false;
        this.isPlayerTurn = false;
        this.pendingDrawCards = 0;
        this.hasDrawnThisTurn = false;

        this.bindCallbacks();
    }

    /**
     * 绑定 UI 回调
     */
    bindCallbacks() {
        this.ui.onCardClick = (card) => this.handlePlayerPlayCard(card);
        this.ui.onDrawClick = () => this.handlePlayerDraw();
        this.ui.onUnoClick = () => this.handlePlayerUno();
        this.ui.onLineSelect = (line) => this.handleLineSelect(line);

        this.timeSystem.onTimeUpdate = (time, isSmallLoop) => {
            this.ui.updateTime(time, isSmallLoop);
        };

        this.timeSystem.onGameEnd = (reason) => {
            this.endGame(reason);
        };
    }

    /**
     * 初始化游戏
     */
    init() {
        console.log(`[GameEngine] 初始化游戏，${this.playerCount} 名玩家`);

        this.cardManager.initDeck();

        this.players = [];
        for (let i = 0; i < this.playerCount; i++) {
            this.players.push({
                index: i,
                name: i === 0 ? '你' : `电脑 ${i}`,
                isHuman: i === 0,
                hand: [],
                calledUno: false
            });
        }

        this.players.forEach(player => {
            player.hand = this.cardManager.deal(7);
        });

        const startCard = this.cardManager.flipStartCard();
        console.log(`[GameEngine] 起始牌: ${startCard.name}`);

        this.currentPlayerIndex = 0;
        this.direction = 1;
        this.pendingDrawCards = 0;
        this.hasDrawnThisTurn = false;
        this.isPaused = false;

        // 重置AI记忆
        this.aiController.resetHardMemory();

        this.updateUI();
    }

    /**
     * 开始游戏
     */
    start() {
        console.log('[GameEngine] 游戏开始');
        this.isGameRunning = true;
        this.timeSystem.start();
        this.ui.showScreen('gameScreen');
        this.startTurn();
    }

    /**
     * 暂停游戏
     */
    pause() {
        if (!this.isGameRunning || this.isPaused) return;
        
        this.isPaused = true;
        this.timeSystem.pause();
        this.ui.showPauseOverlay();
        console.log('[GameEngine] 游戏暂停');
    }

    /**
     * 恢复游戏
     */
    resume() {
        if (!this.isPaused) return;
        
        this.isPaused = false;
        this.timeSystem.resume();
        this.ui.hidePauseOverlay();
        console.log('[GameEngine] 游戏恢复');
    }

    /**
     * 退出游戏
     */
    quit() {
        this.ui.showConfirmDialog('确定要退出游戏吗？', () => {
            this.stop();
            this.ui.showScreen('startMenu');
        });
    }

    /**
     * 停止游戏并重置状态
     */
    stop() {
        console.log('[GameEngine] 游戏停止');
        this.isGameRunning = false;
        this.isPaused = false;
        this.timeSystem.stop();
        this.players = [];
        this.currentPlayerIndex = 0;
        this.direction = 1;
        this.pendingDrawCards = 0;
        this.hasDrawnThisTurn = false;
        this.ui.hidePauseOverlay();
    }

    /**
     * 获取提示牌
     * @returns {Object|null} 推荐出的牌
     */
    getHintCard() {
        if (!this.isPlayerTurn || !this.isGameRunning) return null;
        
        const player = this.players[0];
        const topCard = this.cardManager.getTopCard();
        const playableCards = this.ruleEngine.getPlayableCards(player.hand, topCard);
        
        if (playableCards.length === 0) return null;
        
        // 使用普通策略推荐一张牌
        const normalStrategy = this.aiController.strategies.normal;
        return normalStrategy.select(playableCards, player.hand, topCard);
    }

    /**
     * 显示提示
     */
    showHint() {
        if (!this.isPlayerTurn || !this.isGameRunning || this.isPaused) return;
        
        const hintCard = this.getHintCard();
        if (hintCard) {
            this.ui.highlightCard(hintCard.id);
            this.ui.showMessage(`💡 建议出: ${hintCard.name}`, 'info');
        } else {
            this.ui.showMessage('💡 没有可出的牌，请摸牌', 'warning');
        }
    }

    /**
     * 开始当前玩家回合
     */
    startTurn() {
        if (!this.isGameRunning || this.isPaused) return;

        const currentPlayer = this.players[this.currentPlayerIndex];
        this.isPlayerTurn = currentPlayer.isHuman;
        this.hasDrawnThisTurn = false;

        console.log(`[GameEngine] ${currentPlayer.name} 的回合`);

        this.updateUI();

        if (!currentPlayer.isHuman) {
            this.executeAITurn(currentPlayer);
        } else {
            const topCard = this.cardManager.getTopCard();
            const playableCards = this.ruleEngine.getPlayableCards(currentPlayer.hand, topCard);
            
            if (playableCards.length === 0) {
                this.ui.showMessage('没有可出的牌，请摸牌', 'warning');
            }

            this.ui.setUnoButtonEnabled(currentPlayer.hand.length === 2);
        }
    }

    /**
     * 执行 AI 回合
     */
    async executeAITurn(player) {
        if (this.isPaused) return;
        
        this.ui.showMessage(`${player.name} 正在思考...`, 'info', 1500);

        const topCard = this.cardManager.getTopCard();

        await this.aiController.executeTurn(
            player,
            topCard,
            async (card, shouldUno) => {
                if (this.isPaused) return;
                await this.playCard(player, card);
                if (shouldUno) {
                    player.calledUno = true;
                    this.ui.showMessage(`${player.name}: 我要下车了！`, 'warning', 2000);
                }
            },
            async () => {
                if (this.isPaused) return;
                await this.drawCard(player);
                await this.delay(500);
                this.nextTurn();
            },
            async (line) => {
                if (this.isPaused) return;
                this.ruleEngine.setCurrentLine(line);
                this.ui.updateCurrentLine(line);
                this.ui.showMessage(`${player.name} 选择了 ${line}号线`, 'info');
                await this.delay(500);
                this.nextTurn();
            }
        );
    }

    /**
     * 处理玩家出牌
     */
    async handlePlayerPlayCard(card) {
        if (!this.isPlayerTurn || !this.isGameRunning || this.isPaused) return;

        const player = this.players[0];
        const topCard = this.cardManager.getTopCard();
        const result = this.ruleEngine.canPlayCard(card, topCard);

        if (!result.canPlay) {
            this.ui.showMessage(result.reason, 'error');
            return;
        }

        if (player.hand.length === 2 && !player.calledUno) {
            this.ui.showMessage('忘记喊"我要下车了"！罚摸 2 张牌', 'error');
            const penaltyCards = this.cardManager.deal(2);
            player.hand.push(...penaltyCards);
        }

        await this.playCard(player, card);

        if (card.isWild) {
            this.ui.showLineSelectModal((line) => {
                this.handleLineSelect(line);
            });
        }
    }

    /**
     * 处理线路选择
     */
    handleLineSelect(line) {
        this.ruleEngine.setCurrentLine(line);
        this.ui.updateCurrentLine(line);
        this.ui.showMessage(`选择了 ${line}号线`, 'info');
        this.ui.hideLineSelectModal();
        
        if (this.isGameRunning && !this.isPaused) {
            this.nextTurn();
        }
    }

    /**
     * 处理玩家摸牌
     */
    async handlePlayerDraw() {
        if (!this.isPlayerTurn || !this.isGameRunning || this.isPaused) return;
        if (this.hasDrawnThisTurn) {
            this.ui.showMessage('本回合已摸过牌', 'warning');
            return;
        }

        const player = this.players[0];
        await this.drawCard(player);
        
        this.hasDrawnThisTurn = true;

        const topCard = this.cardManager.getTopCard();
        const playableCards = this.ruleEngine.getPlayableCards(player.hand, topCard);
        
        if (playableCards.length === 0) {
            this.ui.showMessage('没有可出的牌，跳过回合', 'info');
            setTimeout(() => this.nextTurn(), 1000);
        } else {
            this.ui.showMessage('可以出牌或跳过', 'info');
            this.updateUI();
        }
    }

    /**
     * 处理玩家喊 UNO
     */
    handlePlayerUno() {
        if (!this.isPlayerTurn || this.isPaused) return;

        const player = this.players[0];
        if (player.hand.length === 2) {
            player.calledUno = true;
            this.ui.showMessage('🚪 我要下车了！', 'success');
            this.ui.setUnoButtonEnabled(false);
            
            // 播放UNO音效
            if (typeof soundManager !== 'undefined') {
                soundManager.play('uno');
            }
        }
    }

    /**
     * 出牌
     */
    async playCard(player, card) {
        const cardIndex = player.hand.findIndex(c => c.id === card.id);
        if (cardIndex === -1) return;
        player.hand.splice(cardIndex, 1);

        this.cardManager.playCard(card);
        this.cardManager.returnCard(card);

        // 播放出牌音效
        if (typeof soundManager !== 'undefined') {
            soundManager.play('card');
        }

        const effect = this.ruleEngine.applyCardEffect(card, this);
        this.ui.showMessage(effect.message, 'info');

        if (effect.reverseDirection) {
            this.direction *= -1;
            this.ui.updateDirection(this.direction);
        }

        if (effect.extendTime) {
            this.timeSystem.extendOperatingTime();
        }

        if (effect.drawCards > 0) {
            this.pendingDrawCards += effect.drawCards;
        }

        this.updateUI();

        if (player.hand.length === 0) {
            this.endGame('win', player);
            return;
        }

        if (player.hand.length > 1) {
            player.calledUno = false;
        }

        if (!card.isWild) {
            this.ruleEngine.clearCurrentLine();
            // 显示弃牌堆顶牌的线路
            const topCard = this.cardManager.getTopCard();
            if (topCard && topCard.lines && topCard.lines.length > 0) {
                this.ui.updateCurrentLine(topCard.lines.length === 1 ? topCard.lines[0] : topCard.lines);
            }
            
            if (effect.skipNext) {
                this.skipNextPlayer();
            }
            
            await this.delay(500);
            this.nextTurn();
        }
    }

    /**
     * 摸牌
     */
    async drawCard(player) {
        const count = this.pendingDrawCards > 0 ? this.pendingDrawCards : 1;
        const cards = this.cardManager.deal(count);
        
        player.hand.push(...cards);
        this.pendingDrawCards = 0;

        // 播放摸牌音效
        if (typeof soundManager !== 'undefined') {
            soundManager.play('draw');
        }

        if (count > 1) {
            this.ui.showMessage(`${player.name} 摸了 ${count} 张牌`, 'info');
        } else {
            this.ui.showMessage(`${player.name} 摸了 1 张牌`, 'info');
        }

        this.updateUI();
    }

    /**
     * 跳过下一个玩家
     */
    skipNextPlayer() {
        const nextIndex = this.getNextPlayerIndex();
        const skippedPlayer = this.players[nextIndex];
        
        if (this.pendingDrawCards > 0) {
            const cards = this.cardManager.deal(this.pendingDrawCards);
            skippedPlayer.hand.push(...cards);
            this.ui.showMessage(`${skippedPlayer.name} 被跳过并摸了 ${this.pendingDrawCards} 张牌`, 'warning');
            this.pendingDrawCards = 0;
            this.updateUI();
        }

        this.currentPlayerIndex = nextIndex;
    }

    /**
     * 下一回合
     */
    nextTurn() {
        if (!this.isGameRunning || this.isPaused) return;

        const nextIndex = this.getNextPlayerIndex();
        if (nextIndex === 0 && this.currentPlayerIndex !== 0) {
            this.timeSystem.onRoundEnd();
        }

        this.currentPlayerIndex = nextIndex;
        this.startTurn();
    }

    /**
     * 获取下一个玩家索引
     */
    getNextPlayerIndex() {
        let next = this.currentPlayerIndex + this.direction;
        if (next >= this.playerCount) next = 0;
        if (next < 0) next = this.playerCount - 1;
        return next;
    }

    /**
     * 更新 UI
     */
    updateUI() {
        const currentPlayer = this.players[this.currentPlayerIndex];
        const topCard = this.cardManager.getTopCard();
        const humanPlayer = this.players[0];

        this.ui.updateCurrentPlayer(currentPlayer.name, currentPlayer.isHuman);
        this.ui.updateDirection(this.direction);

        const opponents = this.players.slice(1).map(p => ({
            index: p.index,
            name: p.name,
            cardCount: p.hand.length
        }));
        this.ui.updateOpponents(opponents, this.currentPlayerIndex);

        this.ui.updateDeckCount(this.cardManager.getDeckCount());
        this.ui.updateTopCard(topCard);

        // 更新当前线路显示
        if (this.ruleEngine.currentLine !== null) {
            // 瞬移牌指定的线路
            this.ui.updateCurrentLine(this.ruleEngine.currentLine);
        } else if (topCard && topCard.lines && topCard.lines.length > 0) {
            // 显示弃牌堆顶牌的线路（可能是多条线路的换乘站）
            this.ui.updateCurrentLine(topCard.lines.length === 1 ? topCard.lines[0] : topCard.lines);
        }

        const playableCards = this.ruleEngine.getPlayableCards(humanPlayer.hand, topCard);
        this.ui.renderPlayerHand(humanPlayer.hand, playableCards, this.isPlayerTurn);

        this.ui.setDrawButtonEnabled(this.isPlayerTurn && !this.hasDrawnThisTurn);
        this.ui.setUnoButtonEnabled(this.isPlayerTurn && humanPlayer.hand.length === 2 && !humanPlayer.calledUno);
    }

    /**
     * 结束游戏
     */
    endGame(reason, winner = null) {
        console.log(`[GameEngine] 游戏结束: ${reason}`);
        
        this.isGameRunning = false;
        this.timeSystem.pause();

        let result = {
            winner: null,
            isPlayer: false,
            reason: '',
            stats: []
        };

        if (reason === 'win' && winner) {
            result.winner = winner.name;
            result.isPlayer = winner.isHuman;
            result.reason = '出完了所有牌！';
            
            // 播放胜利/失败音效
            if (typeof soundManager !== 'undefined') {
                soundManager.play(winner.isHuman ? 'win' : 'lose');
            }
        } else if (reason === 'timeout') {
            const sortedPlayers = [...this.players].sort((a, b) => a.hand.length - b.hand.length);
            const minCards = sortedPlayers[0].hand.length;
            const winners = sortedPlayers.filter(p => p.hand.length === minCards);

            if (winners.length === 1) {
                result.winner = winners[0].name;
                result.isPlayer = winners[0].isHuman;
                result.reason = `剩余 ${minCards} 张牌，牌数最少`;
            } else {
                result.winner = 'draw';
                result.reason = `${winners.map(w => w.name).join('、')} 平局，各剩 ${minCards} 张牌`;
            }
        }

        result.stats = this.players.map(p => ({
            label: p.name,
            value: `${p.hand.length} 张牌`
        }));

        result.stats.push({
            label: '游戏时长',
            value: this.timeSystem.getTimeString()
        });

        this.ui.showResult(result);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
