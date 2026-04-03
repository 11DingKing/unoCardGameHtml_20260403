/**
 * 设置管理器
 * 管理游戏设置的加载、保存和重置
 */

class SettingsManager {
    constructor() {
        this.STORAGE_KEY = 'changsha-metro-uno-settings';
        
        // 默认设置
        this.defaults = {
            difficulty: 'normal',      // easy | normal | hard
            speed: 'normal',           // slow | normal | fast
            simplifiedMode: false,     // 简化模式开关
            soundEnabled: true,        // 音效开关
            showTutorial: true         // 是否显示教程
        };

        // 速度配置映射
        this.speedConfig = {
            slow: { thinkingMin: 1600, thinkingMax: 3200, animationMultiplier: 1.5 },
            normal: { thinkingMin: 800, thinkingMax: 2000, animationMultiplier: 1.0 },
            fast: { thinkingMin: 200, thinkingMax: 600, animationMultiplier: 0.5 }
        };

        // 加载设置
        this.settings = this.load();
    }

    /**
     * 从 localStorage 加载设置
     * @returns {Object} 设置对象
     */
    load() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                // 合并默认值，确保新增的设置项有默认值
                return { ...this.defaults, ...parsed };
            }
        } catch (e) {
            console.warn('[SettingsManager] 加载设置失败:', e);
        }
        return { ...this.defaults };
    }

    /**
     * 保存设置到 localStorage
     */
    save() {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.settings));
            console.log('[SettingsManager] 设置已保存');
        } catch (e) {
            console.warn('[SettingsManager] 保存设置失败:', e);
        }
    }

    /**
     * 恢复默认设置
     */
    reset() {
        this.settings = { ...this.defaults };
        this.save();
        console.log('[SettingsManager] 设置已重置为默认值');
    }

    /**
     * 获取设置项
     * @param {string} key - 设置键名
     * @returns {*} 设置值
     */
    get(key) {
        return this.settings[key] !== undefined ? this.settings[key] : this.defaults[key];
    }

    /**
     * 设置并保存
     * @param {string} key - 设置键名
     * @param {*} value - 设置值
     */
    set(key, value) {
        this.settings[key] = value;
        this.save();
    }

    /**
     * 获取所有设置
     * @returns {Object} 所有设置
     */
    getAll() {
        return { ...this.settings };
    }

    /**
     * 批量设置
     * @param {Object} settings - 设置对象
     */
    setAll(settings) {
        this.settings = { ...this.settings, ...settings };
        this.save();
    }

    /**
     * 获取当前速度配置
     * @returns {Object} 速度配置
     */
    getSpeedConfig() {
        const speed = this.get('speed');
        return this.speedConfig[speed] || this.speedConfig.normal;
    }

    /**
     * 标记教程已完成
     */
    markTutorialComplete() {
        this.set('showTutorial', false);
    }

    /**
     * 检查是否需要显示教程
     * @returns {boolean}
     */
    shouldShowTutorial() {
        return this.get('showTutorial');
    }
}
