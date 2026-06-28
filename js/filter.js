document.addEventListener('DOMContentLoaded', () => {
    // Premium Filter Logic
    const productGrid = document.getElementById('productGrid');
    const noProductsMessage = document.getElementById('noProductsMessage');
    const productCount = document.getElementById('productCount');
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect');
    const clearFiltersBtn = document.getElementById('clearFiltersBtn');
    
    // Original cards stored to handle DOM manipulation easily
    let originalCards = [];
    if (productGrid) {
        originalCards = Array.from(document.querySelectorAll('.product-card'));
    }

    // Color Filters
    const colorFilterBtns = document.querySelectorAll('.color-filter-btn');
    let selectedColors = new Set(['all']);

    colorFilterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const color = this.getAttribute('data-color');
            
            if (color === 'all') {
                selectedColors.clear();
                selectedColors.add('all');
                colorFilterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
            } else {
                // Remove 'all' if present
                selectedColors.delete('all');
                document.querySelector('.color-filter-btn[data-color="all"]').classList.remove('active');
                
                // Toggle color
                if (selectedColors.has(color)) {
                    selectedColors.delete(color);
                    this.classList.remove('active');
                    
                    // If none selected, revert to all
                    if (selectedColors.size === 0) {
                        selectedColors.add('all');
                        document.querySelector('.color-filter-btn[data-color="all"]').classList.add('active');
                    }
                } else {
                    selectedColors.add(color);
                    this.classList.add('active');
                }
            }
            applyPremiumFilters();
        });
    });

    // Brand, Category, Price Checkboxes/Radios
    const checkboxes = document.querySelectorAll('input[type="checkbox"], input[type="radio"]');
    checkboxes.forEach(cb => cb.addEventListener('change', applyPremiumFilters));
    
    if (sortSelect) sortSelect.addEventListener('change', applyPremiumFilters);
    if (searchInput) searchInput.addEventListener('input', applyPremiumFilters);
    
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            // Reset colors
            selectedColors.clear();
            selectedColors.add('all');
            colorFilterBtns.forEach(b => b.classList.remove('active'));
            document.querySelector('.color-filter-btn[data-color="all"]').classList.add('active');
            
            // Reset checkboxes and radios
            document.querySelectorAll('input[name="brand"]').forEach(cb => cb.checked = true);
            document.querySelectorAll('input[name="category"]').forEach(cb => cb.checked = true);
            document.querySelectorAll('input[name="price"][value="all"]').forEach(cb => cb.checked = true);
            document.querySelectorAll('input[name="rating"][value="all"]').forEach(cb => cb.checked = true);
            
            if(searchInput) searchInput.value = '';
            if(sortSelect) sortSelect.value = 'newest';
            
            applyPremiumFilters();
        });
    }

    function applyPremiumFilters() {
        if (!productGrid) return;
        
        // Show Skeleton loaders for premium feel
        showSkeletons();
        
        // Gather selected values
        const selectedBrands = Array.from(document.querySelectorAll('input[name="brand"]:checked')).map(cb => cb.value);
        const selectedCategories = Array.from(document.querySelectorAll('input[name="category"]:checked')).map(cb => cb.value);
        const selectedPrice = document.querySelector('input[name="price"]:checked')?.value || 'all';
        const selectedRating = document.querySelector('input[name="rating"]:checked')?.value || 'all';
        const searchTerm = searchInput?.value.toLowerCase().trim() || '';
        const sortValue = sortSelect?.value || 'newest';
        
        setTimeout(() => {
            let filtered = originalCards.filter(card => {
                const brand = card.getAttribute('data-brand');
                const category = card.getAttribute('data-category');
                const color = card.getAttribute('data-color');
                const price = parseFloat(card.getAttribute('data-price'));
                const title = card.querySelector('.product-title').textContent.toLowerCase();
                
                // Color Check
                const colorMatch = selectedColors.has('all') || selectedColors.has(color);
                
                // Brand Check
                const brandMatch = selectedBrands.length === 0 || selectedBrands.includes(brand);
                
                // Category Check
                const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(category);
                
                // Price Check
                let priceMatch = true;
                if (selectedPrice === 'under100') priceMatch = price < 100;
                if (selectedPrice === '100to250') priceMatch = price >= 100 && price <= 250;
                if (selectedPrice === 'over250') priceMatch = price > 250;
                
                // Rating Check
                let ratingMatch = true;
                const productRating = parseFloat(card.getAttribute('data-rating'));
                if (selectedRating !== 'all') {
                    ratingMatch = productRating >= parseFloat(selectedRating);
                }
                
                // Search
                const searchMatch = title.includes(searchTerm);
                
                return colorMatch && brandMatch && categoryMatch && priceMatch && ratingMatch && searchMatch;
            });
            
            // Sorting
            if (sortValue === 'price-low') {
                filtered.sort((a, b) => parseFloat(a.getAttribute('data-price')) - parseFloat(b.getAttribute('data-price')));
            } else if (sortValue === 'price-high') {
                filtered.sort((a, b) => parseFloat(b.getAttribute('data-price')) - parseFloat(a.getAttribute('data-price')));
            } else if (sortValue === 'popularity') {
                filtered.sort((a, b) => parseFloat(b.getAttribute('data-rating')) - parseFloat(a.getAttribute('data-rating')));
            }
            // newest leaves as original DOM order (roughly)
            
            // Render
            productGrid.innerHTML = '';
            
            if (filtered.length === 0) {
                noProductsMessage.style.display = 'block';
                productGrid.style.display = 'none';
            } else {
                noProductsMessage.style.display = 'none';
                productGrid.style.display = 'grid';
                filtered.forEach((card, index) => {
                    // Add staggered animation
                    card.style.animation = `fadeUp 0.4s ease forwards ${index * 0.05}s`;
                    card.style.opacity = '0';
                    productGrid.appendChild(card);
                });
            }
            
            if (productCount) {
                productCount.textContent = filtered.length;
            }
            
        }, 300); // 300ms fake loading for premium feel
    }
    
    function showSkeletons() {
        productGrid.style.display = 'grid';
        noProductsMessage.style.display = 'none';
        productGrid.innerHTML = '';
        for(let i=0; i<4; i++) {
            productGrid.innerHTML += `
                <div class="skeleton-card">
                    <div class="skeleton skeleton-img"></div>
                    <div class="skeleton skeleton-text"></div>
                    <div class="skeleton skeleton-text short"></div>
                </div>
            `;
        }
    }
});

// Add keyframes for fadeUp dynamically if not present
const style = document.createElement('style');
style.innerHTML = `
@keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}`;
document.head.appendChild(style);
