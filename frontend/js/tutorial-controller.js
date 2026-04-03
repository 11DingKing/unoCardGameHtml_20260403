/**
 * 教程控制器
 * 管理新手引导流程
 */

class TutorialController {
    constructor(ui) {
        this.ui = ui;
        this.currentStep = 0;
        this.isActive = false;
        
        // 教程步骤定义 - 简化版
        this.steps = [
            {
                target: '.player-hand',
                title: '👆 出牌',
                message: '发光的牌可以出，点击即可。没有可出的牌就摸牌。',
                position: 'top'
            },
            {
                target: '#discard-pile',
                title: '🎯 接牌规则',
                message: '出与弃牌堆顶牌相同线路的牌即可。特殊牌悬停可查看效果。',
                position: 'bottom'
            },
            {
                target: '#uno-btn',
                title: '📢 UNO',
                message: '剩2张牌时，出牌前点这里喊"我要下车了"，否则罚摸2张！',
                position: 'top'
            },
            {
                target: '.game-controls',
                title: '💡 小贴士',
                message: '按H获取出牌提示，ESC暂停游戏。新手建议开启简化模式！',
                position: 'bottom'
            }
        ];

        this.onComplete = null;
    }

    /**
     * 开始教程
     */
    start() {
        this.currentStep = 0;
        this.isActive = true;
        this.showStep();
        console.log('[Tutorial] 教程开始');
    }

    /**
     * 显示当前步骤
     */
    showStep() {
        if (this.currentStep >= this.steps.length) {
            this.complete();
            return;
        }

        const step = this.steps[this.currentStep];
        this.ui.showTutorialStep(step, this.currentStep + 1, this.steps.length);
    }

    /**
     * 下一步
     */
    next() {
        this.currentStep++;
        this.showStep();
    }

    /**
     * 上一步
     */
    prev() {
        if (this.currentStep > 0) {
            this.currentStep--;
            this.showStep();
        }
    }

    /**
     * 跳过教程
     */
    skip() {
        console.log('[Tutorial] 教程跳过');
        this.isActive = false;
        this.ui.hideTutorialOverlay();
        if (this.onComplete) {
            this.onComplete(false);
        }
    }

    /**
     * 完成教程
     */
    complete() {
        console.log('[Tutorial] 教程完成');
        this.isActive = false;
        this.ui.hideTutorialOverlay();
        this.ui.showMessage('🎉 教程完成！祝你游戏愉快！', 'success');
        if (this.onComplete) {
            this.onComplete(true);
        }
    }

    /**
     * 检查教程是否激活
     */
    isRunning() {
        return this.isActive;
    }
}
