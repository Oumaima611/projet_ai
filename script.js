// StyleAI - Assistant de Style Vestimentaire
// Application complète avec logique intelligente de matching

// État global de l'application
const AppState = {
    currentStep: 1,
    selectedGender: null,
    wardrobe: {
        tops: [],
        bottoms: [],
        shoes: [],
        accessories: []
    },
    preferences: {
        weather: null,
        event: null,
        stylePriority: 'balanced',
        favoriteColors: []
    },
    currentCategory: 'tops'
};

// Configuration des types de vêtements par catégorie
const ClothingTypes = {
    tops: [
        'T-shirt', 'Chemise', 'Pull', 'Sweatshirt', 'Veston', 'Blazer', 
        'Tunique', 'Top', 'Cardigan', 'Polo', 'Débardeur', 'Blouse'
    ],
    bottoms: [
        'Pantalon', 'Jean', 'Jupe', 'Short', 'Chino', 'Jogging',
        'Pantalon habillé', 'Jupe crayon', 'Mini jupe', 'Cargo'
    ],
    shoes: [
        'Sneakers', 'Chaussures habillées', 'Bottes', 'Sandales', 
        'Escarpins', 'Mocassins', 'Derbies', 'Baskets', 'Tongs'
    ],
    accessories: [
        'Montre', 'Ceinture', 'Sac', 'Lunettes de soleil', 'Chapeau', 
        'Écharpe', 'Gants', 'Bijoux', 'Cravate', 'Épaulette'
    ]
};

// Mapping des couleurs vers leurs codes hex
const ColorMap = {
    noir: '#000000',
    blanc: '#FFFFFF',
    gris: '#808080',
    bleu: '#0066CC',
    rouge: '#CC0000',
    vert: '#00CC66',
    marron: '#8B4513',
    beige: '#F5F5DC',
    rose: '#FF69B4',
    violet: '#8B00FF',
    jaune: '#FFD700',
    orange: '#FF8C00'
};

