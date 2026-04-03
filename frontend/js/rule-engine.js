/**
 * 规则引擎
 * 处理所有游戏规则判定
 * 支持简化模式
 */

class RuleEngine {
    constructor(timeSystem, simplifiedMode = false) {
        this.timeSystem = timeSystem;
        this.currentLine = null;  // 当前需要接的线路（瞬移牌指定）
        this.simplifiedMode = simplifiedMode;
    }

    /**
     * 设置简化模式
     * @param {boolean} enabled - 是否启用
     */
    setSimplifiedMode(enabled) {
        this.simplifiedMode = enabled;
        console.log(`[RuleEngine] 简化模式: ${enabled ? '开启' : '关闭'}`);
    }

    /**
     * 设置当前线路（瞬移牌使用后）
     * @param {number} line - 线路号
     */
    setCurrentLine(line) {
        this.currentLine = line;
        console.log(`[RuleEngine] 当前线路设置为: ${line}号线`);
    }

    /**
     * 清除当前线路限制
     */
    clearCurrentLine() {
        this.currentLine = null;
    }

    /**
     * 检查卡牌是否受时间限制
     * @param {Object} card - 卡牌
     * @returns {boolean} 是否被限制
     */
    isCardRestricted(card) {
        // 简化模式下所有牌都可用
        if (this.simplifiedMode) return false;
        
        // 只有站点牌才受时间限制
        if (!card.isStation) return false;

        const cardId = card.id;

        // 小交路限制 (12:00-21:00 期间的小交路时段)
        if (this.timeSystem.isSmallLoop && SMALL_LOOP_RESTRICTED_IDS.includes(cardId)) {
            return true;
        }

        // 湘潭段限制 (21:00后)
        if (this.timeSystem.isXiangtanClosed() && XIANGTAN_RESTRICTED_IDS.includes(cardId)) {
            return true;
        }

        return false;
    }

    /**
     * 检查是否可以出牌
     * @param {Object} card - 要出的牌
     * @param {Object} topCard - 弃牌堆顶牌
     * @returns {Object} { canPlay: boolean, reason: string }
     */
    canPlayCard(card, topCard) {
        // 1. 检查时间限制
        if (this.isCardRestricted(card)) {
            return { 
                canPlay: false, 
                reason: this.getRestrictionReason(card) 
            };
        }

        // 2. 万能牌（瞬移、延长运营）始终可出
        if (card.isWild) {
            return { canPlay: true, reason: '' };
        }

        // 3. 检查线路匹配
        const cardLines = card.lines;
        let targetLines;

        // 如果有指定线路（瞬移牌效果），只能接该线路
        if (this.currentLine !== null) {
            targetLines = [this.currentLine];
        } else {
            targetLines = topCard.lines || [topCard.line];
        }

        const hasMatchingLine = cardLines.some(line => targetLines.includes(line));

        if (hasMatchingLine) {
            return { canPlay: true, reason: '' };
        } else {
            return { 
                canPlay: false, 
                reason: `需要接 ${targetLines.map(l => l + '号线').join('/')} 的牌` 
            };
        }
    }

    /**
     * 获取限制原因
     * @param {Object} card - 卡牌
     * @returns {string}
     */
    getRestrictionReason(card) {
        if (SMALL_LOOP_RESTRICTED_IDS.includes(card.id)) {
            return '小交路期间该站点不可用';
        }
        if (XIANGTAN_RESTRICTED_IDS.includes(card.id)) {
            return '湘潭段已停运';
        }
        return '该牌当前不可用';
    }

    /**
     * 获取玩家可出的牌
     * @param {Array} hand - 手牌
     * @param {Object} topCard - 弃牌堆顶牌
     * @returns {Array} 可出的牌列表
     */
    getPlayableCards(hand, topCard) {
        return hand.filter(card => this.canPlayCard(card, topCard).canPlay);
    }

    /**
     * 应用卡牌效果
     * @param {Object} card - 打出的牌
     * @param {Object} gameState - 游戏状态
     * @returns {Object} 效果描述
     */
    applyCardEffect(card, gameState) {
        const effect = {
            type: card.type,
            drawCards: 0,
            reverseDirection: false,
            skipNext: false,
            selectLine: false,
            extendTime: false,
            message: ''
        };

        switch (card.type) {
            case CardType.REVERSE:
                effect.reverseDirection = true;
                effect.message = '🔄 折返！出牌顺序反转';
                break;

            case CardType.DRAW_TWO:
                effect.drawCards = 2;
                effect.skipNext = true;
                effect.message = '🎫 补票！下家 +2 张牌';
                break;

            case CardType.WILD:
                effect.selectLine = true;
                effect.message = '🚀 瞬移！选择一条线路';
                break;

            case CardType.WILD_DRAW_FOUR:
                effect.drawCards = 4;
                effect.skipNext = true;
                effect.selectLine = true;
                effect.extendTime = true;
                effect.message = '🌙 延长运营！下家 +4，运营延长至24:00';
                break;

            default:
                // 普通站点牌，清除线路限制
                this.clearCurrentLine();
                effect.message = `出牌: ${card.name}`;
        }

        return effect;
    }

    /**
     * 检查 UNO 喊牌
     * @param {Object} player - 玩家
     * @returns {boolean} 是否需要喊 UNO
     */
    shouldCallUno(player) {
        return player.hand.length === 1;
    }

    /**
     * 检查是否忘记喊 UNO
     * @param {Object} player - 玩家
     * @returns {boolean}
     */
    forgotUno(player) {
        return player.hand.length === 1 && !player.calledUno;
    }

    /**
     * 获取当前受限制的牌ID列表
     * @returns {Array}
     */
    getRestrictedCardIds() {
        // 简化模式下无限制
        if (this.simplifiedMode) return [];
        
        const restricted = [];

        // 小交路限制
        if (this.timeSystem.isSmallLoop) {
            restricted.push(...SMALL_LOOP_RESTRICTED_IDS);
        }

        // 湘潭段限制
        if (this.timeSystem.isXiangtanClosed()) {
            restricted.push(...XIANGTAN_RESTRICTED_IDS);
        }

        return restricted;
    }

    /**
     * 获取可选择的线路列表
     * @returns {Array}
     */
    getAvailableLines() {
        return Object.keys(LINES_INFO).map(Number);
    }
}
