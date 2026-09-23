/**
 * Active Life Health Care Management Website
 * Main JavaScript file
 */

/**
 * Document ready event handler
 * Initialize all components when the DOM is fully loaded
 */
 document.addEventListener('DOMContentLoaded', function() {
    // Initialize core components
    initNavbar();
    initHeroSlider();
    initTestimonialSlider();
    initContactForm();
    initScrollAnimation();
    
    // Fix highlight content display issues
    fixBenefitHighlights();
    
    // Initialize enhanced components
    initBenefitCardAnimations();
    initServiceCardAnimations();
    
    // Add additional styling for animations
    addAnimationStyles();
    addServiceAnimationStyles();
    enhanceServiceItems();
});

/**
 * Fix Benefit Highlights Display
 * Ensures benefit highlight content is properly visible in hero sections
 */
function fixBenefitHighlights() {
    // Select all benefit highlight items
    const benefitItems = document.querySelectorAll('.benefit-highlight-item');
    
    if (benefitItems.length === 0) return;
    
    // Add specific styling to ensure content is visible
    const highlightFixStyles = document.createElement('style');
    highlightFixStyles.id = 'highlight-fix-styles';
    highlightFixStyles.textContent = `
        .benefit-highlight-item {
            display: flex !important;
            align-items: flex-start !important;
            gap: 1rem !important;
        }
        
        .highlight-icon {
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            flex-shrink: 0 !important;
            min-width: 50px !important;
            width: 50px !important;
            height: 50px !important;
        }
        
        .highlight-content {
            display: block !important;
            visibility: visible !important;
            opacity: 1 !important;
        }
        
        .highlight-content h3 {
            display: block !important;
            visibility: visible !important;
            opacity: 1 !important;
            color: white !important;
            font-size: 1.1rem !important;
            margin-bottom: 0.5rem !important;
        }
        
        .highlight-content p {
            display: block !important;
            visibility: visible !important;
            opacity: 1 !important;
            color: rgba(255, 255, 255, 0.8) !important;
            font-size: 0.9rem !important;
            margin-bottom: 0 !important;
            line-height: 1.5 !important;
        }
    `;
    document.head.appendChild(highlightFixStyles);
    
    // Force display and visibility for each highlight item
    benefitItems.forEach(item => {
        // Set explicit styles on the item
        item.style.display = 'flex';
        item.style.alignItems = 'flex-start';
        item.style.gap = '1rem';
        
        // Fix icon container
        const icon = item.querySelector('.highlight-icon');
        if (icon) {
            icon.style.display = 'flex';
            icon.style.alignItems = 'center';
            icon.style.justifyContent = 'center';
            icon.style.flexShrink = '0';
            icon.style.minWidth = '50px';
        }
        
        // Fix content container and text
        const content = item.querySelector('.highlight-content');
        if (content) {
            content.style.display = 'block';
            content.style.visibility = 'visible';
            content.style.opacity = '1';
            
            // Ensure heading is visible
            const heading = content.querySelector('h3');
            if (heading) {
                heading.style.display = 'block';
                heading.style.visibility = 'visible';
                heading.style.color = 'white';
                heading.style.fontSize = '1.1rem';
                heading.style.marginBottom = '0.5rem';
            }
            
            // Ensure paragraph is visible
            const paragraph = content.querySelector('p');
            if (paragraph) {
                paragraph.style.display = 'block';
                paragraph.style.visibility = 'visible';
                paragraph.style.color = 'rgba(255, 255, 255, 0.8)';
                paragraph.style.fontSize = '0.9rem';
                paragraph.style.marginBottom = '0';
            }
        }
    });
}

/**
 * Navigation Menu Functionality
 * Controls mobile menu toggle and scroll behavior
 */
 function initNavbar() {
    const navToggle = document.getElementById('navToggle');
    const mainNav = document.querySelector('.main-nav');
    const siteHeader = document.querySelector('.site-header');
    const navLinks = document.querySelectorAll('.nav-link');
    let menuOverlay;
    
    // Create menu overlay for mobile
    function createOverlay() {
        if (!document.querySelector('.nav-overlay')) {
            menuOverlay = document.createElement('div');
            menuOverlay.className = 'nav-overlay';
            document.body.appendChild(menuOverlay);
            
            menuOverlay.addEventListener('click', closeMenu);
        }
        return document.querySelector('.nav-overlay');
    }
    
    // Function to open mobile menu
    function openMenu() {
        navToggle.classList.add('active');
        mainNav.classList.add('active');
        document.body.classList.add('menu-open');
        createOverlay().classList.add('active');
    }
    
    // Function to close mobile menu
    function closeMenu() {
        navToggle.classList.remove('active');
        mainNav.classList.remove('active');
        document.body.classList.remove('menu-open');
        
        // Close all dropdowns when closing menu
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        if (menuOverlay) {
            menuOverlay.classList.remove('active');
        }
    }
    
    // Toggle mobile menu
    if (navToggle) {
        navToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            if (mainNav.classList.contains('active')) {
                closeMenu();
            } else {
                openMenu();
            }
        });
    }
    
    // Close mobile menu when clicking a regular nav link (not dropdown parent)
    navLinks.forEach(link => {
        if (!link.classList.contains('has-dropdown')) {
            link.addEventListener('click', closeMenu);
        }
    });
    
    // =============================================
    // MOBILE & DESKTOP DROPDOWN FUNCTIONALITY
    // =============================================
    
    const dropdownParents = document.querySelectorAll('.nav-item .has-dropdown');
    
    dropdownParents.forEach(link => {
        link.addEventListener('click', function(e) {
            const isMobile = window.innerWidth <= 768;
            
            if (isMobile) {
                // MOBILE: Toggle dropdown
                e.preventDefault();
                e.stopPropagation();
                
                const parentItem = this.closest('.nav-item');
                const wasActive = parentItem.classList.contains('active');
                
                // Close all other dropdowns
                document.querySelectorAll('.nav-item').forEach(item => {
                    if (item !== parentItem) {
                        item.classList.remove('active');
                    }
                });
                
                // Toggle current dropdown
                if (wasActive) {
                    parentItem.classList.remove('active');
                } else {
                    parentItem.classList.add('active');
                }
            }
            // DESKTOP: Let browser follow the link normally (hover handles dropdown)
        });
    });
    
    // Close dropdowns when clicking outside on mobile
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 768) {
            const isNavClick = e.target.closest('.main-nav');
            const isToggleClick = e.target.closest('#navToggle');
            
            if (!isNavClick && !isToggleClick) {
                document.querySelectorAll('.nav-item').forEach(item => {
                    item.classList.remove('active');
                });
            }
        }
    });
    
    // Close dropdowns when resizing from mobile to desktop
    let resizeTimeout;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(function() {
            if (window.innerWidth > 768) {
                document.querySelectorAll('.nav-item').forEach(item => {
                    item.classList.remove('active');
                });
            }
        }, 250);
    });
    
    // Close dropdown items when clicked (mobile)
    document.querySelectorAll('.dropdown-item').forEach(item => {
        item.addEventListener('click', function() {
            if (window.innerWidth <= 768) {
                closeMenu();
            }
        });
    });
    
    // Change header background on scroll
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            siteHeader.classList.add('scrolled');
        } else {
            siteHeader.classList.remove('scrolled');
        }
    });
    
    // Active link highlighting based on scroll position
    window.addEventListener('scroll', function() {
        const scrollPosition = window.scrollY + 100;
        
        document.querySelectorAll('section[id]').forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    });
}

