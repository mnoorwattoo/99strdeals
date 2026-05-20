/*
  =========================================
  99STRDEALS CORE INTERACTION ENGINE
  Premium Multi-Page Javascript Systems
  =========================================
*/

document.addEventListener('DOMContentLoaded', () => {
    
    // ═══════════════════════════════════════════ //
    // 1. PRELOADER ENGINE                         //
    // ═══════════════════════════════════════════ //
    const preloader = document.getElementById('preloader');
    if (preloader) {
        window.addEventListener('load', () => {
            preloader.style.opacity = '0';
            preloader.style.visibility = 'hidden';
            setTimeout(() => {
                preloader.remove();
            }, 600);
        });
        
        // Safety timeout (in case assets take too long)
        setTimeout(() => {
            if (preloader) {
                preloader.style.opacity = '0';
                preloader.style.visibility = 'hidden';
            }
        }, 3000);
    }

    // ═══════════════════════════════════════════ //
    // 2. NAV BAR & SCROLLING CONTROLS             //
    // ═══════════════════════════════════════════ //
    const navbar = document.getElementById('navbar');
    
    const handleScroll = () => {
        if (window.scrollY > 50) {
            navbar.classList.add('navbar-scrolled');
        } else {
            navbar.classList.remove('navbar-scrolled');
        }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Run once in case user loads page scrolled down

    // Highlight current page navigation
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        const linkHref = link.getAttribute('href');
        if (!linkHref) return;
        
        // Strip hash and parameters to get target file/slug
        const cleanHref = linkHref.split('#')[0].split('?')[0].replace(/^\//, '').replace(/\.html$/, '');
        const cleanPath = currentPath.split('#')[0].split('?')[0].replace(/^\//, '').replace(/\.html$/, '');
        
        // Resolve home equivalents
        const isHomeHref = cleanHref === '' || cleanHref === 'index';
        const isHomePath = cleanPath === '' || cleanPath === 'index';
        
        let isActive = false;
        
        if (isHomeHref && isHomePath) {
            // Only highlight home links if they are the exact home route (not anchor links)
            isActive = !linkHref.includes('#');
        } else {
            // For other subpages, match the slug exactly
            isActive = (cleanHref === cleanPath && cleanHref !== '');
        }
        
        if (isActive) {
            link.classList.add('nav-link-active');
        } else {
            link.classList.remove('nav-link-active');
        }
    });

    // ═══════════════════════════════════════════ //
    // 3. RESPONSIVE MOBILE NAVIGATION             //
    // ═══════════════════════════════════════════ //
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('nav-menu-open');
            hamburger.classList.toggle('hamburger-active');
            
            // Hamburger icon lines transforms
            const lines = hamburger.querySelectorAll('.hamburger-line');
            if (hamburger.classList.contains('hamburger-active')) {
                lines[0].style.transform = 'translateY(8px) rotate(45deg)';
                lines[1].style.opacity = '0';
                lines[2].style.transform = 'translateY(-8px) rotate(-45deg)';
            } else {
                lines[0].style.transform = 'none';
                lines[1].style.opacity = '1';
                lines[2].style.transform = 'none';
            }
        });
        
        // Close menu if link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('nav-menu-open');
                hamburger.classList.remove('hamburger-active');
                const lines = hamburger.querySelectorAll('.hamburger-line');
                lines.forEach(l => l.style.transform = 'none');
                lines[1].style.opacity = '1';
            });
        });
    }

    // ═══════════════════════════════════════════ //
    // 4. INTERSECTION OBSERVER ANIMATION REVEALS  //
    // ═══════════════════════════════════════════ //
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    
    if ('IntersectionObserver' in window) {
        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -80px 0px', // Trigger slightly before screen entry
            threshold: 0.1
        };
        
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                    
                    // If this element is a stats counter, trigger count-up
                    if (entry.target.classList.contains('counter-trigger')) {
                        const counters = entry.target.querySelectorAll('.counter');
                        counters.forEach(c => startCounting(c));
                    }
                    
                    // Stop observing once animated to save cycles
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        
        animatedElements.forEach(el => observer.observe(el));
        
        // Connect stat stats section container if it exists
        const statsSection = document.querySelector('.hero-stats');
        if (statsSection) {
            statsSection.classList.add('counter-trigger');
        }
        const caseStudyMetrics = document.querySelector('.case-study-metrics');
        if (caseStudyMetrics) {
            caseStudyMetrics.classList.add('counter-trigger');
        }
    } else {
        // Fallback for older browsers
        animatedElements.forEach(el => el.classList.add('animated'));
        const counters = document.querySelectorAll('.counter');
        counters.forEach(c => startCounting(c));
    }

    // Count Up Logic
    function startCounting(element) {
        const target = parseFloat(element.getAttribute('data-target'));
        const suffix = element.getAttribute('data-suffix') || '';
        const duration = 2000; // 2 seconds animation
        const startTime = performance.now();
        
        const updateCount = (currentTime) => {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            
            // Easing function (easeOutQuad)
            const easeProgress = progress * (2 - progress);
            const currentValue = easeProgress * target;
            
            if (target % 1 === 0) {
                element.textContent = Math.floor(currentValue) + suffix;
            } else {
                element.textContent = currentValue.toFixed(1) + suffix;
            }
            
            if (progress < 1) {
                requestAnimationFrame(updateCount);
            } else {
                element.textContent = target + suffix;
            }
        };
        
        requestAnimationFrame(updateCount);
    }

    // ═══════════════════════════════════════════ //
    // 5. INTERACTIVE MOCK CALENDAR UI            //
    // ═══════════════════════════════════════════ //
    const calendarDaysGrid = document.getElementById('calendar-days-grid');
    const selectedDateLabel = document.getElementById('selected-date-label');
    const timeSlotsGrid = document.getElementById('time-slots-grid');
    const calendarMonthLabel = document.getElementById('calendar-month-label');
    const bookingDateInput = document.getElementById('booking-date');
    const bookingTimeInput = document.getElementById('booking-time');
    
    if (calendarDaysGrid && calendarMonthLabel) {
        
        // Standard static date population for a modern, functional mock
        const daysInMonth = 31;
        const startDayOffset = 4; // Starts on a Thursday (1-indexed offset)
        const activeMonth = "June 2026";
        calendarMonthLabel.textContent = activeMonth;
        
        let selectedDayElement = null;
        
        // Blank cells before the 1st
        for (let i = 0; i < startDayOffset; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.className = 'calendar-date-cell calendar-date-inactive';
            emptyCell.textContent = '';
            calendarDaysGrid.appendChild(emptyCell);
        }
        
        // Fill dates
        for (let day = 1; day <= daysInMonth; day++) {
            const dateCell = document.createElement('div');
            dateCell.className = 'calendar-date-cell calendar-date-active';
            
            // Make weekends inactive for standard B2B calls
            const dayOfWeek = (day + startDayOffset - 1) % 7;
            if (dayOfWeek === 0 || dayOfWeek === 6) {
                dateCell.classList.add('calendar-date-inactive');
            }
            
            dateCell.textContent = day;
            
            // Set some default dates as unavailable/selected
            if (day === 8) {
                dateCell.classList.add('calendar-date-selected');
                selectedDayElement = dateCell;
                updateSelectedDate(day);
            }
            
            dateCell.addEventListener('click', () => {
                if (dateCell.classList.contains('calendar-date-inactive')) return;
                
                if (selectedDayElement) {
                    selectedDayElement.classList.remove('calendar-date-selected');
                }
                
                dateCell.classList.add('calendar-date-selected');
                selectedDayElement = dateCell;
                updateSelectedDate(day);
            });
            
            calendarDaysGrid.appendChild(dateCell);
        }
        
        // Mock time slot generation
        const timeSlots = ["09:00 AM", "10:30 AM", "01:00 PM", "02:30 PM", "04:00 PM"];
        let selectedTimeButton = null;
        
        function updateSelectedDate(day) {
            const formattedDate = `Friday, June ${day}, 2026`;
            if (selectedDateLabel) {
                selectedDateLabel.textContent = formattedDate;
            }
            if (bookingDateInput) {
                bookingDateInput.value = `2026-06-${day.toString().padStart(2, '0')}`;
            }
            
            // Reset slots
            timeSlotsGrid.innerHTML = '';
            timeSlots.forEach((slot, index) => {
                const btn = document.createElement('div');
                btn.className = 'time-slot-btn';
                
                // Mock index 1 as occupied on day 8
                if (day === 8 && index === 1) {
                    btn.style.opacity = '0.3';
                    btn.style.pointerEvents = 'none';
                    btn.style.textDecoration = 'line-through';
                }
                
                btn.textContent = slot;
                
                btn.addEventListener('click', () => {
                    if (selectedTimeButton) {
                        selectedTimeButton.classList.remove('time-slot-selected');
                    }
                    btn.classList.add('time-slot-selected');
                    selectedTimeButton = btn;
                    
                    if (bookingTimeInput) {
                        bookingTimeInput.value = slot;
                    }
                });
                
                timeSlotsGrid.appendChild(btn);
            });
        }
    }

    // ═══════════════════════════════════════════ //
    // 6. DIRECT RESPONSE FORM HANDLER             //
    // ═══════════════════════════════════════════ //
    
    // Quick Intake CTA on Homepage (Form redirect)
    const ctaForm = document.getElementById('cta-form');
    if (ctaForm) {
        ctaForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('cta-email');
            if (emailInput && emailInput.value) {
                // Store email locally and redirect to contact page to autofill
                localStorage.setItem('lead_email', emailInput.value);
                window.location.href = '/contact';
            }
        });
    }

    // Comprehensive Contact/Audit Lead Form
    const leadForm = document.getElementById('contact-lead-form');
    const formCard = document.getElementById('form-card-container');
    
    // Autofill email from quick CTA if stored
    const storedEmail = localStorage.getItem('lead_email');
    const emailField = document.getElementById('form-email');
    if (storedEmail && emailField) {
        emailField.value = storedEmail;
        localStorage.removeItem('lead_email'); // Clean up
    }
    
    if (leadForm && formCard) {
        leadForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Check form inputs
            const submitBtn = leadForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerHTML;
            
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <svg class="spinner" width="20" height="20" viewBox="0 0 50 50" style="animation: rotate 2s linear infinite; margin-right: 8px;">
                    <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" style="stroke-dasharray: 80, 200; stroke-dashoffset: 0;"></circle>
                </svg>
                <span>Analyzing Operations...</span>
            `;
            
            // Spinner animation styles injection
            if (!document.getElementById('spinner-styles')) {
                const style = document.createElement('style');
                style.id = 'spinner-styles';
                style.textContent = `
                    @keyframes rotate { 100% { transform: rotate(360deg); } }
                `;
                document.head.appendChild(style);
            }
            
            // Simulate direct-response CRM submission delay (1.8 seconds)
            setTimeout(() => {
                formCard.style.opacity = '0';
                formCard.style.transform = 'translateY(10px)';
                
                setTimeout(() => {
                    // Populate success HTML
                    formCard.innerHTML = `
                        <div class="form-success-container animate-on-scroll scale-in animated">
                            <div class="success-icon-wrapper">
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                                    <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                            </div>
                            <h3 class="success-title text-gradient">Audit Requested!</h3>
                            <p class="success-text">
                                We have captured your strategy intake request. An STR operations partner will review your listing channels and email you a customized growth audit within 24 hours.
                            </p>
                            <div style="margin-top: 30px;">
                                <a href="/" class="btn btn-secondary">
                                    <span>Return to Homepage</span>
                                </a>
                            </div>
                        </div>
                    `;
                    formCard.style.opacity = '1';
                    formCard.style.transform = 'translateY(0)';
                }, 300);
                
            }, 1800);
        });
    }
});
