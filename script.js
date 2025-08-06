// 게임 상태 관리
class GeckoSimulator {
    constructor() {
        this.gecko = {
            health: 100,
            happiness: 100,
            hunger: 0,
            energy: 100,
            isSleeping: false,
            lastFed: Date.now(),
            lastCleaned: Date.now(),
            lastPlayed: Date.now()
        };

        this.environment = {
            temperature: 24,
            humidity: 65,
            lighting: 'day',
            cleanliness: 100
        };

        this.gameTime = {
            day: 1,
            hour: 12,
            minute: 0
        };

        this.isGameRunning = true;
        this.gameSpeed = 1000; // 1초 = 1분 게임 시간

        this.initializeElements();
        this.bindEvents();
        this.startGameLoop();
    }

    initializeElements() {
        // UI 요소들 참조
        this.elements = {
            gecko: document.getElementById('gecko'),
            healthBar: document.getElementById('health-bar'),
            happinessBar: document.getElementById('happiness-bar'),
            hungerBar: document.getElementById('hunger-bar'),
            energyBar: document.getElementById('energy-bar'),
            healthValue: document.getElementById('health-value'),
            happinessValue: document.getElementById('happiness-value'),
            hungerValue: document.getElementById('hunger-value'),
            energyValue: document.getElementById('energy-value'),
            gameTime: document.getElementById('game-time'),
            temperature: document.getElementById('temperature'),
            humidity: document.getElementById('humidity'),
            lighting: document.getElementById('lighting'),
            notification: document.getElementById('notification'),
            feedModal: document.getElementById('feed-modal'),
            closeFeedModal: document.getElementById('close-feed-modal')
        };

        // 액션 버튼들
        this.actionButtons = {
            feed: document.getElementById('feed-btn'),
            water: document.getElementById('water-btn'),
            clean: document.getElementById('clean-btn'),
            play: document.getElementById('play-btn'),
            sleep: document.getElementById('sleep-btn'),
            health: document.getElementById('health-btn')
        };

        // 먹이 옵션들
        this.foodOptions = document.querySelectorAll('.food-option');
    }

