/**
 * Enhanced Hero Section Functionality
 * This script adds additional interactive elements and fixes to the hero section
 */

document.addEventListener('DOMContentLoaded', function() {
    // Apply to all pages
    enhanceHeroSection();
    fixBenefitHighlights();
    
    // Run page-specific enhancements if needed
    const currentPage = getCurrentPage();
    if (currentPage === 'about') {
        fixAboutHero();
    }
});

/**
 * Enhance the hero section with additional interactive elements and animations
 */
function enhanceHeroSection() {
    // Add parallax effect to hero background
    const heroSection = document.querySelector('.hero');
    if (!heroSection) return;
    
    // Create smoother slide transitions
    const slides = document.querySelectorAll('.hero-slider .slide');
    if (slides.length > 0) {
        // Ensure the first slide is fully visible
        slides[0].style.opacity = '1';
        slides[0].style.transform = 'scale(1)';
        
        // Add unique transition delay to each slide for smoother rotation
        slides.forEach((slide, index) => {
            slide.style.transitionDelay = `${index * 0.1}s`;
        });
    }
    
    // Add hover effects to CTA buttons
    const ctaButtons = document.querySelectorAll('.hero-cta .btn');
    ctaButtons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // Add smooth scroll behavior to scroll indicator
    const scrollIndicator = document.querySelector('.hero-scroll-indicator a');
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                // Get header height for offset
                const headerHeight = document.querySelector('.site-header').offsetHeight;
                
                window.scrollTo({
                    top: targetElement.offsetTop - headerHeight,
                    behavior: 'smooth'
                });
            }
        });
    }
    
    // Add subtle animation to hero subtitle
    const heroSubtitle = document.querySelector('.hero-subtitle');
    if (heroSubtitle) {
        heroSubtitle.classList.add('animate-subtitle');
    }
}

/**
 * Ensure proper display of benefit highlights section
 */
function fixBenefitHighlights() {
    const benefitHighlights = document.querySelectorAll('.benefit-highlights');
    if (benefitHighlights.length === 0) return;
    
    benefitHighlights.forEach(container => {
        // Ensure container is visible
        container.style.display = 'grid';
        container.style.opacity = '1';
        container.style.visibility = 'visible';
        
        // Fix benefit highlight items
        const items = container.querySelectorAll('.benefit-highlight-item');
        items.forEach(item => {
            // Fix display properties
            item.style.display = 'flex';
            item.style.opacity = '1';
            item.style.visibility = 'visible';
            
            // Ensure highlight content is visible
            const content = item.querySelector('.highlight-content');
            if (content) {
                content.style.display = 'block';
                content.style.opacity = '1';
                content.style.visibility = 'visible';
                
                // Force display of content children
                const contentChildren = content.children;
                for (let i = 0; i < contentChildren.length; i++) {
                    contentChildren[i].style.display = 'block';
                    contentChildren[i].style.opacity = '1';
                    contentChildren[i].style.visibility = 'visible';
                }
            }
            
            // Fix icon display
            const icon = item.querySelector('.highlight-icon');
            if (icon) {
                icon.style.display = 'flex';
                icon.style.opacity = '1';
                icon.style.visibility = 'visible';
            }
        });
        
        // Add staggered animation
        items.forEach((item, index) => {
            item.style.animationDelay = `${0.2 + (index * 0.2)}s`;
            item.classList.add('fade-in-up');
        });
    });
}

/**
 * Apply specific fixes for the About page hero section
 */
function fixAboutHero() {
    const aboutHero = document.querySelector('.about-hero');
    if (!aboutHero) return;
    
    // Fix specific structure issues in about.html
    const benefitItems = aboutHero.querySelectorAll('.benefit-highlight-item');
    
    benefitItems.forEach(item => {
        // Check for incorrectly closed divs
        const highlightContent = item.querySelector('.highlight-content');
        
        if (highlightContent) {
            // Force display of heading and paragraph
            const heading = highlightContent.querySelector('h3');
            const paragraph = highlightContent.querySelector('p');
            
            if (heading) {
                heading.style.display = 'block';
                heading.style.visibility = 'visible';
                heading.style.opacity = '1';
            }
            
            if (paragraph) {
                paragraph.style.display = 'block';
                paragraph.style.visibility = 'visible';
                paragraph.style.opacity = '1';
            }
        }
    });
}

/**
 * Get the current page name from the URL
 */
function getCurrentPage() {
    const path = window.location.pathname;
    if (path.includes('about.html')) {
        return 'about';
    } else if (path.includes('services.html')) {
        return 'services';
    } else if (path.includes('carebenactive.html')) {
        return 'care-benefits';
    } else if (path.includes('events.html')) {
        return 'events';
    } else if (path.includes('contact.html')) {
        return 'contact';
    } else if (path.includes('faq.html')) {
        return 'faq';
    } else {
        return 'home';
    }
}

// Add CSS animations dynamically
function addAnimationStyles() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .fade-in-up {
            animation: fadeInUp 0.8s ease-out forwards;
        }
        
        @keyframes subtleGlow {
            0% {
                box-shadow: 0 4px 15px rgba(7, 172, 192, 0.3);
            }
            50% {
                box-shadow: 0 8px 25px rgba(7, 172, 192, 0.5);
            }
            100% {
                box-shadow: 0 4px 15px rgba(7, 172, 192, 0.3);
            }
        }
        
        .animate-subtitle {
            animation: subtleGlow 3s infinite;
        }
    `;
    document.head.appendChild(style);
}

// Call this function to add the animations
addAnimationStyles();