// Logique de matching intelligent
const MatchingLogic = {
    // Règles de matching par événement
    eventRules: {
        work: {
            allowedStyles: ['business', 'chic', 'elegant'],
            forbiddenItems: ['t-shirt', 'short', 'jogging', 'tongs'],
            requiredFormality: 7
        },
        casual: {
            allowedStyles: ['casual', 'sport', 'streetwear'],
            forbiddenItems: ['escarpins', 'veston', 'cravate'],
            requiredFormality: 3
        },
        party: {
            allowedStyles: ['chic', 'elegant', 'streetwear'],
            forbiddenItems: ['jogging', 'tongs', 'cargo'],
            requiredFormality: 6
        },
        sport: {
            allowedStyles: ['sport'],
            forbiddenItems: ['chaussures habillées', 'escarpins', 'jupe crayon'],
            requiredFormality: 2
        },
        date: {
            allowedStyles: ['chic', 'elegant', 'casual'],
            forbiddenItems: ['jogging', 'tongs', 'cargo'],
            requiredFormality: 5
        },
        formal: {
            allowedStyles: ['business', 'elegant'],
            forbiddenItems: ['t-shirt', 'short', 'jogging', 'sneakers'],
            requiredFormality: 8
        }
    },

    // Règles de matching par météo
    weatherRules: {
        sunny: {
            allowedItems: ['t-shirt', 'débardeur', 'short', 'jupe', 'sandales', 'tongs'],
            forbiddenItems: ['manteau', 'pull épais', 'bottes'],
            minTemp: 20,
            maxTemp: 50
        },
        cloudy: {
            allowedItems: ['t-shirt', 'chemise', 'pantalon', 'jean', 'sneakers'],
            forbiddenItems: ['manteau hiver', 'débardeur'],
            minTemp: 10,
            maxTemp: 25
        },
        rainy: {
            requiredItems: ['imperméable'],
            forbiddenItems: ['sneakers blanches', 'tongs', 'débardeur'],
            minTemp: 5,
            maxTemp: 20
        },
        cold: {
            requiredItems: ['manteau', 'pull', 'écharpe'],
            forbiddenItems: ['t-shirt', 'débardeur', 'short', 'jupe'],
            minTemp: -20,
            maxTemp: 10
        },
        hot: {
            allowedItems: ['t-shirt', 'débardeur', 'short', 'jupe légère', 'tongs'],
            forbiddenItems: ['manteau', 'pull', 'jean épais'],
            minTemp: 30,
            maxTemp: 50
        }
    },

    // Calculer le score de compatibilité d'un outfit
    calculateOutfitScore(outfit, preferences) {
        let score = 0;
        let maxScore = 100;

        // Score basé sur l'événement
        const eventRules = this.eventRules[preferences.event];
        if (eventRules) {
            outfit.forEach(item => {
                if (eventRules.allowedStyles.includes(item.style)) {
                    score += 15;
                }
                if (eventRules.forbiddenItems.some(forbidden => 
                    item.type.toLowerCase().includes(forbidden.toLowerCase()))) {
                    score -= 25;
                }
            });
        }

        // Score basé sur la météo
        const weatherRules = this.weatherRules[preferences.weather];
        if (weatherRules) {
            outfit.forEach(item => {
                if (weatherRules.allowedItems && 
                    weatherRules.allowedItems.some(allowed => 
                        item.type.toLowerCase().includes(allowed.toLowerCase()))) {
                    score += 10;
                }
                if (weatherRules.forbiddenItems && 
                    weatherRules.forbiddenItems.some(forbidden => 
                        item.type.toLowerCase().includes(forbidden.toLowerCase()))) {
                    score -= 20;
                }
            });
        }

        // Score basé sur les couleurs favorites
        if (preferences.favoriteColors.length > 0) {
            outfit.forEach(item => {
                if (preferences.favoriteColors.includes(item.color)) {
                    score += 8;
                }
            });
        }

        // Score basé sur la cohérence des couleurs
        score += this.calculateColorHarmony(outfit);

        // Score basé sur la cohérence du style
        score += this.calculateStyleCoherence(outfit);

        return Math.max(0, Math.min(100, score));
    },

    // Calculer l'harmonie des couleurs
    calculateColorHarmony(outfit) {
        const colors = outfit.map(item => item.color);
        const uniqueColors = [...new Set(colors)];
        
        // Bonus pour les tenues monochromatiques ou bien coordonnées
        if (uniqueColors.length <= 2) {
            return 15;
        } else if (uniqueColors.length === 3) {
            return 10;
        } else if (uniqueColors.length > 4) {
            return -10; // Pénalité pour trop de couleurs
        }
        
        return 0;
    },

    // Calculer la cohérence du style
    calculateStyleCoherence(outfit) {
        const styles = outfit.map(item => item.style);
        const uniqueStyles = [...new Set(styles)];
        
        // Bonus pour la cohérence de style
        if (uniqueStyles.length === 1) {
            return 20;
        } else if (uniqueStyles.length === 2) {
            return 10;
        } else if (uniqueStyles.length > 3) {
            return -15; // Pénalité pour manque de cohérence
        }
        
        return 0;
    },

    // Générer des raisons pour la suggestion
    generateReasoning(outfit, preferences) {
        const reasons = [];
        
        // Raison basée sur l'événement
        const eventTranslations = {
            work: 'parfait pour le bureau',
            casual: 'idéal pour une journée détendue',
            party: 'parfait pour une soirée',
            sport: 'adapté à l\'activité physique',
            date: 'parfait pour un rendez-vous',
            formal: 'approprié pour un événement formel'
        };
        
        if (preferences.event) {
            reasons.push(`Cet outfit est ${eventTranslations[preferences.event]}`);
        }

        // Raison basée sur la météo
        const weatherTranslations = {
            sunny: 'confortable par temps ensoleillé',
            cloudy: 'parfait pour une journée nuageuse',
            rainy: 'pratique pour une journée pluvieuse',
            cold: 'chaud et confortable par temps froid',
            hot: 'léger et aéré par temps chaud'
        };
        
        if (preferences.weather) {
            reasons.push(`Il vous tiendra ${weatherTranslations[preferences.weather]}`);
        }

        // Raison basée sur les couleurs
        if (preferences.favoriteColors.length > 0) {
            const favoriteColorItems = outfit.filter(item => 
                preferences.favoriteColors.includes(item.color)
            );
            if (favoriteColorItems.length > 0) {
                reasons.push(`Il comprend vos couleurs favorites (${favoriteColorItems.map(item => item.color).join(', ')})`);
            }
        }

        return reasons.join('. ');
    }
};