/**
 * Hero Slider Functionality
 * Creates a rotating background slider for the hero section with smooth transitions
 */
function initHeroSlider() {
    const slides = document.querySelectorAll('.hero-slider .slide');
    let currentSlide = 0;
    let slideshowInterval;
    
    // Skip if no slides exist
    if (slides.length === 0) return;
    
    // Function to reset animation by forcing a reflow
    function resetAnimation(slide) {
        slide.style.animation = 'none';
        slide.offsetHeight; // Trigger reflow
        slide.style.animation = null;
    }
    
    // Function to transition to next slide
    function nextSlide() {
        // Remove active class from current slide
        slides[currentSlide].classList.remove('active');
        
        // Update current slide index
        currentSlide = (currentSlide + 1) % slides.length;
        
        // Reset animation for the new slide
        resetAnimation(slides[currentSlide]);
        
        // Add active class to new slide
        slides[currentSlide].classList.add('active');
    }
    
    // Start automatic slideshow
    function startSlideshow() {
        slideshowInterval = setInterval(nextSlide, 7000); // 7 seconds per slide
    }
    
    // Initialize with first slide active
    slides[0].classList.add('active');
    
    // Start the slideshow
    startSlideshow();
    
    // Add scroll indicator functionality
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
    
    // Pause slideshow when page is not visible to save resources
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            clearInterval(slideshowInterval);
        } else {
            startSlideshow();
        }
    });
}

/**
 * Testimonial Slider Functionality
 * Creates a smooth, fade-transition testimonial slider with dot navigation
 */
