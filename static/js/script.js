// Координаты меток (в пикселях от левого верхнего угла карты)
const MARKER_POSITIONS = {
    "beringia": { x: 700, y: 200 },
    "whale_alley": { x: 300, y: 250 },
    "aurora": { x: 200, y: 400 },
    "uchuren": { x: 450, y: 450 },
    "museum": { x: 550, y: 500 },
    "meridian_180": { x: 180, y: 350 },
    "polar_circle_arch": { x: 220, y: 300 },
    "gudym": { x: 500, y: 400 },
    "dezhnev_cape": { x: 750, y: 150 }
};

// Иконки для меток
const MARKER_ICONS = {
    "beringia": "fas fa-mountain",
    "whale_alley": "fas fa-archway",
    "aurora": "fas fa-star",
    "uchuren": "fas fa-water",
    "museum": "fas fa-landmark",
    "meridian_180": "fas fa-globe-americas",
    "polar_circle_arch": "fas fa-archway",
    "gudym": "fas fa-history",
    "dezhnev_cape": "fas fa-map-marker-alt"
};

// Данные для подсказок
const ATTRACTIONS_DATA = {
    "beringia": {
        name: "Национальный парк «Берингия»",
        location: "Провиденский район",
        description: "Природно-этнический парк, сохраняющий уникальную природу и культуру коренных народов Чукотки",
        type: "nature"
    },
    "whale_alley": {
        name: "Китовая аллея",
        location: "Провиденский район",
        description: "Древнее эскимосское святилище из китовых костей и черепов",
        type: "archeology"
    },
    "aurora": {
        name: "Северное сияние",
        location: "Весь регион",
        description: "Уникальное природное явление, особенно хорошо видимое в арктических широтах",
        type: "nature"
    },
    "uchuren": {
        name: "Озеро Учурен",
        location: "Чукотский район",
        description: "Священное озеро для коренных народов с уникальной экосистемой",
        type: "water"
    },
    "museum": {
        name: "Чукотский краеведческий музей",
        location: "Анадырский район",
        description: "Крупнейший музей региона с коллекцией артефактов коренных народов",
        type: "museum"
    },
    "meridian_180": {
        name: "180-й меридиан",
        location: "Иультинский район",
        description: "Линия, где встречаются два дня календаря",
        type: "geographical"
    },
    "polar_circle_arch": {
        name: "Арка «Полярный круг»",
        location: "Иультинский район",
        description: "Символ пересечения двух миров на Чукотке",
        type: "historical"
    },
    "gudym": {
        name: "Гудым (Анадырь‑1)",
        location: "Иультинский район",
        description: "Заброшенный город-призрак холодной войны",
        type: "historical"
    },
    "dezhnev_cape": {
        name: "Мыс Дежнёва",
        location: "Чукотский район",
        description: "Крайняя восточная точка Евразии",
        type: "geographical"
    }
};

// Инициализация меток
document.addEventListener('DOMContentLoaded', function() {
    initMarkers();
    setupEventListeners();
    
    // Добавляем информационный блок для районов
    addDistrictInfoBox();
});

// Добавление информационного блока для районов
function addDistrictInfoBox() {
    const mapContainer = document.querySelector('.map-container');
    if (!mapContainer) return;
    
    const infoBox = document.createElement('div');
    infoBox.id = 'districtInfo';
    infoBox.className = 'district-info';
    infoBox.innerHTML = `
        <h3><i class="fas fa-map-pin"></i> Выберите район на карте</h3>
        <p>Наведите курсор на любой район, чтобы увидеть информацию о нём</p>
    `;
    
    mapContainer.appendChild(infoBox);
}

