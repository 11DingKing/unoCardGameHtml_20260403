/**
 * UI 控制器
 * 管理所有界面渲染和交互
 */

class UIController {
    constructor() {
        // 缓存 DOM 元素
        this.screens = {
            startMenu: document.getElementById('start-menu'),
            gameScreen: document.getElementById('game-screen'),
            resultScreen: document.getElementById('result-screen')
        };

        this.elements = {
            // 开始菜单
            playerBtns: document.querySelectorAll('.player-btn'),
            aiCount: document.getElementById('ai-count'),
            startBtn: document.getElementById('start-btn'),
            settingsBtn: document.getElementById('settings-btn'),
            tutorialBtn: document.getElementById('tutorial-btn'),

            // 游戏界面
            gameTime: document.getElementById('game-time'),
            loopStatus: document.getElementById('loop-status'),
            currentPlayer: document.getElementById('current-player'),
            directionIcon: document.getElementById('direction-icon'),
            directionText: document.getElementById('direction-text'),
            
            // 游戏控制按钮
            hintBtn: document.getElementById('hint-btn'),
            pauseBtn: document.getElementById('pause-btn'),
            quitBtn: document.getElementById('quit-btn'),
            
            opponents: [
                document.getElementById('opponent-1'),
                document.getElementById('opponent-2'),
                document.getElementById('opponent-3')
            ],
            
            deckCount: document.getElementById('deck-count'),
            topCard: document.getElementById('top-card'),
            currentLine: document.getElementById('current-line'),
            
            playerHand: document.getElementById('player-hand'),
            playerCardCount: document.getElementById('player-card-count'),
            
            drawBtn: document.getElementById('draw-btn'),
            unoBtn: document.getElementById('uno-btn'),
            passBtn: document.getElementById('pass-btn'),
            
            messageToast: document.getElementById('message-toast'),
            lineSelectModal: document.getElementById('line-select-modal'),
            lineOptions: document.getElementById('line-options'),

            // 设置弹窗
            settingsModal: document.getElementById('settings-modal'),
            difficultyOptions: document.getElementById('difficulty-options'),
            speedOptions: document.getElementById('speed-options'),
            simplifiedMode: document.getElementById('simplified-mode'),
            soundEnabled: document.getElementById('sound-enabled'),
            resetSettingsBtn: document.getElementById('reset-settings-btn'),
            closeSettingsBtn: document.getElementById('close-settings-btn'),

            // 暂停遮罩
            pauseOverlay: document.getElementById('pause-overlay'),
            resumeBtn: document.getElementById('resume-btn'),

            // 确认对话框
            confirmDialog: document.getElementById('confirm-dialog'),
            confirmMessage: document.getElementById('confirm-message'),
            confirmCancelBtn: document.getElementById('confirm-cancel-btn'),
            confirmOkBtn: document.getElementById('confirm-ok-btn'),

            // 教程
            tutorialOverlay: document.getElementById('tutorial-overlay'),
            tutorialTitle: document.getElementById('tutorial-title'),
            tutorialMessage: document.getElementById('tutorial-message'),
            tutorialSkipBtn: document.getElementById('tutorial-skip-btn'),
            tutorialNextBtn: document.getElementById('tutorial-next-btn'),
            tutorialPromptModal: document.getElementById('tutorial-prompt-modal'),
            skipTutorialBtn: document.getElementById('skip-tutorial-btn'),
            startTutorialBtn: document.getElementById('start-tutorial-btn'),

            // 结果界面
            resultIcon: document.getElementById('result-icon'),
            resultTitle: document.getElementById('result-title'),
            resultMessage: document.getElementById('result-message'),
            resultStats: document.getElementById('result-stats'),
            restartBtn: document.getElementById('restart-btn')
        };

        this.selectedPlayers = 3;
        this.onCardClick = null;
        this.onDrawClick = null;
        this.onUnoClick = null;
        this.onLineSelect = null;
        this.onPause = null;
        this.onResume = null;
        this.onQuit = null;
        this.onHint = null;
        this.onSettingsChange = null;
        this.confirmCallback = null;

        this.initEventListeners();
    }