function initTestimonialSlider() {
    const testimonialsContainer = document.querySelector('.testimonials-slider');
    const testimonials = document.querySelectorAll('.testimonial-card');
    const dots = document.querySelectorAll('.testimonial-dots .dot');
    let currentSlide = 0;
    let interval;
    let isTransitioning = false;
    
    // Skip if no testimonials exist
    if (!testimonialsContainer || testimonials.length === 0) {
        return;
    }
    
    // Add necessary CSS to ensure smooth transitions
    addTestimonialStyles();
    
    // Initialize slider - set first testimonial as active, hide others
    testimonials.forEach((testimonial, index) => {
        // Reset any existing classes to start fresh
        testimonial.classList.remove('active', 'previous', 'next');
        
        if (index === 0) {
            testimonial.classList.add('active');
            testimonial.style.opacity = '1';
            testimonial.style.display = 'block';
            testimonial.style.position = 'relative';
            testimonial.style.transform = 'translateY(0)';
            testimonial.setAttribute('aria-hidden', 'false');
        } else {
            testimonial.classList.add('next');
            testimonial.style.opacity = '0';
            testimonial.style.display = 'none';
            testimonial.style.position = 'absolute';
            testimonial.style.transform = 'translateY(20px)';
            testimonial.setAttribute('aria-hidden', 'true');
        }
    });
    
    // Set first dot as active
    if (dots.length > 0) {
        dots[0].classList.add('active');
        dots[0].setAttribute('aria-selected', 'true');
    }
    
    // Function to smoothly transition to a specific testimonial
    function showTestimonial(index) {
        // Don't do anything if we're already transitioning or showing the requested slide
        if (isTransitioning || index === currentSlide) {
            return;
        }
        
        isTransitioning = true;
        
        // Get current and next testimonials
        const currentTestimonial = testimonials[currentSlide];
        const nextTestimonial = testimonials[index];
        
        // Update dots
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
            dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
        });
        
        // Prepare the next testimonial for animation
        nextTestimonial.style.display = 'block';
        nextTestimonial.style.position = 'absolute';
        nextTestimonial.style.top = '0';
        nextTestimonial.style.left = '0';
        nextTestimonial.style.width = '100%';
        nextTestimonial.style.transform = 'translateY(20px)';
        nextTestimonial.style.opacity = '0';
        nextTestimonial.style.zIndex = '1';
        
        // Force reflow to ensure the initial state is applied
        nextTestimonial.offsetHeight;
        
        // 1. First fade out the current testimonial
        currentTestimonial.style.transform = 'translateY(-20px)';
        currentTestimonial.style.opacity = '0';
        currentTestimonial.setAttribute('aria-hidden', 'true');
        
        // 2. After current testimonial has faded out, fade in the next one
        setTimeout(() => {
            // Update positioning for the old testimonial
            currentTestimonial.style.display = 'none';
            currentTestimonial.style.position = 'absolute';
            currentTestimonial.classList.remove('active');
            currentTestimonial.classList.add('previous');
            
            // Animate in the new testimonial
            nextTestimonial.style.position = 'relative';
            nextTestimonial.style.transform = 'translateY(0)';
            nextTestimonial.style.opacity = '1';
            nextTestimonial.style.zIndex = '2';
            nextTestimonial.classList.remove('next', 'previous');
            nextTestimonial.classList.add('active');
            nextTestimonial.setAttribute('aria-hidden', 'false');
            
            // Update the current slide index
            currentSlide = index;
            
            // Allow new transitions after this one completes
            setTimeout(() => {
                isTransitioning = false;
            }, 400);
        }, 400); // This timing should match your CSS transition duration
    }
    
    // Function to advance to the next testimonial
    function nextTestimonial() {
        let nextIndex = (currentSlide + 1) % testimonials.length;
        showTestimonial(nextIndex);
    }
    
    // Set up click handlers for the dots
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            // Don't do anything if we're already transitioning
            if (isTransitioning) return;
            
            // Clear the auto-rotation interval
            clearInterval(interval);
            
            // Show the selected testimonial
            showTestimonial(index);
            
            // Restart automatic rotation
            startAutoRotation();
        });
    });
    
    // Start automatic rotation
    function startAutoRotation() {
        clearInterval(interval);
        interval = setInterval(nextTestimonial, 8000); // 8 seconds per testimonial
    }
    
    // Initialize auto-rotation
    startAutoRotation();
    
    // Pause automatic rotation when page is not visible
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            clearInterval(interval);
        } else {
            startAutoRotation();
        }
    });
    
    // Add necessary styles for the transitions
    function addTestimonialStyles() {
        // Check if our styles already exist
        if (!document.getElementById('testimonial-transition-styles')) {
            const styleElement = document.createElement('style');
            styleElement.id = 'testimonial-transition-styles';
            styleElement.textContent = `
                .testimonials-slider {
                    position: relative;
                    min-height: 220px;
                }
                
                .testimonial-card {
                    transition: opacity 0.4s ease, transform 0.4s ease;
                }
                
                .testimonial-card.active {
                    opacity: 1;
                    transform: translateY(0);
                    z-index: 2;
                }
                
                .testimonial-card.next,
                .testimonial-card.previous {
                    opacity: 0;
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    z-index: 1;
                }
                
                .testimonial-card.next {
                    transform: translateY(20px);
                }
                
                .testimonial-card.previous {
                    transform: translateY(-20px);
                }
                
                .testimonial-dots .dot {
                    transition: width 0.3s ease, background-color 0.3s ease;
                }
                
                @media (max-width: 768px) {
                    .testimonials-slider {
                        min-height: 260px;
                    }
                }
                
                @media (max-width: 576px) {
                    .testimonials-slider {
                        min-height: 320px;
                    }
                }
            `;
            document.head.appendChild(styleElement);
        }
    }
}

/**
 * Contact Form Submission and Validation
 * Handles form validation and submission
 */
function initContactForm() {
    const contactForm = document.querySelector('.contact-form');
    if (!contactForm) return;

    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalBtnHTML = submitBtn ? submitBtn.innerHTML : '';

        // Basic validation (HTML5 `required` will catch most cases first,
        // but we double-check here in case someone bypasses it)
        const name = contactForm.querySelector('#name').value.trim();
        const email = contactForm.querySelector('#email').value.trim();
        const phone = contactForm.querySelector('#phone').value.trim();
        const message = contactForm.querySelector('#message').value.trim();
        const privacy = contactForm.querySelector('#privacy');

        if (!name || !email || !phone || !message) {
            showFormMessage('Please fill out all required fields.', 'error');
            return;
        }
        if (!validateEmail(email)) {
            showFormMessage('Please enter a valid email address.', 'error');
            return;
        }
        if (privacy && !privacy.checked) {
            showFormMessage('Please agree to the privacy policy.', 'error');
            return;
        }

        // Disable button and show sending state
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Sending... <i class="fas fa-spinner fa-spin" aria-hidden="true"></i>';
        }

        try {
            const response = await fetch(contactForm.action, {
                method: 'POST',
                body: new FormData(contactForm),
                headers: { 'Accept': 'application/json' }
            });

            if (response.ok) {
                showFormMessage('Your message has been sent successfully! We will contact you soon.', 'success');
                contactForm.reset();
            } else {
                const data = await response.json().catch(() => ({}));
                const errorMsg = (data.errors && data.errors.map(err => err.message).join(', '))
                    || 'There was a problem sending your message. Please try again or call us directly.';
                showFormMessage(errorMsg, 'error');
            }
        } catch (err) {
            showFormMessage('Network error. Please check your connection and try again.', 'error');
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHTML;
            }
        }
    });

    // Helper function to show form messages
    function showFormMessage(message, type) {
        let messageElement = document.querySelector('.form-message');

        if (!messageElement) {
            messageElement = document.createElement('div');
            messageElement.className = 'form-message';
            contactForm.insertAdjacentElement('beforebegin', messageElement);
        }

        messageElement.textContent = message;
        messageElement.className = `form-message ${type}`;
        messageElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        // Auto remove message after 6 seconds
        clearTimeout(messageElement._removeTimer);
        messageElement._removeTimer = setTimeout(() => {
            messageElement.remove();
        }, 6000);
    }

    // Email validation helper
    function validateEmail(email) {
        const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(String(email).toLowerCase());
    }
}

