/**
 * 主入口文件
 * 初始化游戏并绑定事件
 */

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚇 长沙轨道 UNO 游戏加载完成');

    // 初始化设置管理器
    const settingsManager = new SettingsManager();

    // 初始化 UI 控制器
    const uiController = new UIController();

    // 初始化教程控制器
    const tutorialController = new TutorialController(uiController);

    let gameEngine = null;

    // 更新设置UI
    uiController.updateSettingsUI(settingsManager.getAll());

    // 初始化音效设置
    soundManager.setEnabled(settingsManager.get('soundEnabled'));

    // 开始按钮点击事件
    document.getElementById('start-btn').addEventListener('click', () => {
        startGame();
    });

    // 设置按钮
    const settingsBtn = document.getElementById('settings-btn');
    if (settingsBtn) {
        settingsBtn.addEventListener('click', () => {
            uiController.showSettingsModal();
        });
    }

    // 教程按钮
    const tutorialBtn = document.getElementById('tutorial-btn');
    if (tutorialBtn) {
        tutorialBtn.addEventListener('click', () => {
            startTutorial();
        });
    }

    // 设置变更回调
    uiController.onSettingsChange = (newSettings) => {
        settingsManager.setAll(newSettings);
        soundManager.setEnabled(newSettings.soundEnabled);
        console.log('[Main] 设置已更新:', newSettings);
    };

    // 重新开始按钮
    document.getElementById('restart-btn').addEventListener('click', () => {
        uiController.showScreen('startMenu');
    });

    // 游戏控制回调
    uiController.onPause = () => {
        if (gameEngine) gameEngine.pause();
    };

    uiController.onResume = () => {
        if (gameEngine) gameEngine.resume();
    };

    uiController.onQuit = () => {
        if (gameEngine) gameEngine.quit();
    };

    uiController.onHint = () => {
        if (gameEngine) gameEngine.showHint();
    };

    // 教程按钮事件
    const tutorialSkipBtn = document.getElementById('tutorial-skip-btn');
    const tutorialNextBtn = document.getElementById('tutorial-next-btn');
    const skipTutorialBtn = document.getElementById('skip-tutorial-btn');
    const startTutorialBtn = document.getElementById('start-tutorial-btn');

    if (tutorialSkipBtn) {
        tutorialSkipBtn.addEventListener('click', () => {
            tutorialController.skip();
        });
    }

    if (tutorialNextBtn) {
        tutorialNextBtn.addEventListener('click', () => {
            tutorialController.next();
        });
    }

    if (skipTutorialBtn) {
        skipTutorialBtn.addEventListener('click', () => {
            uiController.hideTutorialPrompt();
            settingsManager.markTutorialComplete();
            // 跳过教程后留在主菜单，让用户自己选择开始游戏或调整设置
        });
    }

    if (startTutorialBtn) {
        startTutorialBtn.addEventListener('click', () => {
            uiController.hideTutorialPrompt();
            settingsManager.markTutorialComplete();
            startTutorial();
        });
    }

    // 教程完成回调
    tutorialController.onComplete = (completed) => {
        if (completed) {
            settingsManager.markTutorialComplete();
        }
    };

    // 键盘快捷键
    document.addEventListener('keydown', (e) => {
        // ESC - 暂停/关闭弹窗
        if (e.key === 'Escape') {
            if (gameEngine && gameEngine.isGameRunning) {
                if (gameEngine.isPaused) {
                    gameEngine.resume();
                } else {
                    gameEngine.pause();
                }
            }
            // 关闭设置弹窗
            uiController.hideSettingsModal();
            uiController.hideConfirmDialog();
            return;
        }

        // 空格 - 恢复游戏
        if (e.key === ' ') {
            if (gameEngine && gameEngine.isPaused) {
                e.preventDefault();
                gameEngine.resume();
            }
            return;
        }

        // 游戏进行中的快捷键
        if (!gameEngine || !gameEngine.isGameRunning || gameEngine.isPaused) return;

        switch (e.key.toLowerCase()) {
            case 'd':
                // 摸牌
                if (gameEngine.isPlayerTurn) {
                    gameEngine.handlePlayerDraw();
                }
                break;
            case 'u':
                // 喊 UNO
                if (gameEngine.isPlayerTurn) {
                    gameEngine.handlePlayerUno();
                }
                break;
            case 'h':
                // 提示
                gameEngine.showHint();
                break;
        }
    });

    // 防止页面刷新丢失游戏
    window.addEventListener('beforeunload', (e) => {
        if (gameEngine && gameEngine.isGameRunning) {
            e.preventDefault();
            e.returnValue = '游戏正在进行中，确定要离开吗？';
        }
    });

    /**
     * 开始游戏
     */
    function startGame() {
        const playerCount = uiController.getSelectedPlayerCount();
        const settings = settingsManager.getAll();
        const speedConfig = settingsManager.getSpeedConfig();

        console.log(`[Main] 开始游戏，${playerCount} 名玩家，设置:`, settings);

        // 创建游戏引擎
        gameEngine = new GameEngine(playerCount, uiController, {
            difficulty: settings.difficulty,
            speed: settings.speed,
            simplifiedMode: settings.simplifiedMode,
            speedConfig: speedConfig
        });

        gameEngine.init();
        gameEngine.start();
    }

    /**
     * 开始教程
     */
    function startTutorial() {
        const playerCount = uiController.getSelectedPlayerCount();
        const settings = settingsManager.getAll();
        const speedConfig = settingsManager.getSpeedConfig();

        // 创建游戏引擎（用于教程演示）
        gameEngine = new GameEngine(playerCount, uiController, {
            difficulty: 'easy',
            speed: 'slow',
            simplifiedMode: true,
            speedConfig: { thinkingMin: 2000, thinkingMax: 3000 }
        });

        gameEngine.init();
        gameEngine.start();

        // 延迟启动教程，等待游戏界面渲染
        setTimeout(() => {
            tutorialController.start();
        }, 500);
    }

    // 首次进入检查是否显示教程
    if (settingsManager.shouldShowTutorial()) {
        uiController.showTutorialPrompt();
    }
});