    bindEvents() {
        // 액션 버튼 이벤트
        this.actionButtons.feed.addEventListener('click', () => this.showFeedModal());
        this.actionButtons.water.addEventListener('click', () => this.giveWater());
        this.actionButtons.clean.addEventListener('click', () => this.cleanHabitat());
        this.actionButtons.play.addEventListener('click', () => this.playWithGecko());
        this.actionButtons.sleep.addEventListener('click', () => this.toggleSleep());
        this.actionButtons.health.addEventListener('click', () => this.checkHealth());

        // 먹이 모달 이벤트
        this.elements.closeFeedModal.addEventListener('click', () => this.hideFeedModal());
        this.foodOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                const foodType = e.currentTarget.dataset.food;
                this.feedGecko(foodType);
                this.hideFeedModal();
            });
        });

        // 게코 클릭 이벤트
        this.elements.gecko.addEventListener('click', () => this.petGecko());

        // 모달 배경 클릭으로 닫기
        this.elements.feedModal.addEventListener('click', (e) => {
            if (e.target === this.elements.feedModal) {
                this.hideFeedModal();
            }
        });
    }

    // 게임 루프 시작
    startGameLoop() {
        setInterval(() => {
            if (this.isGameRunning) {
                this.updateGameTime();
                this.updateGeckoStats();
                this.updateEnvironment();
                this.updateUI();
                this.checkGameEvents();
            }
        }, this.gameSpeed);
    }

    // 게임 시간 업데이트
    updateGameTime() {
        this.gameTime.minute += 1;
        if (this.gameTime.minute >= 60) {
            this.gameTime.minute = 0;
            this.gameTime.hour += 1;
            if (this.gameTime.hour >= 24) {
                this.gameTime.hour = 0;
                this.gameTime.day += 1;
            }
        }
    }

    // 게코 상태 업데이트
    updateGeckoStats() {
        const now = Date.now();
        const timeSinceLastFed = (now - this.gecko.lastFed) / 60000; // 분 단위
        const timeSinceLastCleaned = (now - this.gecko.lastCleaned) / 60000;
        const timeSinceLastPlayed = (now - this.gecko.lastPlayed) / 60000;

        // 배고픔 증가
        if (!this.gecko.isSleeping) {
            this.gecko.hunger = Math.min(100, this.gecko.hunger + 0.5);
        }

        // 에너지 변화
        if (this.gecko.isSleeping) {
            this.gecko.energy = Math.min(100, this.gecko.energy + 2);
        } else {
            this.gecko.energy = Math.max(0, this.gecko.energy - 0.3);
        }

        // 행복도 변화
        if (this.gecko.hunger > 80) {
            this.gecko.happiness = Math.max(0, this.gecko.happiness - 1);
        }
        if (this.environment.cleanliness < 30) {
            this.gecko.happiness = Math.max(0, this.gecko.happiness - 0.5);
        }
        if (timeSinceLastPlayed > 120) { // 2시간 이상 안 놀아줬을 때
            this.gecko.happiness = Math.max(0, this.gecko.happiness - 0.3);
        }

        // 건강 변화
        if (this.gecko.hunger > 90 || this.gecko.happiness < 20 || this.gecko.energy < 10) {
            this.gecko.health = Math.max(0, this.gecko.health - 0.5);
        } else if (this.gecko.hunger < 30 && this.gecko.happiness > 70 && this.gecko.energy > 50) {
            this.gecko.health = Math.min(100, this.gecko.health + 0.1);
        }

        // 환경 청결도 감소
        this.environment.cleanliness = Math.max(0, this.environment.cleanliness - 0.2);
    }

    // 환경 업데이트
    updateEnvironment() {
        // 낮/밤 사이클
        if (this.gameTime.hour >= 6 && this.gameTime.hour < 20) {
            this.environment.lighting = 'day';
            this.environment.temperature = 24 + Math.random() * 4; // 24-28도
        } else {
            this.environment.lighting = 'night';
            this.environment.temperature = 20 + Math.random() * 3; // 20-23도
        }

        // 습도 변화
        this.environment.humidity = 60 + Math.random() * 20; // 60-80%
    }

    // UI 업데이트
    updateUI() {
        // 상태 바 업데이트
        this.elements.healthBar.style.width = `${this.gecko.health}%`;
        this.elements.happinessBar.style.width = `${this.gecko.happiness}%`;
        this.elements.hungerBar.style.width = `${this.gecko.hunger}%`;
        this.elements.energyBar.style.width = `${this.gecko.energy}%`;

        // 상태 값 텍스트 업데이트
        this.elements.healthValue.textContent = `${Math.round(this.gecko.health)}%`;
        this.elements.happinessValue.textContent = `${Math.round(this.gecko.happiness)}%`;
        this.elements.hungerValue.textContent = `${Math.round(this.gecko.hunger)}%`;
        this.elements.energyValue.textContent = `${Math.round(this.gecko.energy)}%`;

        // 게임 시간 업데이트
        const timeString = `Day ${this.gameTime.day} - ${String(this.gameTime.hour).padStart(2, '0')}:${String(this.gameTime.minute).padStart(2, '0')}`;
        this.elements.gameTime.textContent = timeString;

        // 환경 정보 업데이트
        this.elements.temperature.textContent = `${Math.round(this.environment.temperature)}°C`;
        this.elements.humidity.textContent = `${Math.round(this.environment.humidity)}%`;
        this.elements.lighting.textContent = this.environment.lighting === 'day' ? 'Day' : 'Night';

        // 게코 상태에 따른 시각적 변화
        this.updateGeckoAppearance();
        this.updateButtonStates();
    }

    // 게코 외관 업데이트
    updateGeckoAppearance() {
        this.elements.gecko.classList.remove('happy', 'sleeping', 'hungry');

        if (this.gecko.isSleeping) {
            this.elements.gecko.classList.add('sleeping');
        } else if (this.gecko.happiness > 80) {
            this.elements.gecko.classList.add('happy');
        } else if (this.gecko.hunger > 70) {
            this.elements.gecko.classList.add('hungry');
        }
    }

    // 버튼 상태 업데이트
    updateButtonStates() {
        // 잠자는 중일 때 일부 버튼 비활성화
        const buttonsToDisable = this.gecko.isSleeping ? 
            [this.actionButtons.feed, this.actionButtons.play] : [];

        Object.values(this.actionButtons).forEach(btn => {
            btn.classList.remove('disabled');
        });

        buttonsToDisable.forEach(btn => {
            btn.classList.add('disabled');
        });
    }

    // 게임 이벤트 체크
    checkGameEvents() {
        // 위험한 상태 알림
        if (this.gecko.health < 20) {
            this.showNotification('게코의 건강이 위험합니다! 즉시 돌봐주세요.', 'error');
        } else if (this.gecko.hunger > 80) {
            this.showNotification('게코가 매우 배고파합니다.', 'warning');
        } else if (this.gecko.energy < 20 && !this.gecko.isSleeping) {
            this.showNotification('게코가 피곤해합니다. 재워주세요.', 'warning');
        } else if (this.environment.cleanliness < 30) {
            this.showNotification('서식지가 더러워졌습니다. 청소가 필요해요.', 'warning');
        }
    }

    // 액션 메서드들
    showFeedModal() {
        if (this.gecko.isSleeping) {
            this.showNotification('게코가 자고 있어서 먹이를 줄 수 없습니다.', 'warning');
            return;
        }
        this.elements.feedModal.classList.add('show');
    }

    hideFeedModal() {
        this.elements.feedModal.classList.remove('show');
    }

    feedGecko(foodType) {
        if (this.gecko.isSleeping) return;

        let hungerReduction = 0;
        let happinessBoost = 0;
        let message = '';

        switch (foodType) {
            case 'fruit':
                hungerReduction = 25;
                happinessBoost = 10;
                message = '게코가 과일을 맛있게 먹었습니다! 🍎';
                break;
            case 'cricket':
                hungerReduction = 40;
                happinessBoost = 20;
                message = '게코가 귀뚜라미를 잡아먹었습니다! 🦗';
                break;
            case 'gecko-food':
                hungerReduction = 35;
                happinessBoost = 15;
                message = '게코가 전용 사료를 먹었습니다! 🥄';
                break;
        }

        this.gecko.hunger = Math.max(0, this.gecko.hunger - hungerReduction);
        this.gecko.happiness = Math.min(100, this.gecko.happiness + happinessBoost);
        this.gecko.lastFed = Date.now();

        this.showNotification(message);
        this.animateGecko('happy');
    }

    giveWater() {
        this.gecko.happiness = Math.min(100, this.gecko.happiness + 5);
        this.environment.humidity = Math.min(100, this.environment.humidity + 10);
        this.showNotification('신선한 물을 갈아주었습니다! 💧');
    }

    cleanHabitat() {
        this.environment.cleanliness = 100;
        this.gecko.happiness = Math.min(100, this.gecko.happiness + 15);
        this.gecko.health = Math.min(100, this.gecko.health + 5);
        this.gecko.lastCleaned = Date.now();
        this.showNotification('서식지를 깨끗하게 청소했습니다! ✨');
    }

    playWithGecko() {
        if (this.gecko.isSleeping) {
            this.showNotification('게코가 자고 있어서 놀 수 없습니다.', 'warning');
            return;
        }

        if (this.gecko.energy < 20) {
            this.showNotification('게코가 너무 피곤해서 놀 수 없습니다.', 'warning');
            return;
        }

        this.gecko.happiness = Math.min(100, this.gecko.happiness + 25);
        this.gecko.energy = Math.max(0, this.gecko.energy - 15);
        this.gecko.lastPlayed = Date.now();
        this.showNotification('게코와 즐겁게 놀았습니다! 🎾');
        this.animateGecko('happy');
    }

    toggleSleep() {
        if (this.gecko.isSleeping) {
            this.gecko.isSleeping = false;
            this.showNotification('게코가 잠에서 깨어났습니다! 👀');
            this.actionButtons.sleep.innerHTML = '<span class="icon">😴</span><span>재우기</span>';
        } else {
            this.gecko.isSleeping = true;
            this.showNotification('게코가 잠들었습니다... 💤');
            this.actionButtons.sleep.innerHTML = '<span class="icon">👀</span><span>깨우기</span>';
        }
    }

    checkHealth() {
        let healthStatus = '';
        let statusClass = '';

        if (this.gecko.health > 80) {
            healthStatus = '게코가 매우 건강합니다! 훌륭한 돌봄이에요! 💚';
            statusClass = '';
        } else if (this.gecko.health > 60) {
            healthStatus = '게코의 건강이 양호합니다. 계속 잘 돌봐주세요! 💛';
            statusClass = 'warning';
        } else if (this.gecko.health > 30) {
            healthStatus = '게코의 건강이 걱정됩니다. 더 많은 관심이 필요해요. 🧡';
            statusClass = 'warning';
        } else {
            healthStatus = '게코의 건강이 매우 위험합니다! 즉시 돌봐주세요! ❤️';
            statusClass = 'error';
        }

        this.showNotification(healthStatus, statusClass);
    }

    petGecko() {
        if (this.gecko.isSleeping) {
            this.showNotification('게코가 자고 있습니다... 조용히 해주세요 💤', 'warning');
            return;
        }

        this.gecko.happiness = Math.min(100, this.gecko.happiness + 5);
        this.showNotification('게코를 쓰다듬어 주었습니다! 😊');
        this.animateGecko('happy');
    }

    // 유틸리티 메서드들
    showNotification(message, type = '') {
        this.elements.notification.textContent = message;
        this.elements.notification.className = `notification ${type}`;
        this.elements.notification.classList.add('show');

        setTimeout(() => {
            this.elements.notification.classList.remove('show');
        }, 3000);
    }

    animateGecko(animationType) {
        this.elements.gecko.classList.remove('happy', 'bounce');
        
        setTimeout(() => {
            this.elements.gecko.classList.add(animationType);
        }, 10);

        setTimeout(() => {
            this.elements.gecko.classList.remove(animationType);
        }, 1000);
    }
}

// 게임 시작
document.addEventListener('DOMContentLoaded', () => {
    const game = new GeckoSimulator();
    
    // 게임 정보 출력
    console.log('🦎 크레스티드 게코 시뮬레이터가 시작되었습니다!');
    console.log('게코를 잘 돌봐주세요!');
});

// 게임 저장/로드 기능 (향후 확장용)
function saveGame() {
    // localStorage에 게임 상태 저장
    console.log('게임이 저장되었습니다!');
}

function loadGame() {
    // localStorage에서 게임 상태 로드
    console.log('게임을 불러왔습니다!');
}