/**
 * Enhanced Service Card Animations
 */
function initServiceCardAnimations() {
    if ('IntersectionObserver' in window) {
        const serviceCards = document.querySelectorAll('.service-card');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    // Add staggered delay based on index
                    setTimeout(() => {
                        entry.target.classList.add('animate');
                    }, index * 100);
                    
                    // Unobserve after animation is triggered
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        serviceCards.forEach(card => {
            observer.observe(card);
        });
    } else {
        // Fallback for browsers that don't support IntersectionObserver
        document.querySelectorAll('.service-card').forEach(card => {
            card.classList.add('animate');
        });
    }
}

/**
 * Enhanced Benefit Card Animations
 */
function initBenefitCardAnimations() {
    if ('IntersectionObserver' in window) {
        const benefitCards = document.querySelectorAll('.benefit-card, .benefit-item');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    // Add staggered delay based on index
                    setTimeout(() => {
                        entry.target.classList.add('animate');
                    }, index * 100);
                    
                    // Unobserve after animation is triggered
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        benefitCards.forEach(card => {
            observer.observe(card);
        });
    } else {
        // Fallback for browsers that don't support IntersectionObserver
        document.querySelectorAll('.benefit-card, .benefit-item').forEach(card => {
            card.classList.add('animate');
        });
    }
}

/**
 * Scroll Animation for Elements
 * Adds animation to elements as they enter the viewport
 */
function initScrollAnimation() {
    // Check if IntersectionObserver is supported
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate');
                    // Unobserve after animation is triggered
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1
        });
        
        // Observe all elements that should be animated
        document.querySelectorAll('.benefit-card, .service-card, .contact-card, .benefit-item, .feature-item').forEach(element => {
            observer.observe(element);
        });
    } else {
        // Fallback for browsers that don't support IntersectionObserver
        document.querySelectorAll('.benefit-card, .service-card, .contact-card, .benefit-item, .feature-item').forEach(element => {
            element.classList.add('animate');
        });
    }
}

/**
 * Enhanced Service Items Animation
 * Improves the animation of service items to match benefit items
 */
function enhanceServiceItems() {
    if ('IntersectionObserver' in window) {
        const serviceItems = document.querySelectorAll('.service-item');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    // Add staggered delay based on index
                    setTimeout(() => {
                        entry.target.classList.add('service-animate');
                    }, index * 150);
                    
                    // Unobserve after animation is triggered
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });
        
        serviceItems.forEach(item => {
            observer.observe(item);
        });
    }
}

/**
 * Add necessary animation styles
 */
function addAnimationStyles() {
    // Check if styles already exist
    if (document.getElementById('animation-styles')) return;
    
    const style = document.createElement('style');
    style.id = 'animation-styles';
    style.textContent = `
        /* Entry Animations for Benefit Cards */
        .care-benefit-card {
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.6s ease, transform 0.6s ease, box-shadow 0.4s ease, border-color 0.4s ease;
        }
        
        .care-benefit-card.benefit-animate {
            opacity: 1;
            transform: translateY(0);
        }
        
        /* Entry Animations for Service Cards */
        .service-card {
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.6s ease, transform 0.6s ease, box-shadow 0.4s ease;
        }
        
        .service-card.animate {
            opacity: 1;
            transform: translateY(0);
        }
        
        /* Benefit and Service Items */
        .benefit-item, 
        .service-item {
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.6s ease, transform 0.6s ease, box-shadow 0.4s ease;
        }
        
        .benefit-item.animate, 
        .service-item.service-animate {
            opacity: 1;
            transform: translateY(0);
        }
    `;
    document.head.appendChild(style);
}

/**
 * Add additional styles for service item animations
 */
function addServiceAnimationStyles() {
    // Check if styles already exist
    if (document.getElementById('service-animation-styles')) return;
    
    const style = document.createElement('style');
    style.id = 'service-animation-styles';
    style.textContent = `
        .service-item {
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.6s ease, transform 0.6s ease, box-shadow 0.4s ease, border-color 0.4s ease;
        }
        
        .service-item.service-animate {
            opacity: 1;
            transform: translateY(0);
        }
    `;
    document.head.appendChild(style);
}

/**
 * Smooth Scrolling for Anchor Links
 * Provides smooth scrolling to section when clicking navigation links
 */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href');
        
        // Skip if it's just "#"
        if (targetId === '#') return;
        
        e.preventDefault();
        
        const targetElement = document.querySelector(targetId);
        
        if (targetElement) {
            // Get header height for offset
            const headerHeight = document.querySelector('header').offsetHeight;
            
            window.scrollTo({
                top: targetElement.offsetTop - headerHeight,
                behavior: 'smooth'
            });
        }
    });
});

/**
 * Additional CSS for JavaScript functionality
 * These styles are added via JavaScript for elements that require JS to function
 */