    initEventListeners() {
        // 人数选择
        this.elements.playerBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.elements.playerBtns.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                this.selectedPlayers = parseInt(btn.dataset.players);
                this.elements.aiCount.textContent = this.selectedPlayers - 1;
            });
        });

        // 摸牌按钮
        this.elements.drawBtn.addEventListener('click', () => {
            if (this.onDrawClick) this.onDrawClick();
        });

        // UNO 按钮
        this.elements.unoBtn.addEventListener('click', () => {
            if (this.onUnoClick) this.onUnoClick();
        });

        // 牌堆点击摸牌
        document.getElementById('draw-pile').addEventListener('click', () => {
            if (this.onDrawClick) this.onDrawClick();
        });

        // 游戏控制按钮
        if (this.elements.hintBtn) {
            this.elements.hintBtn.addEventListener('click', () => {
                if (this.onHint) this.onHint();
            });
        }

        if (this.elements.pauseBtn) {
            this.elements.pauseBtn.addEventListener('click', () => {
                if (this.onPause) this.onPause();
            });
        }

        if (this.elements.quitBtn) {
            this.elements.quitBtn.addEventListener('click', () => {
                if (this.onQuit) this.onQuit();
            });
        }

        // 暂停遮罩
        if (this.elements.resumeBtn) {
            this.elements.resumeBtn.addEventListener('click', () => {
                if (this.onResume) this.onResume();
            });
        }

        if (this.elements.pauseOverlay) {
            this.elements.pauseOverlay.addEventListener('click', (e) => {
                if (e.target === this.elements.pauseOverlay) {
                    if (this.onResume) this.onResume();
                }
            });
        }

        // 确认对话框
        if (this.elements.confirmCancelBtn) {
            this.elements.confirmCancelBtn.addEventListener('click', () => {
                this.hideConfirmDialog();
            });
        }

        if (this.elements.confirmOkBtn) {
            this.elements.confirmOkBtn.addEventListener('click', () => {
                if (this.confirmCallback) {
                    this.confirmCallback();
                }
                this.hideConfirmDialog();
            });
        }

        // 设置弹窗
        this.initSettingsListeners();
    }

    initSettingsListeners() {
        // 难度选择
        if (this.elements.difficultyOptions) {
            this.elements.difficultyOptions.querySelectorAll('.setting-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.elements.difficultyOptions.querySelectorAll('.setting-btn').forEach(b => b.classList.remove('selected'));
                    btn.classList.add('selected');
                });
            });
        }

        // 速度选择
        if (this.elements.speedOptions) {
            this.elements.speedOptions.querySelectorAll('.setting-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.elements.speedOptions.querySelectorAll('.setting-btn').forEach(b => b.classList.remove('selected'));
                    btn.classList.add('selected');
                });
            });
        }

        // 关闭设置
        if (this.elements.closeSettingsBtn) {
            this.elements.closeSettingsBtn.addEventListener('click', () => {
                this.hideSettingsModal();
                if (this.onSettingsChange) {
                    this.onSettingsChange(this.getSettingsFromUI());
                }
            });
        }

        // 重置设置
        if (this.elements.resetSettingsBtn) {
            this.elements.resetSettingsBtn.addEventListener('click', () => {
                this.resetSettingsUI();
            });
        }
    }

    getSelectedPlayerCount() {
        return this.selectedPlayers;
    }

    showScreen(screenName) {
        Object.values(this.screens).forEach(screen => {
            screen.classList.remove('active');
        });
        this.screens[screenName].classList.add('active');
    }

    updateTime(time, isSmallLoop) {
        this.elements.gameTime.textContent = time;
        this.elements.loopStatus.textContent = isSmallLoop ? '小交路' : '大交路';
        
        const loopStatusItem = this.elements.loopStatus.parentElement;
        if (isSmallLoop) {
            loopStatusItem.classList.add('small-loop');
        } else {
            loopStatusItem.classList.remove('small-loop');
        }
    }

    updateCurrentPlayer(name, isPlayer) {
        this.elements.currentPlayer.textContent = isPlayer ? '你的回合' : `${name} 的回合`;
    }

    updateDirection(direction) {
        this.elements.directionIcon.textContent = direction === 1 ? '↻' : '↺';
        this.elements.directionText.textContent = direction === 1 ? '顺时针' : '逆时针';
    }

    updateOpponents(opponents, currentPlayerIndex) {
        this.elements.opponents.forEach((el, i) => {
            if (i < opponents.length) {
                el.classList.remove('hidden');
                el.classList.toggle('active', opponents[i].index === currentPlayerIndex);
                
                const nameEl = el.querySelector('.opponent-name');
                const cardsEl = el.querySelector('.opponent-cards');
                const handEl = el.querySelector('.opponent-hand');
                
                nameEl.textContent = opponents[i].name;
                cardsEl.textContent = `${opponents[i].cardCount} 张`;
                
                handEl.innerHTML = '';
                for (let j = 0; j < Math.min(opponents[i].cardCount, 10); j++) {
                    const cardBack = document.createElement('div');
                    cardBack.className = 'card-back-mini';
                    handEl.appendChild(cardBack);
                }
            } else {
                el.classList.add('hidden');
            }
        });
    }

    updateDeckCount(count) {
        this.elements.deckCount.textContent = count;
    }

    updateTopCard(card) {
        this.elements.topCard.innerHTML = '';
        if (card) {
            const cardEl = this.createCardElement(card, false);
            this.elements.topCard.appendChild(cardEl);
        }
    }

    updateCurrentLine(line) {
        if (Array.isArray(line) && line.length > 0) {
            // 多条线路（换乘站）
            this.elements.currentLine.textContent = line.map(l => `${l}号线`).join('/');
            this.elements.currentLine.style.color = LINES_INFO[line[0]]?.color || '#4ecdc4';
        } else if (line) {
            this.elements.currentLine.textContent = `${line}号线`;
            this.elements.currentLine.style.color = LINES_INFO[line]?.color || '#4ecdc4';
        } else {
            this.elements.currentLine.textContent = '-';
            this.elements.currentLine.style.color = '#4ecdc4';
        }
    }

    renderPlayerHand(hand, playableCards, isPlayerTurn) {
        this.elements.playerHand.innerHTML = '';
        this.elements.playerCardCount.textContent = `${hand.length} 张`;

        const playableIds = playableCards.map(c => c.id);

        hand.forEach(card => {
            const isPlayable = isPlayerTurn && playableIds.includes(card.id);
            const cardEl = this.createCardElement(card, true, isPlayable);
            
            if (isPlayable) {
                cardEl.classList.add('playable');
                cardEl.addEventListener('click', () => {
                    if (this.onCardClick) this.onCardClick(card);
                });
            } else if (isPlayerTurn) {
                cardEl.classList.add('disabled');
            }

            // 添加特殊牌tooltip
            if (card.isSpecial) {
                cardEl.setAttribute('data-tooltip', this.getCardTooltip(card));
                cardEl.classList.add('has-tooltip');
            }

            this.elements.playerHand.appendChild(cardEl);
        });
    }

    getCardTooltip(card) {
        switch (card.type) {
            case CardType.REVERSE:
                return '折返：反转出牌顺序';
            case CardType.DRAW_TWO:
                return '补票：下家+2张牌并跳过';
            case CardType.WILD:
                return '瞬移：选择任意线路';
            case CardType.WILD_DRAW_FOUR:
                return '延长运营：下家+4，延长至24:00';
            default:
                return '';
        }
    }

    createCardElement(card, interactive = false, playable = false) {
        const cardEl = document.createElement('div');
        cardEl.className = 'card';
        cardEl.dataset.cardId = card.id;

        if (card.isStation) {
            cardEl.classList.add('station-card');
            
            const header = document.createElement('div');
            header.className = 'card-header';
            card.lines.forEach(line => {
                const badge = document.createElement('span');
                badge.className = `line-badge line-${line}`;
                badge.textContent = line;
                header.appendChild(badge);
            });
            cardEl.appendChild(header);

            const body = document.createElement('div');
            body.className = 'card-body';
            const name = document.createElement('div');
            name.className = 'station-name';
            name.textContent = card.name;
            body.appendChild(name);
            
            const idEl = document.createElement('div');
            idEl.className = 'card-id';
            idEl.textContent = `#${card.id}`;
            body.appendChild(idEl);
            
            cardEl.appendChild(body);

            const footer = document.createElement('div');
            footer.className = 'card-footer';
            card.lines.forEach(line => {
                const badge = document.createElement('span');
                badge.className = `line-badge line-${line}`;
                badge.textContent = line;
                footer.appendChild(badge);
            });
            cardEl.appendChild(footer);

        } else if (card.isSpecial) {
            cardEl.classList.add('special-card');
            
            switch (card.type) {
                case CardType.REVERSE:
                    cardEl.classList.add('reverse-card');
                    break;
                case CardType.DRAW_TWO:
                    cardEl.classList.add('draw-two-card');
                    break;
                case CardType.WILD:
                    cardEl.classList.add('wild-card');
                    break;
                case CardType.WILD_DRAW_FOUR:
                    cardEl.classList.add('wild-draw-four-card');
                    break;
            }

            const icon = document.createElement('div');
            icon.className = 'special-icon';
            icon.textContent = card.icon;
            cardEl.appendChild(icon);

            const name = document.createElement('div');
            name.className = 'special-name';
            name.textContent = card.name;
            cardEl.appendChild(name);

            if (card.line) {
                const lineIndicator = document.createElement('div');
                lineIndicator.className = `line-indicator line-${card.line}`;
                lineIndicator.textContent = card.line;
                cardEl.appendChild(lineIndicator);
            }
        }

        return cardEl;
    }

    setUnoButtonEnabled(enabled) {
        this.elements.unoBtn.disabled = !enabled;
    }

    setDrawButtonEnabled(enabled) {
        this.elements.drawBtn.disabled = !enabled;
    }

    showMessage(message, type = 'info', duration = 2500) {
        const toast = this.elements.messageToast;
        toast.textContent = message;
        toast.className = `message-toast ${type}`;
        
        setTimeout(() => {
            toast.classList.add('hidden');
        }, duration);
    }

    showLineSelectModal(onSelect) {
        const modal = this.elements.lineSelectModal;
        const options = this.elements.lineOptions;
        
        options.innerHTML = '';
        
        Object.entries(LINES_INFO).forEach(([line, info]) => {
            const option = document.createElement('div');
            option.className = `line-option line-${line}`;
            option.innerHTML = `<span>${info.name}</span>`;
            option.addEventListener('click', () => {
                modal.classList.add('hidden');
                onSelect(parseInt(line));
            });
            options.appendChild(option);
        });

        modal.classList.remove('hidden');
    }

    hideLineSelectModal() {
        this.elements.lineSelectModal.classList.add('hidden');
    }

    // 暂停遮罩
    showPauseOverlay() {
        if (this.elements.pauseOverlay) {
            this.elements.pauseOverlay.classList.remove('hidden');
        }
    }

    hidePauseOverlay() {
        if (this.elements.pauseOverlay) {
            this.elements.pauseOverlay.classList.add('hidden');
        }
    }

    // 确认对话框
    showConfirmDialog(message, callback) {
        if (this.elements.confirmDialog) {
            this.elements.confirmMessage.textContent = message;
            this.confirmCallback = callback;
            this.elements.confirmDialog.classList.remove('hidden');
        }
    }

    hideConfirmDialog() {
        if (this.elements.confirmDialog) {
            this.elements.confirmDialog.classList.add('hidden');
            this.confirmCallback = null;
        }
    }

    // 设置弹窗
    showSettingsModal() {
        if (this.elements.settingsModal) {
            this.elements.settingsModal.classList.remove('hidden');
        }
    }

    hideSettingsModal() {
        if (this.elements.settingsModal) {
            this.elements.settingsModal.classList.add('hidden');
        }
    }

    updateSettingsUI(settings) {
        // 更新难度选择
        if (this.elements.difficultyOptions) {
            this.elements.difficultyOptions.querySelectorAll('.setting-btn').forEach(btn => {
                btn.classList.toggle('selected', btn.dataset.value === settings.difficulty);
            });
        }

        // 更新速度选择
        if (this.elements.speedOptions) {
            this.elements.speedOptions.querySelectorAll('.setting-btn').forEach(btn => {
                btn.classList.toggle('selected', btn.dataset.value === settings.speed);
            });
        }

        // 更新简化模式
        if (this.elements.simplifiedMode) {
            this.elements.simplifiedMode.checked = settings.simplifiedMode;
        }

        // 更新音效开关
        if (this.elements.soundEnabled) {
            this.elements.soundEnabled.checked = settings.soundEnabled !== false;
        }
    }

    getSettingsFromUI() {
        const difficulty = this.elements.difficultyOptions?.querySelector('.setting-btn.selected')?.dataset.value || 'normal';
        const speed = this.elements.speedOptions?.querySelector('.setting-btn.selected')?.dataset.value || 'normal';
        const simplifiedMode = this.elements.simplifiedMode?.checked || false;
        const soundEnabled = this.elements.soundEnabled?.checked !== false;

        return { difficulty, speed, simplifiedMode, soundEnabled };
    }

    resetSettingsUI() {
        this.updateSettingsUI({
            difficulty: 'normal',
            speed: 'normal',
            simplifiedMode: false,
            soundEnabled: true
        });
    }

    // 提示高亮
    highlightCard(cardId) {
        // 移除之前的高亮
        this.elements.playerHand.querySelectorAll('.card.hint-highlight').forEach(el => {
            el.classList.remove('hint-highlight');
        });

        // 添加新高亮
        const cardEl = this.elements.playerHand.querySelector(`[data-card-id="${cardId}"]`);
        if (cardEl) {
            cardEl.classList.add('hint-highlight');
            // 3秒后移除高亮
            setTimeout(() => {
                cardEl.classList.remove('hint-highlight');
            }, 3000);
        }
    }

    // 教程相关
    showTutorialStep(step, currentIndex, totalSteps) {
        if (!this.elements.tutorialOverlay) return;

        this.elements.tutorialOverlay.classList.remove('hidden');
        this.elements.tutorialTitle.textContent = step.title;
        this.elements.tutorialMessage.textContent = step.message;

        // 更新步骤指示器
        const indicator = this.elements.tutorialOverlay.querySelector('.tutorial-step-indicator');
        if (indicator) {
            indicator.textContent = `${currentIndex}/${totalSteps}`;
        }

        // 高亮目标元素
        const highlight = this.elements.tutorialOverlay.querySelector('.tutorial-highlight');
        const targetEl = document.querySelector(step.target);
        
        if (highlight && targetEl) {
            const rect = targetEl.getBoundingClientRect();
            highlight.style.top = `${rect.top - 5}px`;
            highlight.style.left = `${rect.left - 5}px`;
            highlight.style.width = `${rect.width + 10}px`;
            highlight.style.height = `${rect.height + 10}px`;
            highlight.style.display = 'block';
        }

        // 定位tooltip
        const tooltip = this.elements.tutorialOverlay.querySelector('.tutorial-tooltip');
        if (tooltip && targetEl) {
            const rect = targetEl.getBoundingClientRect();
            const tooltipWidth = tooltip.offsetWidth || 350;
            const tooltipHeight = tooltip.offsetHeight || 150;
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;
            const padding = 20;

            // 计算垂直位置
            let top;
            if (step.position === 'top') {
                top = rect.top - tooltipHeight - padding;
                // 如果超出顶部，改为显示在下方
                if (top < padding) {
                    top = rect.bottom + padding;
                }
            } else {
                top = rect.bottom + padding;
                // 如果超出底部，改为显示在上方
                if (top + tooltipHeight > viewportHeight - padding) {
                    top = rect.top - tooltipHeight - padding;
                }
            }
            // 确保不超出顶部
            top = Math.max(padding, top);
            tooltip.style.top = `${top}px`;

            // 计算水平位置 - 居中于目标元素，但不超出屏幕
            let left = rect.left + (rect.width / 2) - (tooltipWidth / 2);
            // 确保不超出左边界
            left = Math.max(padding, left);
            // 确保不超出右边界
            left = Math.min(viewportWidth - tooltipWidth - padding, left);
            tooltip.style.left = `${left}px`;
        }
    }

    hideTutorialOverlay() {
        if (this.elements.tutorialOverlay) {
            this.elements.tutorialOverlay.classList.add('hidden');
        }
    }

    showTutorialPrompt() {
        if (this.elements.tutorialPromptModal) {
            this.elements.tutorialPromptModal.classList.remove('hidden');
        }
    }

    hideTutorialPrompt() {
        if (this.elements.tutorialPromptModal) {
            this.elements.tutorialPromptModal.classList.add('hidden');
        }
    }

    showResult(result) {
        const { winner, isPlayer, reason, stats } = result;

        if (isPlayer) {
            this.elements.resultIcon.textContent = '🎉';
            this.elements.resultTitle.textContent = '恭喜获胜！';
            this.elements.resultMessage.textContent = reason;
        } else if (winner === 'draw') {
            this.elements.resultIcon.textContent = '🤝';
            this.elements.resultTitle.textContent = '平局';
            this.elements.resultMessage.textContent = reason;
        } else {
            this.elements.resultIcon.textContent = '😢';
            this.elements.resultTitle.textContent = '游戏结束';
            this.elements.resultMessage.textContent = `${winner} 获胜 - ${reason}`;
        }

        if (stats) {
            this.elements.resultStats.innerHTML = stats.map(s => `
                <div class="stat-item">
                    <span class="stat-label">${s.label}</span>
                    <span class="stat-value">${s.value}</span>
                </div>
            `).join('');
        }

        this.showScreen('resultScreen');
    }

    addPlayAnimation(cardEl) {
        cardEl.classList.add('card-play-animation');
        setTimeout(() => {
            cardEl.classList.remove('card-play-animation');
        }, 400);
    }

    addDealAnimation(cardEl) {
        cardEl.classList.add('card-deal-animation');
        setTimeout(() => {
            cardEl.classList.remove('card-deal-animation');
        }, 300);
    }
}