// Fonctions utilitaires
const Utils = {
    // Sauvegarder dans le localStorage
    saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.warn('Impossible de sauvegarder dans le localStorage:', error);
        }
    },

    // Charger depuis le localStorage
    loadFromStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.warn('Impossible de charger depuis le localStorage:', error);
            return null;
        }
    },

    // Effacer le localStorage
    clearStorage(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.warn('Impossible d\'effacer le localStorage:', error);
        }
    },

    // Formater le nom de l'item pour l'affichage
    formatItemName(type, color, style) {
        const articles = {
            'T-shirt': 'un',
            'Chemise': 'une',
            'Pull': 'un',
            'Sweatshirt': 'un',
            'Veston': 'un',
            'Blazer': 'un',
            'Tunique': 'une',
            'Top': 'un',
            'Cardigan': 'un',
            'Polo': 'un',
            'Débardeur': 'un',
            'Blouse': 'une',
            'Pantalon': 'un',
            'Jean': 'un',
            'Jupe': 'une',
            'Short': 'un',
            'Chino': 'un',
            'Jogging': 'un',
            'Pantalon habillé': 'un',
            'Jupe crayon': 'une',
            'Mini jupe': 'une',
            'Cargo': 'un',
            'Sneakers': 'des',
            'Chaussures habillées': 'des',
            'Bottes': 'des',
            'Sandales': 'des',
            'Escarpins': 'des',
            'Mocassins': 'des',
            'Derbies': 'des',
            'Baskets': 'des',
            'Tongs': 'des',
            'Montre': 'une',
            'Ceinture': 'une',
            'Sac': 'un',
            'Lunettes de soleil': 'des',
            'Chapeau': 'un',
            'Écharpe': 'une',
            'Gants': 'des',
            'Bijoux': 'des',
            'Cravate': 'une',
            'Épaulette': 'une'
        };

        const article = articles[type] || 'un';
        return `${article} ${type.toLowerCase()} ${color} ${style}`;
    }
};

// Fonctions de navigation
function nextStep(stepNumber) {
    if (stepNumber === 2 && !AppState.selectedGender) {
        showNotification('Veuillez sélectionner un genre', 'warning');
        return;
    }

    // Sauvegarder l'état actuel
    Utils.saveToStorage('styleai_state', AppState);

    // Masquer l'étape actuelle
    document.getElementById(`step${AppState.currentStep}`).classList.remove('active');
    
    // Afficher la nouvelle étape
    AppState.currentStep = stepNumber;
    document.getElementById(`step${stepNumber}`).classList.add('active');
    
    // Mettre à jour la barre de progression
    updateProgress();
    
    // Initialiser l'étape si nécessaire
    if (stepNumber === 2) {
        initializeWardrobeStep();
    } else if (stepNumber === 4) {
        displayResults();
    }
}

function previousStep(stepNumber) {
    // Masquer l'étape actuelle
    document.getElementById(`step${AppState.currentStep}`).classList.remove('active');
    
    // Afficher l'étape précédente
    AppState.currentStep = stepNumber;
    document.getElementById(`step${stepNumber}`).classList.add('active');
    
    // Mettre à jour la barre de progression
    updateProgress();
}