(function addFunctionalStyles() {
    const style = document.createElement('style');
    style.textContent = `
        /* Mobile menu toggle animation */
        .nav-toggle.active span:nth-child(1) {
            transform: translateY(9px) rotate(45deg);
        }
        
        .nav-toggle.active span:nth-child(2) {
            opacity: 0;
        }
        
        .nav-toggle.active span:nth-child(3) {
            transform: translateY(-9px) rotate(-45deg);
        }
        
        /* Disable body scroll when mobile menu is active */
        body.menu-open {
            overflow: hidden;
        }
        
        /* Header scroll state */
        header.scrolled {
            box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
        }
        
        /* Form message styling */
        .form-message {
            padding: 15px;
            border-radius: var(--radius-md);
            margin-bottom: 20px;
            font-weight: 500;
        }
        
        .form-message.success {
            background-color: rgba(76, 175, 80, 0.1);
            color: #4CAF50;
            border: 1px solid #4CAF50;
        }
        
        .form-message.error {
            background-color: rgba(255, 82, 82, 0.1);
            color: #FF5252;
            border: 1px solid #FF5252;
        }
        
        /* Animation classes */
        .benefit-card, .service-card, .contact-card, 
        .benefit-item, .feature-item {
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.6s ease, transform 0.6s ease;
        }
        
        .benefit-card.animate, .service-card.animate, 
        .contact-card.animate, .benefit-item.animate,
        .feature-item.animate {
            opacity: 1;
            transform: translateY(0);
        }
    `;
    document.head.appendChild(style);
})();

/**
 * Active Life Health Care Management Events Page
 * JavaScript functionality for the events page
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize components
    initGallerySlider();
    initEventDetails();
    initLightbox();
    initCalendar();
});

/**
 * Gallery Slider Functionality
 * Handles the main rotating gallery at the top of the page
 */
function initGallerySlider() {
    const slides = document.querySelectorAll('.gallery-slide');
    const indicators = document.querySelectorAll('.indicator');
    const prevBtn = document.querySelector('.gallery-prev');
    const nextBtn = document.querySelector('.gallery-next');
    let currentSlide = 0;
    let slideshowInterval;
    let isTransitioning = false;

    // Skip if no slides exist
    if (slides.length === 0) return;

    // Function to show a specific slide
    function showSlide(index) {
        if (isTransitioning) return;
        isTransitioning = true;

        // Hide current slide
        slides[currentSlide].classList.remove('active');
        indicators[currentSlide].classList.remove('active');

        // Update current slide index
        currentSlide = index;

        // Show new slide
        slides[currentSlide].classList.add('active');
        indicators[currentSlide].classList.add('active');

        // Reset transition flag after animation completes
        setTimeout(() => {
            isTransitioning = false;
        }, 800); // Match this with your CSS transition time
    }

    // Function to show next slide
    function nextSlide() {
        let nextIndex = (currentSlide + 1) % slides.length;
        showSlide(nextIndex);
    }

    // Function to show previous slide
    function prevSlide() {
        let prevIndex = (currentSlide - 1 + slides.length) % slides.length;
        showSlide(prevIndex);
    }

    // Set up event handlers
    if (prevBtn) {
        prevBtn.addEventListener('click', function(e) {
            e.preventDefault();
            clearInterval(slideshowInterval);
            prevSlide();
            startAutoSlide();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', function(e) {
            e.preventDefault();
            clearInterval(slideshowInterval);
            nextSlide();
            startAutoSlide();
        });
    }

    // Set up indicators
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', function() {
            if (currentSlide === index) return;
            clearInterval(slideshowInterval);
            showSlide(index);
            startAutoSlide();
        });
    });

    // Add keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowLeft') {
            clearInterval(slideshowInterval);
            prevSlide();
            startAutoSlide();
        } else if (e.key === 'ArrowRight') {
            clearInterval(slideshowInterval);
            nextSlide();
            startAutoSlide();
        }
    });

    // Add touch swipe functionality
    let touchStartX = 0;
    let touchEndX = 0;
    
    const gallerySlider = document.querySelector('.gallery-slider');
    if (gallerySlider) {
        gallerySlider.addEventListener('touchstart', e => {
            touchStartX = e.changedTouches[0].screenX;
        }, {passive: true});
        
        gallerySlider.addEventListener('touchend', e => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, {passive: true});
    }
    
    function handleSwipe() {
        const swipeThreshold = 50;
        if (touchEndX < touchStartX - swipeThreshold) {
            // Swipe left
            clearInterval(slideshowInterval);
            nextSlide();
            startAutoSlide();
        } else if (touchEndX > touchStartX + swipeThreshold) {
            // Swipe right
            clearInterval(slideshowInterval);
            prevSlide();
            startAutoSlide();
        }
    }

    // Auto-play functionality
    function startAutoSlide() {
        clearInterval(slideshowInterval);
        slideshowInterval = setInterval(nextSlide, 6000); // Change slide every 6 seconds
    }

    // Start auto-rotation
    startAutoSlide();

    // Pause automatic rotation when page is not visible
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            clearInterval(slideshowInterval);
        } else {
            startAutoSlide();
        }
    });
}

/**
 * Event Details Toggle
 * Handles expanding and collapsing event details sections
 */
function initEventDetails() {
    const toggleButtons = document.querySelectorAll('.toggle-event-details');
    
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            const eventDetails = document.getElementById(this.getAttribute('aria-controls'));
            const isExpanded = this.getAttribute('aria-expanded') === 'true';
            
            // Toggle the aria-expanded state
            this.setAttribute('aria-expanded', !isExpanded);
            
            // Toggle the details section visibility
            if (isExpanded) {
                eventDetails.classList.remove('active');
                this.innerHTML = 'View Details <i class="fas fa-chevron-down"></i>';
            } else {
                eventDetails.classList.add('active');
                this.innerHTML = 'Hide Details <i class="fas fa-chevron-up"></i>';
            }
        });
    });
}

/**
 * Lightbox Functionality
 * Handles opening images in a full-screen lightbox
 */
