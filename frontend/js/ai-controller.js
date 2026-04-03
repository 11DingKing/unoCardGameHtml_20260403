/**
 * AI 控制器
 * 电脑玩家决策逻辑，支持多难度
 */

/**
 * 简单策略 - 随机出牌
 */
class EasyStrategy {
    select(playableCards, hand, topCard) {
        if (playableCards.length === 0) return null;
        // 随机选择一张可出的牌
        return playableCards[Math.floor(Math.random() * playableCards.length)];
    }

    selectLine(hand) {
        // 随机选择线路
        const lines = [1, 2, 3, 4, 5, 6];
        return lines[Math.floor(Math.random() * lines.length)];
    }
}

/**
 * 普通策略 - 基础优先级
 */
class NormalStrategy {
    select(playableCards, hand, topCard) {
        if (playableCards.length === 0) return null;
        return this.sortByPriority(playableCards)[0];
    }

    sortByPriority(cards) {
        return cards.sort((a, b) => {
            // 万能牌优先级最低（保留）
            if (a.isWild && !b.isWild) return 1;
            if (!a.isWild && b.isWild) return -1;

            // 延长运营牌优先级最低
            if (a.type === CardType.WILD_DRAW_FOUR) return 1;
            if (b.type === CardType.WILD_DRAW_FOUR) return -1;

            // 特殊牌（折返、补票）优先级中等
            if (a.isSpecial && !b.isSpecial) return 1;
            if (!a.isSpecial && b.isSpecial) return -1;

            // 普通站点牌中，优先出单线路的
            if (a.isStation && b.isStation) {
                if (a.lines.length !== b.lines.length) {
                    return a.lines.length - b.lines.length;
                }
            }

            return 0;
        });
    }

    selectLine(hand) {
        // 选择手牌中最多的线路
        const lineCount = {};
        hand.forEach(card => {
            if (card.lines) {
                card.lines.forEach(line => {
                    lineCount[line] = (lineCount[line] || 0) + 1;
                });
            }
        });

        let maxLine = 1;
        let maxCount = 0;
        Object.entries(lineCount).forEach(([line, count]) => {
            if (count > maxCount) {
                maxCount = count;
                maxLine = parseInt(line);
            }
        });

        return maxLine;
    }
}

/**
 * 困难策略 - 优先特殊牌 + 记忆玩家手牌
 */
class HardStrategy {
    constructor() {
        this.playerCardMemory = new Map(); // 记忆玩家摸过的牌
    }

    select(playableCards, hand, topCard) {
        if (playableCards.length === 0) return null;
        return this.sortByPriority(playableCards, hand)[0];
    }

    sortByPriority(cards, hand) {
        return cards.sort((a, b) => {
            // 困难模式：优先出特殊牌（与普通模式相反）
            // 补票牌优先级最高
            if (a.type === CardType.DRAW_TWO && b.type !== CardType.DRAW_TWO) return -1;
            if (b.type === CardType.DRAW_TWO && a.type !== CardType.DRAW_TWO) return 1;

            // 折返牌次之
            if (a.type === CardType.REVERSE && b.type !== CardType.REVERSE) return -1;
            if (b.type === CardType.REVERSE && a.type !== CardType.REVERSE) return 1;

            // 延长运营在手牌少于3张时使用
            if (hand.length <= 3) {
                if (a.type === CardType.WILD_DRAW_FOUR) return -1;
                if (b.type === CardType.WILD_DRAW_FOUR) return 1;
            }

            // 瞬移牌保留到关键时刻
            if (a.isWild && !b.isWild) return 1;
            if (!a.isWild && b.isWild) return -1;

            // 优先出换乘站（多线路），保留单线路牌
            if (a.isStation && b.isStation) {
                if (a.lines.length !== b.lines.length) {
                    return b.lines.length - a.lines.length;
                }
            }

            return 0;
        });
    }