// Основная функция инициализации меток
function initMarkers() {
    const markersLayer = document.querySelector('.markers-layer');
    if (!markersLayer) return;
    
    // Очищаем слой меток
    markersLayer.innerHTML = '';
    
    // Создаем метки для всех достопримечательностей
    for (const [id, pos] of Object.entries(MARKER_POSITIONS)) {
        const marker = document.createElement('div');
        marker.className = 'marker';
        marker.style.left = `${pos.x}px`;
        marker.style.top = `${pos.y}px`;
        marker.dataset.attraction = id;
        
        // Получаем данные для метки
        const data = ATTRACTIONS_DATA[id] || {
            name: 'Достопримечательность',
            description: '',
            type: 'default'
        };
        
        // Создаем структуру метки как в вашем рабочем варианте
        marker.innerHTML = `
            <div class="marker-icon">
                <i class="${MARKER_ICONS[id] || 'fas fa-map-marker-alt'}"></i>
            </div>
            <div class="marker-tooltip">
                <strong>${data.name}</strong><br>
                <small>${data.location} • ${data.description}</small><br>
                <em style="font-size: 11px; opacity: 0.8;">Кликните для подробностей</em>
            </div>
        `;
        
        // Добавляем обработчики событий
        marker.addEventListener('click', function() {
            navigateToAttraction(id);
        });
        
        markersLayer.appendChild(marker);
        
        // Автоматически позиционируем подсказку
        autoPositionTooltip(marker);
    }
    
    // Обновляем позиции при изменении размера окна
    window.addEventListener('resize', function() {
        document.querySelectorAll('.marker').forEach(marker => {
            autoPositionTooltip(marker);
        });
    });
}

// Автоматическое позиционирование подсказки
function autoPositionTooltip(marker) {
    const tooltip = marker.querySelector('.marker-tooltip');
    if (!tooltip) return;
    
    const markerRect = marker.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    
    // Высота подсказки (примерно)
    const tooltipHeight = 120;
    
    // Если метка в нижней трети экрана - показываем подсказку НАД меткой
    if (markerRect.top > viewportHeight * 0.7) {
        tooltip.classList.remove('tooltip-bottom');
        tooltip.style.bottom = '100%';
        tooltip.style.top = 'auto';
    } 
    // Если метка в верхней трети экрана - показываем подсказку ПОД меткой
    else if (markerRect.top < viewportHeight * 0.3) {
        tooltip.classList.add('tooltip-bottom');
        tooltip.style.top = '100%';
        tooltip.style.bottom = 'auto';
    }
    // По умолчанию - над меткой
    else {
        tooltip.classList.remove('tooltip-bottom');
        tooltip.style.bottom = '100%';
        tooltip.style.top = 'auto';
    }
}

// Навигация к странице достопримечательности
function navigateToAttraction(attractionId) {
    window.location.href = `/attraction/${attractionId}`;
}

// Настройка обработчиков для карточек
function setupEventListeners() {
    // Карточки достопримечательностей
    document.querySelectorAll('.attraction-card').forEach(card => {
        card.addEventListener('click', function() {
            const attractionId = this.dataset.attraction;
            navigateToAttraction(attractionId);
        });
    });
}

// Обработка районов (старая функция для обратной совместимости)
function highlightDistrict(districtId) {
    const infoDiv = document.getElementById('districtInfo');
    if (infoDiv) {
        infoDiv.innerHTML = `
            <h3><i class="fas fa-map-marked-alt"></i> Район</h3>
            <p>Информация о районе</p>
        `;
        infoDiv.style.backgroundColor = '#e3f2fd';
    }
}

function unhighlightDistrict(districtId) {
    const infoDiv = document.getElementById('districtInfo');
    if (infoDiv) {
        infoDiv.innerHTML = `
            <h3><i class="fas fa-map-pin"></i> Выберите район на карте</h3>
            <p>Наведите курсор на любой район, чтобы увидеть информацию о нём</p>
        `;
        infoDiv.style.backgroundColor = '';
    }
}

// Formspree AJAX обработка формы
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('feedbackForm');
    if (!form) return;
    
    form.addEventListener('submit', async function(event) {
        event.preventDefault();
        
        const submitBtn = document.getElementById('submitBtn');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Отправка...';
        }
        
        try {
            const formData = new FormData(form);
            const response = await fetch(form.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                alert('Сообщение отправлено!');
                form.reset();
            } else {
                alert('Ошибка отправки. Попробуйте ещё раз.');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Ошибка сети. Попробуйте ещё раз.');
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Отправить сообщение';
            }
        }
    });
});
// Инициализация меток
document.addEventListener('DOMContentLoaded', function() {
    initMarkers();
    setupEventListeners();
    addDistrictInfoBox();
});