function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    // Exit early if the page doesn't have a lightbox (only events.html does)
    if (!lightbox) return;

    const lightboxImage = lightbox.querySelector('.lightbox-image');
    const lightboxCaption = lightbox.querySelector('.lightbox-caption');
    const lightboxClose = lightbox.querySelector('.lightbox-close');
    const lightboxPrev = lightbox.querySelector('.lightbox-prev');
    const lightboxNext = lightbox.querySelector('.lightbox-next');
    
    let currentGallery = [];
    let currentIndex = 0;
    
    // Add click event to all gallery images
    const galleryImageContainers = document.querySelectorAll('.event-image, .event-gallery-item');
    
    galleryImageContainers.forEach(container => {
        container.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Determine which gallery this belongs to
            const galleryName = this.dataset.gallery || 'main';
            
            // Collect all images in this gallery
            if (galleryName === 'main') {
                // For the main slider gallery
                currentGallery = Array.from(document.querySelectorAll('.gallery-slide')).map(slide => {
                    const img = slide.querySelector('img');
                    const caption = slide.querySelector('.gallery-caption');
                    return {
                        src: img.src,
                        alt: img.alt,
                        caption: caption ? caption.textContent.trim() : ''
                    };
                });
                
                // Find index of current active slide
                currentIndex = Array.from(document.querySelectorAll('.gallery-slide')).findIndex(
                    slide => slide.classList.contains('active')
                );
            } else {
                // For event detail galleries
                const galleryItems = document.querySelectorAll(`.event-gallery-item[data-gallery="${galleryName}"], .event-image[data-gallery="${galleryName}"]`);
                currentGallery = Array.from(galleryItems).map(item => {
                    const img = item.querySelector('img');
                    return {
                        src: item.dataset.src || img.src,
                        alt: img.alt,
                        caption: img.alt
                    };
                });
                
                // Find index of clicked item
                currentIndex = Array.from(galleryItems).indexOf(this);
            }
            
            // If it's a gallery item
            if (this.classList.contains('event-gallery-item')) {
                currentIndex = Array.from(this.parentNode.children).indexOf(this);
            }
            
            // Show the lightbox
            showLightboxImage(currentIndex);
            // Show lightbox and prevent scrolling
            lightbox.classList.add('active');
            document.body.classList.add('lightbox-open');
        });
    });
    

    // Function to show image in lightbox
    function showLightboxImage(index) {
        if (index < 0 || index >= currentGallery.length) return;
        
        // Update current index
        currentIndex = index;
        
        // Set image source and alt
        lightboxImage.src = currentGallery[index].src;
        lightboxImage.alt = currentGallery[index].alt;
        
        // Set caption if available
        if (currentGallery[index].caption) {
            lightboxCaption.textContent = currentGallery[index].caption;
            lightboxCaption.style.display = 'block';
        } else {
            lightboxCaption.style.display = 'none';
        }
    }
    
    // Close lightbox
    lightboxClose.addEventListener('click', function() {
        closeLightbox();
    });
    
    // Click outside to close
    lightbox.addEventListener('click', function(e) {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });
    
    function closeLightbox() {
    lightbox.classList.remove('active');
    // Re-enable scrolling using class method
    document.body.classList.remove('lightbox-open');
    }
    
    // Previous image
    lightboxPrev.addEventListener('click', function() {
        let prevIndex = (currentIndex - 1 + currentGallery.length) % currentGallery.length;
        showLightboxImage(prevIndex);
    });
    
    // Next image
    lightboxNext.addEventListener('click', function() {
        let nextIndex = (currentIndex + 1) % currentGallery.length;
        showLightboxImage(nextIndex);
    });
    
    // Keyboard navigation for lightbox
    document.addEventListener('keydown', function(e) {
        if (!lightbox.classList.contains('active')) return;
        
        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowLeft') {
            let prevIndex = (currentIndex - 1 + currentGallery.length) % currentGallery.length;
            showLightboxImage(prevIndex);
        } else if (e.key === 'ArrowRight') {
            let nextIndex = (currentIndex + 1) % currentGallery.length;
            showLightboxImage(nextIndex);
        }
    });
}

/**
 * Calendar Functionality
 * Handles the interactive calendar display
 */
function initCalendar() {
    const prevMonthBtn = document.querySelector('.prev-month');
    const nextMonthBtn = document.querySelector('.next-month');
    const currentMonthElem = document.querySelector('.current-month');
    
    if (!currentMonthElem) return;
    
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    // Get current date information
    let currentDate = new Date();
    let currentMonth = currentDate.getMonth();
    let currentYear = currentDate.getFullYear();
    
    // Update calendar title
    function updateCalendarTitle() {
        currentMonthElem.textContent = `${months[currentMonth]} ${currentYear}`;
    }
    
    // Initialize with current month on page load
    updateCalendarTitle();
    
    // Event handlers for month navigation
    if (prevMonthBtn) {
        prevMonthBtn.addEventListener('click', function() {
            currentMonth--;
            if (currentMonth < 0) {
                currentMonth = 11;
                currentYear--;
            }
            updateCalendarTitle();
            // In a real implementation, you would regenerate the calendar here
        });
    }
    
    if (nextMonthBtn) {
        nextMonthBtn.addEventListener('click', function() {
            currentMonth++;
            if (currentMonth > 11) {
                currentMonth = 0;
                currentYear++;
            }
            updateCalendarTitle();
            // In a real implementation, you would regenerate the calendar here
        });
    }
    
    // Add hover behavior to event dots for showing event name
    const eventDots = document.querySelectorAll('.event-dot');
    
    eventDots.forEach(dot => {
        const eventName = dot.getAttribute('data-event');
        if (!eventName) return;
        
        // Create tooltip element
        const tooltip = document.createElement('div');
        tooltip.className = 'event-tooltip';
        tooltip.textContent = eventName;
        tooltip.style.position = 'absolute';
        tooltip.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        tooltip.style.color = 'white';
        tooltip.style.padding = '5px 10px';
        tooltip.style.borderRadius = '4px';
        tooltip.style.fontSize = '0.8rem';
        tooltip.style.bottom = '100%';
        tooltip.style.left = '50%';
        tooltip.style.transform = 'translateX(-50%)';
        tooltip.style.marginBottom = '5px';
        tooltip.style.zIndex = '10';
        tooltip.style.opacity = '0';
        tooltip.style.visibility = 'hidden';
        tooltip.style.transition = 'opacity 0.3s ease, visibility 0.3s ease';
        
        dot.appendChild(tooltip);
        
        dot.addEventListener('mouseenter', function() {
            tooltip.style.opacity = '1';
            tooltip.style.visibility = 'visible';
        });
        
        dot.addEventListener('mouseleave', function() {
            tooltip.style.opacity = '0';
            tooltip.style.visibility = 'hidden';
        });
    });
    
    // Mark the current day on the calendar (if it's in the current month view)
    const today = new Date().getDate();
    const calendarCells = document.querySelectorAll('.calendar-table td');
    
    calendarCells.forEach(cell => {
        if (parseInt(cell.textContent) === today) {
            cell.style.backgroundColor = 'rgba(var(--primary-rgb), 0.1)';
            cell.style.fontWeight = 'bold';
        }
    });
}