    selectLine(hand) {
        // 选择玩家可能没有的线路（基于记忆）
        const lineCount = {};
        hand.forEach(card => {
            if (card.lines) {
                card.lines.forEach(line => {
                    lineCount[line] = (lineCount[line] || 0) + 1;
                });
            }
        });

        // 如果有记忆信息，选择玩家可能缺少的线路
        // 否则选择自己手牌最多的线路
        let maxLine = 1;
        let maxCount = 0;
        Object.entries(lineCount).forEach(([line, count]) => {
            if (count > maxCount) {
                maxCount = count;
                maxLine = parseInt(line);
            }
        });

        return maxLine;
    }

    // 记录玩家摸牌（用于记忆）
    recordPlayerDraw(playerId, card) {
        if (!this.playerCardMemory.has(playerId)) {
            this.playerCardMemory.set(playerId, []);
        }
        this.playerCardMemory.get(playerId).push(card);
    }

    // 重置记忆
    resetMemory() {
        this.playerCardMemory.clear();
    }
}

class AIController {
    constructor(ruleEngine, difficulty = 'normal', speedConfig = null) {
        this.ruleEngine = ruleEngine;
        this.difficulty = difficulty;
        
        // 速度配置
        this.speedConfig = speedConfig || { thinkingMin: 800, thinkingMax: 2000 };
        
        // 策略实例
        this.strategies = {
            easy: new EasyStrategy(),
            normal: new NormalStrategy(),
            hard: new HardStrategy()
        };
    }

    /**
     * 设置难度
     * @param {string} difficulty - easy | normal | hard
     */
    setDifficulty(difficulty) {
        this.difficulty = difficulty;
        console.log(`[AI] 难度设置为: ${difficulty}`);
    }

    /**
     * 设置速度配置
     * @param {Object} config - 速度配置
     */
    setSpeedConfig(config) {
        this.speedConfig = config;
    }

    /**
     * 获取随机思考延迟
     * @returns {number}
     */
    getThinkingDelay() {
        const { thinkingMin, thinkingMax } = this.speedConfig;
        return Math.floor(Math.random() * (thinkingMax - thinkingMin) + thinkingMin);
    }

    /**
     * AI 选择要出的牌
     * @param {Array} hand - 手牌
     * @param {Object} topCard - 弃牌堆顶牌
     * @returns {Object|null} 选择的牌，null 表示无牌可出
     */
    selectCard(hand, topCard) {
        const playableCards = this.ruleEngine.getPlayableCards(hand, topCard);
        const strategy = this.strategies[this.difficulty] || this.strategies.normal;
        return strategy.select(playableCards, hand, topCard);
    }

    /**
     * AI 选择线路（瞬移牌）
     * @param {Array} hand - 手牌
     * @returns {number} 选择的线路号
     */
    selectLine(hand) {
        const strategy = this.strategies[this.difficulty] || this.strategies.normal;
        const line = strategy.selectLine(hand);
        console.log(`[AI] 选择线路: ${line}号线`);
        return line;
    }

    /**
     * AI 判断是否应该喊 UNO
     * @param {Array} hand - 手牌
     * @returns {boolean}
     */
    shouldCallUno(hand) {
        return hand.length === 2;
    }

    /**
     * AI 执行回合
     */
    async executeTurn(player, topCard, onPlay, onDraw, onSelectLine) {
        await this.delay(this.getThinkingDelay());

        const selectedCard = this.selectCard(player.hand, topCard);

        if (selectedCard) {
            const shouldUno = this.shouldCallUno(player.hand);
            await onPlay(selectedCard, shouldUno);

            if (selectedCard.isWild) {
                await this.delay(500);
                const line = this.selectLine(player.hand);
                await onSelectLine(line);
            }
        } else {
            await onDraw();
        }
    }

    /**
     * 重置困难模式记忆
     */
    resetHardMemory() {
        if (this.strategies.hard) {
            this.strategies.hard.resetMemory();
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
