/**
 * 时间系统
 * 管理游戏内时间、交路状态、运营时间
 * 支持简化模式
 */

class TimeSystem {
    constructor(simplifiedMode = false) {
        this.hours = 6;
        this.minutes = 30;
        this.isRunning = false;
        this.intervalId = null;
        this.extendedTime = false;
        this.isSmallLoop = false;
        this.roundCount = 0;
        this.simplifiedMode = simplifiedMode;
        
        this.onTimeUpdate = null;
        this.onGameEnd = null;
    }

    /**
     * 设置简化模式
     * @param {boolean} enabled - 是否启用
     */
    setSimplifiedMode(enabled) {
        this.simplifiedMode = enabled;
        console.log(`[TimeSystem] 简化模式: ${enabled ? '开启' : '关闭'}`);
    }

    /**
     * 开始计时
     */
    start() {
        if (this.isRunning) return;
        
        // 简化模式下不启动计时
        if (this.simplifiedMode) {
            console.log('[TimeSystem] 简化模式，时间系统已禁用');
            // 仍然触发一次时间更新以显示初始状态
            if (this.onTimeUpdate) {
                this.onTimeUpdate(this.getTimeString(), false);
            }
            return;
        }
        
        this.isRunning = true;
        this.intervalId = setInterval(() => {
            this.tick();
        }, 1000);
        
        console.log(`[TimeSystem] 计时开始: ${this.getTimeString()}`);
    }

    /**
     * 暂停计时
     */
    pause() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        
        console.log(`[TimeSystem] 计时暂停: ${this.getTimeString()}`);
    }

    /**
     * 恢复计时
     */
    resume() {
        if (this.simplifiedMode) return;
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.intervalId = setInterval(() => {
            this.tick();
        }, 1000);
        
        console.log(`[TimeSystem] 计时恢复: ${this.getTimeString()}`);
    }

    /**
     * 停止计时并重置
     */
    stop() {
        this.pause();
        this.hours = 6;
        this.minutes = 30;
        this.extendedTime = false;
        this.isSmallLoop = false;
        this.roundCount = 0;
    }

    /**
     * 时间流逝
     */
    tick() {
        this.minutes++;
        if (this.minutes >= 60) {
            this.minutes = 0;
            this.hours++;
        }

        this.updateLoopStatus();

        if (this.onTimeUpdate) {
            this.onTimeUpdate(this.getTimeString(), this.isSmallLoop);
        }

        if (this.isGameOver()) {
            this.pause();
            if (this.onGameEnd) {
                this.onGameEnd('timeout');
            }
        }
    }

    /**
     * 更新交路状态
     */
    updateLoopStatus() {
        const inMixedPeriod = this.hours >= 12 && this.hours < 21;
        if (!inMixedPeriod) {
            this.isSmallLoop = false;
        }
    }

    /**
     * 回合结束时切换交路
     */
    onRoundEnd() {
        if (this.simplifiedMode) return;
        
        this.roundCount++;
        const inMixedPeriod = this.hours >= 12 && this.hours < 21;
        if (inMixedPeriod) {
            this.isSmallLoop = !this.isSmallLoop;
            console.log(`[TimeSystem] 交路切换: ${this.isSmallLoop ? '小交路' : '大交路'}`);
        } else {
            this.isSmallLoop = false;
        }
    }

    /**
     * 延长运营时间
     */
    extendOperatingTime() {
        this.extendedTime = true;
        console.log(`[TimeSystem] 运营时间延长至 24:00`);
    }

    /**
     * 获取结束时间
     */
    getEndHour() {
        return this.extendedTime ? 24 : 23;
    }

    /**
     * 检查游戏是否超时结束
     */
    isGameOver() {
        // 简化模式下永不超时
        if (this.simplifiedMode) return false;
        return this.hours >= this.getEndHour();
    }

    /**
     * 检查是否在小交路时段
     */
    isInSmallLoopPeriod() {
        if (this.simplifiedMode) return false;
        return this.hours >= 12 && this.hours < 21;
    }

    /**
     * 检查湘潭段是否停运
     */
    isXiangtanClosed() {
        if (this.simplifiedMode) return false;
        return this.hours >= 21;
    }

    /**
     * 获取当前时间字符串
     */
    getTimeString() {
        if (this.simplifiedMode) return '--:--';
        const h = this.hours.toString().padStart(2, '0');
        const m = this.minutes.toString().padStart(2, '0');
        return `${h}:${m}`;
    }

    getCurrentHour() {
        return this.hours;
    }

    getLoopStatusText() {
        if (this.simplifiedMode) return '简化模式';
        if (!this.isInSmallLoopPeriod()) return '大交路';
        return this.isSmallLoop ? '小交路' : '大交路';
    }

    getOperatingStatus() {
        return {
            time: this.getTimeString(),
            isSmallLoop: this.isSmallLoop,
            isXiangtanClosed: this.isXiangtanClosed(),
            endTime: this.extendedTime ? '24:00' : '23:00',
            loopStatus: this.getLoopStatusText(),
            simplifiedMode: this.simplifiedMode
        };
    }
}