/**
 * Add custom animation behaviors
 */
function animateOnScroll() {
    const animatedElements = document.querySelectorAll('.gallery-slider-container, .event-card, .calendar-container');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    animatedElements.forEach(element => {
        // Set initial state
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        
        // Observe element
        observer.observe(element);
    });
    
    // Add CSS for animated elements
    const style = document.createElement('style');
    style.textContent = `
        .animate-in {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
    `;
    document.head.appendChild(style);
}

// Initialize animations
animateOnScroll();

/**
 * Smooth scrolling for anchor links
 */
document.addEventListener('DOMContentLoaded', function() {
    // Add smooth scrolling to anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            
            // Skip if it's just "#"
            if (targetId === '#') return;
            
            e.preventDefault();
            
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                // Get header height for offset
                const headerHeight = document.querySelector('.site-header').offsetHeight;
                
                window.scrollTo({
                    top: targetElement.offsetTop - headerHeight - 20,
                    behavior: 'smooth'
                });
            }
        });
    });
});

// Add this to a script tag at the bottom of your HTML files or to your main.js
document.addEventListener('DOMContentLoaded', function() {
    // Function to equalize heights of benefit highlight items
    function equalizeHighlights() {
        // Get all highlight items in hero section
        const items = document.querySelectorAll('.hero .benefit-highlight-item');
        
        // Skip if no items or on mobile view
        if (items.length === 0 || window.innerWidth <= 768) return;
        
        // Reset heights to auto
        items.forEach(item => {
            item.style.height = 'auto';
        });
        
        // Delay to ensure rendering
        setTimeout(() => {
            // Find tallest item
            let maxHeight = 0;
            items.forEach(item => {
                const height = item.offsetHeight;
                if (height > maxHeight) {
                    maxHeight = height;
                }
            });
            
            // Set all items to the same height
            if (maxHeight > 0) {
                items.forEach(item => {
                    item.style.height = maxHeight + 'px';
                });
            }
        }, 50);
    }
    
    // Run on page load
    equalizeHighlights();
    
    // Run on window resize
    window.addEventListener('resize', equalizeHighlights);
    
    // Ensure visibility with a slight delay
    setTimeout(function() {
        document.querySelectorAll('.hero .benefit-highlight-item, .hero .highlight-content, .hero .highlight-icon').forEach(el => {
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        });
        
        document.querySelectorAll('.hero .highlight-content h3, .hero .highlight-content p').forEach(el => {
            el.style.visibility = 'visible';
            el.style.opacity = '1';
            el.style.display = 'block';
        });
    }, 100);
});

/**
 * Enhanced Event Details Toggle
 * Handles expanding and collapsing event details sections with smooth animations
 */
function initEventDetails() {
    const toggleButtons = document.querySelectorAll('.toggle-event-details');
    
    toggleButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const eventDetails = document.getElementById(this.getAttribute('aria-controls'));
            const isExpanded = this.getAttribute('aria-expanded') === 'true';
            
            if (isExpanded) {
                // Collapse
                this.setAttribute('aria-expanded', 'false');
                this.innerHTML = 'Event Details <i class="fas fa-chevron-down"></i>';
                eventDetails.classList.remove('expanded');
                
                // Remove expanded styles from button
                this.style.borderRadius = '50px';
                this.style.borderBottom = '2px solid var(--primary)';
                this.style.marginBottom = '0';
            } else {
                // Expand
                this.setAttribute('aria-expanded', 'true');
                this.innerHTML = 'Hide Details <i class="fas fa-chevron-up"></i>';
                eventDetails.classList.add('expanded');
                
                // Add expanded styles to button
                this.style.borderRadius = '50px 50px 0 0';
                this.style.borderBottom = 'none';
                this.style.marginBottom = '0';
            }
        });
    });
}

/**
 * Enhanced Gallery Button Functionality
 * Handles opening images in lightbox from event cards
 */
function initGalleryButtons() {
    const galleryButtons = document.querySelectorAll('.expand-gallery-btn');
    
    galleryButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const galleryType = this.getAttribute('data-gallery');
            const galleryElement = document.querySelector(`[data-gallery="${galleryType}"].hidden-gallery`);
            
            if (galleryElement) {
                const images = galleryElement.querySelectorAll('img');
                if (images.length > 0) {
                    // Open lightbox with first image
                    openLightbox(images[0].src, images[0].getAttribute('data-caption'), galleryType);
                }
            }
        });
    });
}