// Основная функция инициализации меток
function initMarkers() {
    const markersLayer = document.querySelector('.markers-layer');
    if (!markersLayer) return;
    
    // Очищаем слой меток
    markersLayer.innerHTML = '';
    
    // Создаем метки для всех достопримечательностей
    for (const [id, pos] of Object.entries(MARKER_POSITIONS)) {
        const marker = document.createElement('div');
        marker.className = 'marker';
        marker.style.left = `${pos.x}px`;
        marker.style.top = `${pos.y}px`;
        marker.dataset.attraction = id;
        marker.style.zIndex = '10'; // Базовый z-index для всех меток
        
        // Получаем данные для метки
        const data = ATTRACTIONS_DATA[id] || {
            name: 'Достопримечательность',
            description: '',
            type: 'default'
        };
        
        // Создаем структуру метки
        marker.innerHTML = `
            <div class="marker-icon">
                <i class="${MARKER_ICONS[id] || 'fas fa-map-marker-alt'}"></i>
            </div>
            <div class="marker-tooltip">
                <strong>${data.name}</strong><br>
                <small>${data.location} • ${data.description}</small><br>
                <em style="font-size: 11px; opacity: 0.8;">Кликните для подробностей</em>
            </div>
        `;
        
        // Обработчики для поднятия метки при наведении
        marker.addEventListener('mouseenter', function() {
            // Поднимаем эту метку над всеми остальными
            document.querySelectorAll('.marker').forEach(m => {
                m.style.zIndex = '10';
            });
            this.style.zIndex = '100';
            
            // Также поднимаем её подсказку
            const tooltip = this.querySelector('.marker-tooltip');
            if (tooltip) {
                tooltip.style.zIndex = '1000';
            }
        });
        
        marker.addEventListener('mouseleave', function() {
            // Возвращаем базовый z-index
            this.style.zIndex = '10';
        });
        
        // Клик для навигации
        marker.addEventListener('click', function(e) {
            e.stopPropagation();
            navigateToAttraction(id);
        });
        
        markersLayer.appendChild(marker);
        
        // Автоматически позиционируем подсказку
        autoPositionTooltip(marker);
    }
    
    // Обновляем позиции при изменении размера окна
    window.addEventListener('resize', function() {
        document.querySelectorAll('.marker').forEach(marker => {
            autoPositionTooltip(marker);
        });
    });
}

// Функция для принудительного поднятия подсказки
function bringTooltipToFront(marker) {
    const allTooltips = document.querySelectorAll('.marker-tooltip');
    allTooltips.forEach(tooltip => {
        tooltip.style.zIndex = '100';
    });
    
    const currentTooltip = marker.querySelector('.marker-tooltip');
    if (currentTooltip) {
        currentTooltip.style.zIndex = '1000';
    }
}

// Автоматическое позиционирование подсказки
function autoPositionTooltip(marker) {
    const tooltip = marker.querySelector('.marker-tooltip');
    if (!tooltip) return;
    
    const markerRect = marker.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    
    // Высота подсказки (примерно)
    const tooltipHeight = 120;
    
    // Если метка в нижней трети экрана - показываем подсказку НАД меткой
    if (markerRect.top > viewportHeight * 0.7) {
        tooltip.classList.remove('tooltip-bottom');
        tooltip.style.bottom = '100%';
        tooltip.style.top = 'auto';
    } 
    // Если метка в верхней трети экрана - показываем подсказку ПОД меткой
    else if (markerRect.top < viewportHeight * 0.3) {
        tooltip.classList.add('tooltip-bottom');
        tooltip.style.top = '100%';
        tooltip.style.bottom = 'auto';
    }
    // По умолчанию - над меткой
    else {
        tooltip.classList.remove('tooltip-bottom');
        tooltip.style.bottom = '100%';
        tooltip.style.top = 'auto';
    }
}