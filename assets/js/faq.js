/**
 * FAQ Page JavaScript
 * Handles FAQ category filtering and accordion functionality
 */
document.addEventListener('DOMContentLoaded', function() {
    // Initialize FAQ accordions
    initFaqAccordion();
    
    // Initialize FAQ category filters
    initFaqCategories();
});

/**
 * Initialize FAQ Accordion Functionality
 */
function initFaqAccordion() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        // Set initial ARIA attributes
        question.setAttribute('aria-expanded', 'false');
        
        question.addEventListener('click', () => {
            // Toggle current accordion state
            const isExpanded = question.getAttribute('aria-expanded') === 'true';
            
            // Close all other questions first (optional - for single open accordion)
            faqQuestions.forEach(q => {
                if (q !== question) {
                    q.setAttribute('aria-expanded', 'false');
                }
            });
            
            // Toggle current question
            question.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
            
            // Scroll into view on mobile if opening
            if (!isExpanded && window.innerWidth < 768) {
                setTimeout(() => {
                    question.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }, 300);
            }
        });
    });
}

/**
 * Initialize FAQ Category Filtering
 */
function initFaqCategories() {
    const categoryButtons = document.querySelectorAll('.faq-category-btn');
    const faqItems = document.querySelectorAll('.faq-item');
    
    // Skip if no category buttons exist
    if (categoryButtons.length === 0) return;
    
    categoryButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            categoryButtons.forEach(btn => {
                btn.classList.remove('active');
            });
            
            // Add active class to clicked button
            button.classList.add('active');
            
            // Get the selected category
            const category = button.getAttribute('data-category');
            
            // Filter FAQ items based on category
            faqItems.forEach(item => {
                if (category === 'all' || item.getAttribute('data-category') === category) {
                    item.style.display = 'block';
                    // Add fade-in animation
                    item.style.opacity = '0';
                    item.style.transform = 'translateY(20px)';
                    
                    // Force reflow for animation
                    item.offsetHeight;
                    
                    // Animate in with staggered delay
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'translateY(0)';
                    }, 50 * Array.from(faqItems).indexOf(item));
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
    
    // Set "All Questions" as default active category
    if (categoryButtons[0]) {
        categoryButtons[0].click();
    }
}