/**
 * Enhanced Lightbox functionality
 */
function openLightbox(imageSrc, caption, gallery) {
    // Create or update lightbox
    let lightbox = document.getElementById('lightbox');
    if (!lightbox) {
        lightbox = createLightbox();
    }
    
    const lightboxImage = lightbox.querySelector('.lightbox-image');
    const lightboxCaption = lightbox.querySelector('.lightbox-caption');
    
    lightboxImage.src = imageSrc;
    lightboxImage.alt = caption || '';
    lightboxCaption.textContent = caption || '';
    
    // Store current gallery for navigation
    lightbox.setAttribute('data-current-gallery', gallery);
    lightbox.setAttribute('data-current-index', '0');
    
    // Show lightbox
    lightbox.classList.add('active');
    document.body.classList.add('lightbox-open');
    
    // Setup navigation
    setupLightboxNavigation(lightbox, gallery);
}

function createLightbox() {
    const lightbox = document.createElement('div');
    lightbox.id = 'lightbox';
    lightbox.className = 'lightbox';
    lightbox.innerHTML = `
        <div class="lightbox-content">
            <button class="lightbox-close" aria-label="Close lightbox">
                <i class="fas fa-times"></i>
            </button>
            <div class="lightbox-container">
                <img src="" alt="" class="lightbox-image">
            </div>
            <div class="lightbox-controls">
                <button class="lightbox-nav lightbox-prev" aria-label="Previous image">
                    <i class="fas fa-chevron-left"></i>
                </button>
                <button class="lightbox-nav lightbox-next" aria-label="Next image">
                    <i class="fas fa-chevron-right"></i>
                </button>
            </div>
            <div class="lightbox-caption"></div>
        </div>
    `;
    
    document.body.appendChild(lightbox);
    
    // Close lightbox functionality
    lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function(e) {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (lightbox.classList.contains('active')) {
            if (e.key === 'Escape') {
                closeLightbox();
            } else if (e.key === 'ArrowLeft') {
                navigateLightbox('prev');
            } else if (e.key === 'ArrowRight') {
                navigateLightbox('next');
            }
        }
    });
    
    return lightbox;
}

function setupLightboxNavigation(lightbox, gallery) {
    const prevButton = lightbox.querySelector('.lightbox-prev');
    const nextButton = lightbox.querySelector('.lightbox-next');
    
    prevButton.onclick = () => navigateLightbox('prev');
    nextButton.onclick = () => navigateLightbox('next');
}

function navigateLightbox(direction) {
    const lightbox = document.getElementById('lightbox');
    const gallery = lightbox.getAttribute('data-current-gallery');
    const currentIndex = parseInt(lightbox.getAttribute('data-current-index'));
    
    const galleryElement = document.querySelector(`[data-gallery="${gallery}"].hidden-gallery`);
    const images = galleryElement.querySelectorAll('img');
    
    let newIndex;
    if (direction === 'next') {
        newIndex = (currentIndex + 1) % images.length;
    } else {
        newIndex = currentIndex === 0 ? images.length - 1 : currentIndex - 1;
    }
    
    const newImage = images[newIndex];
    const lightboxImage = lightbox.querySelector('.lightbox-image');
    const lightboxCaption = lightbox.querySelector('.lightbox-caption');
    
    // Add fade transition
    lightboxImage.style.opacity = '0';
    
    setTimeout(() => {
        lightboxImage.src = newImage.src;
        lightboxImage.alt = newImage.getAttribute('data-caption') || '';
        lightboxCaption.textContent = newImage.getAttribute('data-caption') || '';
        lightboxImage.style.opacity = '1';
    }, 150);
    
    lightbox.setAttribute('data-current-index', newIndex.toString());
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('active');
    document.body.classList.remove('lightbox-open');
}

/**
 * Smooth scroll animation for event cards
 */
function initEventCardAnimations() {
    if ('IntersectionObserver' in window) {
        const eventCards = document.querySelectorAll('.event-card');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    // Add staggered delay based on index
                    setTimeout(() => {
                        entry.target.classList.add('animate');
                    }, index * 200);
                    
                    // Unobserve after animation is triggered
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        eventCards.forEach(card => {
            // Set initial state
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            
            observer.observe(card);
        });
        
        // Add CSS for animated state
        const style = document.createElement('style');
        style.textContent = `
            .event-card.animate {
                opacity: 1 !important;
                transform: translateY(0) !important;
            }
        `;
        document.head.appendChild(style);
    }
}
 
// Initialize all event functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initEventDetails();
    initGalleryButtons();
    initEventCardAnimations();
    initCalendar();
});

/**
 * Floating Back Button - Show on scroll
 * Controls visibility of floating back button on service pages
 */
function initFloatingBackButton() {
    const floatingButton = document.querySelector('.floating-back-button');
    
    if (!floatingButton) return; // Exit if button doesn't exist on page
    
    let lastScrollTop = 0;
    const showAfterScroll = 300; // Show after scrolling 300px
    
    function handleScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Show button after scrolling past threshold
        if (scrollTop > showAfterScroll) {
            floatingButton.classList.add('visible');
        } else {
            floatingButton.classList.remove('visible');
        }
        
        lastScrollTop = scrollTop;
    }
    
    // Listen for scroll events with throttling
    let scrollTimeout;
    window.addEventListener('scroll', function() {
        if (scrollTimeout) {
            clearTimeout(scrollTimeout);
        }
        scrollTimeout = setTimeout(handleScroll, 10);
    });
    
    // Initial check
    handleScroll();
}

// Initialize floating back button when DOM is ready
document.addEventListener('DOMContentLoaded', initFloatingBackButton);