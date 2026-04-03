/**
 * 卡牌管理器
 * 负责牌堆初始化、洗牌、发牌、回收等操作
 */

class CardManager {
    constructor() {
        this.deck = [];           // 牌堆
        this.discardPile = [];    // 弃牌堆
        this.removedCards = [];   // 已移除的牌（延长运营）
    }

    /**
     * 初始化牌堆
     */
    initDeck() {
        this.deck = [];
        this.discardPile = [];
        this.removedCards = [];

        // 添加站点牌
        STATIONS_DATA.forEach(station => {
            this.deck.push({
                id: station.id,
                type: CardType.STATION,
                name: station.name,
                lines: [...station.lines],
                isStation: true
            });
        });

        // 添加折返牌
        SPECIAL_CARDS.reverse.forEach(card => {
            this.deck.push({
                id: card.id,
                type: CardType.REVERSE,
                name: card.name,
                icon: card.icon,
                line: card.line,
                lines: [card.line],
                isSpecial: true
            });
        });

        // 添加补票牌
        SPECIAL_CARDS.drawTwo.forEach(card => {
            this.deck.push({
                id: card.id,
                type: CardType.DRAW_TWO,
                name: card.name,
                icon: card.icon,
                line: card.line,
                lines: [card.line],
                isSpecial: true
            });
        });

        // 添加瞬移牌
        SPECIAL_CARDS.wild.forEach(card => {
            this.deck.push({
                id: card.id,
                type: CardType.WILD,
                name: card.name,
                icon: card.icon,
                lines: [1, 2, 3, 4, 5, 6],  // 万能牌可接任意线路
                isWild: true,
                isSpecial: true
            });
        });

        // 添加延长运营牌
        SPECIAL_CARDS.wildDrawFour.forEach(card => {
            this.deck.push({
                id: card.id,
                type: CardType.WILD_DRAW_FOUR,
                name: card.name,
                icon: card.icon,
                lines: [1, 2, 3, 4, 5, 6],  // 万能牌可接任意线路
                isWild: true,
                isSpecial: true
            });
        });

        // 洗牌
        this.shuffle();

        console.log(`[CardManager] 牌堆初始化完成，共 ${this.deck.length} 张牌`);
    }

    /**
     * Fisher-Yates 洗牌算法
     */
    shuffle() {
        for (let i = this.deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
    }

    /**
     * 发牌
     * @param {number} count - 发牌数量
     * @returns {Array} 发出的牌
     */
    deal(count) {
        const cards = [];
        for (let i = 0; i < count; i++) {
            if (this.deck.length === 0) {
                this.reshuffleDiscardPile();
            }
            if (this.deck.length > 0) {
                cards.push(this.deck.pop());
            }
        }
        return cards;
    }

    /**
     * 摸一张牌
     * @returns {Object|null} 摸到的牌
     */
    drawCard() {
        if (this.deck.length === 0) {
            this.reshuffleDiscardPile();
        }
        return this.deck.length > 0 ? this.deck.pop() : null;
    }

    /**
     * 将弃牌堆洗入牌堆
     */
    reshuffleDiscardPile() {
        if (this.discardPile.length <= 1) return;

        // 保留顶牌
        const topCard = this.discardPile.pop();
        
        // 将其余牌洗入牌堆
        this.deck = [...this.discardPile];
        this.discardPile = [topCard];
        this.shuffle();

        console.log(`[CardManager] 弃牌堆洗入牌堆，当前牌堆 ${this.deck.length} 张`);
    }

    /**
     * 将牌回收到牌堆
     * 规则：随机插入，但避开最上面8张
     * @param {Object} card - 要回收的牌
     */
    returnCard(card) {
        // 延长运营牌使用后移除，不回收
        if (card.type === CardType.WILD_DRAW_FOUR) {
            this.removedCards.push(card);
            console.log(`[CardManager] 延长运营牌已移除，不再回收`);
            return;
        }

        // 计算可插入的位置范围（避开最上面8张）
        const minPosition = 0;
        const maxPosition = Math.max(0, this.deck.length - 8);
        
        // 随机选择插入位置
        const insertPosition = Math.floor(Math.random() * (maxPosition - minPosition + 1)) + minPosition;
        
        // 插入牌
        this.deck.splice(insertPosition, 0, card);
        
        console.log(`[CardManager] 牌 ${card.name} 回收到牌堆位置 ${insertPosition}`);
    }

    /**
     * 获取牌堆顶牌（不移除）
     * @returns {Object|null}
     */
    peekTopCard() {
        return this.deck.length > 0 ? this.deck[this.deck.length - 1] : null;
    }

    /**
     * 翻开起始牌
     * @returns {Object} 起始牌
     */
    flipStartCard() {
        let startCard = this.drawCard();
        
        // 如果起始牌是特殊牌，重新抽取直到是站点牌
        while (startCard && startCard.isSpecial) {
            this.deck.unshift(startCard);  // 放回牌堆底部
            this.shuffle();
            startCard = this.drawCard();
        }
        
        this.discardPile.push(startCard);
        return startCard;
    }

    /**
     * 出牌到弃牌堆
     * @param {Object} card - 打出的牌
     */
    playCard(card) {
        this.discardPile.push(card);
    }

    /**
     * 获取弃牌堆顶牌
     * @returns {Object|null}
     */
    getTopCard() {
        return this.discardPile.length > 0 ? this.discardPile[this.discardPile.length - 1] : null;
    }

    /**
     * 获取牌堆剩余数量
     * @returns {number}
     */
    getDeckCount() {
        return this.deck.length;
    }

    /**
     * 获取弃牌堆数量
     * @returns {number}
     */
    getDiscardCount() {
        return this.discardPile.length;
    }
}
