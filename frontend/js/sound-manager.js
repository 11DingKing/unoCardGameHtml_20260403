/**
 * 音效管理器
 * 管理游戏音效的播放
 */

class SoundManager {
    constructor() {
        this.enabled = true;
        this.sounds = {};
        this.audioContext = null;
        
        // 初始化音频上下文
        this.initAudioContext();
    }

    /**
     * 初始化音频上下文
     */
    initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('[SoundManager] 无法创建音频上下文:', e);
        }
    }

    /**
     * 设置音效开关
     * @param {boolean} enabled - 是否启用
     */
    setEnabled(enabled) {
        this.enabled = enabled;
        console.log(`[SoundManager] 音效: ${enabled ? '开启' : '关闭'}`);
    }

    /**
     * 播放简单的提示音
     * @param {string} type - 音效类型
     */
    play(type) {
        if (!this.enabled || !this.audioContext) return;

        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            // 根据类型设置不同的音效
            switch (type) {
                case 'card':
                    // 出牌音效 - 短促的点击声
                    oscillator.frequency.value = 800;
                    oscillator.type = 'sine';
                    gainNode.gain.value = 0.1;
                    oscillator.start();
                    oscillator.stop(this.audioContext.currentTime + 0.05);
                    break;
                    
                case 'draw':
                    // 摸牌音效 - 滑动声
                    oscillator.frequency.value = 400;
                    oscillator.type = 'triangle';
                    gainNode.gain.value = 0.08;
                    oscillator.start();
                    oscillator.stop(this.audioContext.currentTime + 0.1);
                    break;
                    
                case 'uno':
                    // UNO音效 - 提示音
                    oscillator.frequency.value = 600;
                    oscillator.type = 'square';
                    gainNode.gain.value = 0.1;
                    oscillator.start();
                    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
                    oscillator.stop(this.audioContext.currentTime + 0.3);
                    break;
                    
                case 'win':
                    // 胜利音效 - 上升音阶
                    this.playWinSound();
                    break;
                    
                case 'lose':
                    // 失败音效 - 下降音
                    oscillator.frequency.value = 300;
                    oscillator.type = 'sawtooth';
                    gainNode.gain.value = 0.08;
                    oscillator.start();
                    oscillator.frequency.exponentialRampToValueAtTime(150, this.audioContext.currentTime + 0.5);
                    oscillator.stop(this.audioContext.currentTime + 0.5);
                    break;
                    
                case 'click':
                    // 点击音效
                    oscillator.frequency.value = 1000;
                    oscillator.type = 'sine';
                    gainNode.gain.value = 0.05;
                    oscillator.start();
                    oscillator.stop(this.audioContext.currentTime + 0.03);
                    break;
                    
                case 'error':
                    // 错误音效
                    oscillator.frequency.value = 200;
                    oscillator.type = 'square';
                    gainNode.gain.value = 0.1;
                    oscillator.start();
                    oscillator.stop(this.audioContext.currentTime + 0.15);
                    break;
                    
                default:
                    oscillator.frequency.value = 440;
                    oscillator.type = 'sine';
                    gainNode.gain.value = 0.1;
                    oscillator.start();
                    oscillator.stop(this.audioContext.currentTime + 0.1);
            }
        } catch (e) {
            // 静默失败，不影响游戏
        }
    }

    /**
     * 播放胜利音效
     */
    playWinSound() {
        if (!this.enabled || !this.audioContext) return;

        const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
        notes.forEach((freq, i) => {
            setTimeout(() => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                osc.frequency.value = freq;
                osc.type = 'sine';
                gain.gain.value = 0.1;
                osc.start();
                gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
                osc.stop(this.audioContext.currentTime + 0.2);
            }, i * 100);
        });
    }

    /**
     * 恢复音频上下文（用于用户交互后）
     */
    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
}

// 全局音效管理器实例
const soundManager = new SoundManager();