function updateProgress() {
    const progressFill = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    
    const progressPercent = (AppState.currentStep / 4) * 100;
    progressFill.style.width = `${progressPercent}%`;
    progressText.textContent = `Étape ${AppState.currentStep} sur 4`;
}

// Étape 1: Sélection du genre
function selectGender(gender) {
    AppState.selectedGender = gender;
    
    // Mettre à jour l'interface
    document.querySelectorAll('.gender-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.querySelector(`[data-gender="${gender}"]`).classList.add('selected');
    
    // Activer le bouton suivant
    document.getElementById('nextStep1').disabled = false;
    
    // Animation de sélection
    const selectedCard = document.querySelector(`[data-gender="${gender}"]`);
    selectedCard.style.animation = 'pulse 0.3s ease-in-out';
    setTimeout(() => {
        selectedCard.style.animation = '';
    }, 300);
}

// Étape 2: Gestion de la garde-robe
function initializeWardrobeStep() {
    populateItemTypes();
    displayItems();
    
    // Charger les données sauvegardées
    const savedState = Utils.loadFromStorage('styleai_state');
    if (savedState && savedState.wardrobe) {
        AppState.wardrobe = savedState.wardrobe;
        displayItems();
    }
}

function populateItemTypes() {
    const typeSelect = document.getElementById('itemType');
    typeSelect.innerHTML = '<option value="">Sélectionner un type</option>';
    
    const types = ClothingTypes[AppState.currentCategory];
    types.forEach(type => {
        const option = document.createElement('option');
        option.value = type;
        option.textContent = type;
        typeSelect.appendChild(option);
    });
}

function switchCategory(category) {
    AppState.currentCategory = category;
    
    // Mettre à jour les onglets
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-category="${category}"]`).classList.add('active');
    
    // Mettre à jour le formulaire et l'affichage
    populateItemTypes();
    displayItems();
}

function addItem() {
    const type = document.getElementById('itemType').value;
    const color = document.getElementById('itemColor').value;
    const style = document.getElementById('itemStyle').value;
    const season = document.getElementById('itemSeason').value;
    
    if (!type || !color || !style) {
        showNotification('Veuillez remplir tous les champs obligatoires', 'warning');
        return;
    }
    
    const item = {
        id: Date.now(),
        type,
        color,
        style,
        season: season || 'all',
        addedAt: new Date().toISOString()
    };
    
    AppState.wardrobe[AppState.currentCategory].push(item);
    
    // Réinitialiser le formulaire
    document.getElementById('itemType').value = '';
    document.getElementById('itemColor').value = '';
    document.getElementById('itemStyle').value = '';
    document.getElementById('itemSeason').value = '';
    
    // Mettre à jour l'affichage
    displayItems();
    
    // Sauvegarder l'état
    Utils.saveToStorage('styleai_state', AppState);
    
    showNotification('Article ajouté avec succès!', 'success');
}

function deleteItem(category, itemId) {
    AppState.wardrobe[category] = AppState.wardrobe[category].filter(item => item.id !== itemId);
    displayItems();
    Utils.saveToStorage('styleai_state', AppState);
    showNotification('Article supprimé', 'info');
}

function displayItems() {
    const itemsGrid = document.getElementById('itemsGrid');
    const items = AppState.wardrobe[AppState.currentCategory];
    
    if (items.length === 0) {
        itemsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <p>Aucun article dans cette catégorie</p>
                <small>Ajoutez vos vêtements pour commencer</small>
            </div>
        `;
        return;
    }
    
    itemsGrid.innerHTML = items.map(item => `
        <div class="item-card">
            <div class="item-card-header">
                <span class="item-type">${item.type}</span>
                <button class="item-delete" onclick="deleteItem('${AppState.currentCategory}', ${item.id})" title="Supprimer">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="item-details">
                <div class="item-detail">
                    <i class="fas fa-palette"></i>
                    <span>${item.color}</span>
                    <span class="item-color" style="background-color: ${ColorMap[item.color] || '#ccc'}"></span>
                </div>
                <div class="item-detail">
                    <i class="fas fa-tag"></i>
                    <span>${item.style}</span>
                </div>
                ${item.season !== 'all' ? `
                    <div class="item-detail">
                        <i class="fas fa-calendar"></i>
                        <span>${item.season}</span>
                    </div>
                ` : ''}
            </div>
        </div>
    `).join('');
}

// Étape 3: Préférences
function selectWeather(weather) {
    AppState.preferences.weather = weather;
    
    document.querySelectorAll('.weather-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.querySelector(`[data-weather="${weather}"]`).classList.add('selected');
}

function selectEvent(event) {
    AppState.preferences.event = event;
    
    document.querySelectorAll('.event-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.querySelector(`[data-event="${event}"]`).classList.add('selected');
}

function toggleFavoriteColor(color) {
    const colorChip = document.querySelector(`[data-color="${color}"]`);
    const index = AppState.preferences.favoriteColors.indexOf(color);
    
    if (index > -1) {
        AppState.preferences.favoriteColors.splice(index, 1);
        colorChip.classList.remove('selected');
    } else {
        AppState.preferences.favoriteColors.push(color);
        colorChip.classList.add('selected');
    }
}

// Étape 4: Génération des résultats
function generateOutfits() {
    const stylePriority = document.getElementById('stylePriority').value;
    AppState.preferences.stylePriority = stylePriority;
    
    if (!AppState.preferences.weather || !AppState.preferences.event) {
        showNotification('Veuillez sélectionner la météo et l\'occasion', 'warning');
        return;
    }
    
    // Afficher l'écran de chargement
    document.getElementById('loadingOverlay').classList.add('show');
    
    // Simuler le temps de calcul
    setTimeout(() => {
        const outfits = generateOutfitCombinations();
        
        // Masquer l'écran de chargement
        document.getElementById('loadingOverlay').classList.remove('show');
        
        if (outfits.length === 0) {
            showNotification('Impossible de générer des outfits avec vos vêtements actuels', 'error');
            return;
        }
        
        // Passer à l'étape des résultats
        nextStep(4);
    }, 2000);
}

function generateOutfitCombinations() {
    const outfits = [];
    const { tops, bottoms, shoes, accessories } = AppState.wardrobe;
    const { weather, event, favoriteColors } = AppState.preferences;
    
    // Générer toutes les combinaisons possibles
    for (const top of tops) {
        for (const bottom of bottoms) {
            for (const shoe of shoes) {
                // Créer l'outfit de base (haut + bas + chaussures)
                const baseOutfit = [top, bottom, shoe];
                
                // Ajouter un accessoire si disponible
                if (accessories.length > 0) {
                    for (const accessory of accessories) {
                        const outfit = [...baseOutfit, accessory];
                        const score = MatchingLogic.calculateOutfitScore(outfit, AppState.preferences);
                        
                        if (score > 40) { // Seuil de qualité
                            outfits.push({
                                items: outfit,
                                score,
                                reasoning: MatchingLogic.generateReasoning(outfit, AppState.preferences)
                            });
                        }
                    }
                } else {
                    // Outfit sans accessoire
                    const score = MatchingLogic.calculateOutfitScore(baseOutfit, AppState.preferences);
                    
                    if (score > 40) {
                        outfits.push({
                            items: baseOutfit,
                            score,
                            reasoning: MatchingLogic.generateReasoning(baseOutfit, AppState.preferences)
                        });
                    }
                }
            }
        }
    }
    
    // Trier par score décroissant et limiter le nombre de résultats
    return outfits
        .sort((a, b) => b.score - a.score)
        .slice(0, 6);
}

function displayResults() {
    const resultsSummary = document.getElementById('resultsSummary');
    const outfitsContainer = document.getElementById('outfitsContainer');
    
    const outfits = generateOutfitCombinations();
    
    // Afficher le résumé
    resultsSummary.innerHTML = `
        <h3><i class="fas fa-magic"></i> ${outfits.length} outfit${outfits.length > 1 ? 's' : ''} trouvé${outfits.length > 1 ? 's' : ''}!</h3>
        <p>Basé sur votre sélection: ${AppState.preferences.event} • ${AppState.preferences.weather}</p>
    `;
    
    // Afficher les outfits
    if (outfits.length === 0) {
        outfitsContainer.innerHTML = `
            <div class="no-results">
                <i class="fas fa-sad-tear"></i>
                <h3>Aucun outfit trouvé</h3>
                <p>Ajoutez plus de vêtements ou ajustez vos préférences</p>
                <button class="btn-secondary" onclick="previousStep(2)">
                    <i class="fas fa-plus"></i> Ajouter des vêtements
                </button>
            </div>
        `;
        return;
    }
    
    outfitsContainer.innerHTML = outfits.map((outfit, index) => {
        const scoreLevel = outfit.score >= 80 ? 'excellent' : 
                          outfit.score >= 60 ? 'bon' : 'moyen';
        
        return `
            <div class="outfit-card">
                <div class="outfit-header">
                    <h3>Outfit #${index + 1}</h3>
                    <div class="outfit-score">
                        <i class="fas fa-star"></i>
                        <span>${Math.round(outfit.score)}%</span>
                    </div>
                </div>
                
                <div class="outfit-items">
                    ${outfit.items.map(item => `
                        <div class="outfit-item">
                            <div class="outfit-item-category">
                                ${item.type.includes('T-shirt') || item.type.includes('Chemise') || item.type.includes('Pull') ? 'HAUT' :
                                  item.type.includes('Pantalon') || item.type.includes('Jean') || item.type.includes('Jupe') ? 'BAS' :
                                  item.type.includes('Sneakers') || item.type.includes('Chaussures') || item.type.includes('Bottes') ? 'CHAUSSURES' :
                                  'ACCESSOIRE'}
                            </div>
                            <div class="outfit-item-name">${item.type}</div>
                            <div class="outfit-item-details">
                                <span>${item.color}</span>
                                <span>•</span>
                                <span>${item.style}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="outfit-reasoning">
                    <strong>Pourquoi cet outfit ?</strong> ${outfit.reasoning}
                </div>
            </div>
        `;
    }).join('');
}

function restartProcess() {
    // Réinitialiser l'état de l'application
    AppState.currentStep = 1;
    AppState.selectedGender = null;
    AppState.wardrobe = { tops: [], bottoms: [], shoes: [], accessories: [] };
    AppState.preferences = { weather: null, event: null, stylePriority: 'balanced', favoriteColors: [] };
    AppState.currentCategory = 'tops';
    
    // Réinitialiser l'interface
    document.querySelectorAll('.step').forEach(step => step.classList.remove('active'));
    document.getElementById('step1').classList.add('active');
    
    document.querySelectorAll('.gender-card').forEach(card => card.classList.remove('selected'));
    document.getElementById('nextStep1').disabled = true;
    
    document.querySelectorAll('.weather-card').forEach(card => card.classList.remove('selected'));
    document.querySelectorAll('.event-card').forEach(card => card.classList.remove('selected'));
    document.querySelectorAll('.color-chip').forEach(chip => chip.classList.remove('selected'));
    
    document.getElementById('stylePriority').value = 'balanced';
    
    // Effacer les données sauvegardées
    Utils.clearStorage('styleai_state');
    
    // Mettre à jour la progression
    updateProgress();
    
    showNotification('Nouvelle recherche lancée!', 'success');
}

// Système de notifications
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 
                         type === 'warning' ? 'exclamation-triangle' : 
                         type === 'error' ? 'times-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Styles CSS pour les notifications
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? 'var(--success-color)' :
                    type === 'warning' ? 'var(--warning-color)' :
                    type === 'error' ? 'var(--error-color)' : 'var(--primary-color)'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-lg);
        z-index: 1001;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        font-weight: 500;
        animation: slideInRight 0.3s ease-out;
        max-width: 400px;
    `;
    
    document.body.appendChild(notification);
    
    // Supprimer après 4 secondes
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

// Ajouter les animations CSS pour les notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .empty-state {
        grid-column: 1 / -1;
        text-align: center;
        padding: 3rem 1rem;
        color: var(--text-muted);
    }
    
    .empty-state i {
        font-size: 3rem;
        margin-bottom: 1rem;
        opacity: 0.5;
    }
    
    .empty-state p {
        font-size: 1.125rem;
        margin-bottom: 0.5rem;
    }
    
    .empty-state small {
        font-size: 0.875rem;
    }
    
    .no-results {
        text-align: center;
        padding: 4rem 2rem;
        color: var(--text-muted);
    }
    
    .no-results i {
        font-size: 4rem;
        margin-bottom: 1.5rem;
        opacity: 0.5;
    }
    
    .no-results h3 {
        font-size: 1.5rem;
        margin-bottom: 0.5rem;
        color: var(--text-secondary);
    }
    
    .no-results p {
        margin-bottom: 1.5rem;
    }
`;
document.head.appendChild(style);

// Initialisation de l'application
document.addEventListener('DOMContentLoaded', function() {
    // Charger l'état sauvegardé
    const savedState = Utils.loadFromStorage('styleai_state');
    if (savedState) {
        Object.assign(AppState, savedState);
    }
    
    // Initialiser l'interface
    updateProgress();
    
    // Ajouter des vêtements exemples pour la démonstration
    if (Object.values(AppState.wardrobe).every(category => category.length === 0)) {
        addExampleItems();
    }
    
    showNotification('Bienvenue dans StyleAI! Commencez par sélectionner votre genre.', 'info');
});

// Ajouter des items exemples pour la démonstration
function addExampleItems() {
    const exampleItems = {
        tops: [
            { id: 1001, type: 'T-shirt', color: 'blanc', style: 'casual', season: 'all' },
            { id: 1002, type: 'Chemise', color: 'bleu', style: 'business', season: 'all' },
            { id: 1003, type: 'Pull', color: 'gris', style: 'casual', season: 'hiver' },
            { id: 1004, type: 'T-shirt', color: 'noir', style: 'streetwear', season: 'all' },
            { id: 1005, type: 'Blazer', color: 'noir', style: 'chic', season: 'all' }
        ],
        bottoms: [
            { id: 2001, type: 'Jean', color: 'bleu', style: 'casual', season: 'all' },
            { id: 2002, type: 'Pantalon', color: 'noir', style: 'business', season: 'all' },
            { id: 2003, type: 'Jupe', color: 'noir', style: 'chic', season: 'all' },
            { id: 2004, type: 'Short', color: 'beige', style: 'casual', season: 'ete' },
            { id: 2005, type: 'Pantalon', color: 'gris', style: 'elegant', season: 'all' }
        ],
        shoes: [
            { id: 3001, type: 'Sneakers', color: 'blanc', style: 'casual', season: 'all' },
            { id: 3002, type: 'Chaussures habillées', color: 'noir', style: 'business', season: 'all' },
            { id: 3003, type: 'Bottes', color: 'marron', style: 'chic', season: 'hiver' },
            { id: 3004, type: 'Sandales', color: 'beige', style: 'casual', season: 'ete' },
            { id: 3005, type: 'Escarpins', color: 'noir', style: 'elegant', season: 'all' }
        ],
        accessories: [
            { id: 4001, type: 'Montre', color: 'argent', style: 'elegant', season: 'all' },
            { id: 4002, type: 'Ceinture', color: 'marron', style: 'business', season: 'all' },
            { id: 4003, type: 'Sac', color: 'noir', style: 'chic', season: 'all' },
            { id: 4004, type: 'Lunettes de soleil', color: 'noir', style: 'casual', season: 'ete' },
            { id: 4005, type: 'Écharpe', color: 'gris', style: 'casual', season: 'hiver' }
        ]
    };
    
    AppState.wardrobe = exampleItems;
    Utils.saveToStorage('styleai_state', AppState);
}