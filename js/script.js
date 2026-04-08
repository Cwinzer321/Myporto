document.addEventListener('DOMContentLoaded', () => {

    /* =========================================
       1. MOBILE NAVIGATION TOGGLE
    ========================================= */
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-links a');

    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        // Toggle icon between bars and times (close)
        const icon = hamburger.querySelector('i');
        if (navLinks.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });

    // Close mobile menu when a link is clicked
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navLinks.classList.remove('active');
            const icon = hamburger.querySelector('i');
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        });
    });

    /* =========================================
       2. STICKY NAVBAR ON SCROLL
    ========================================= */
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    /* =========================================
       3. ACTIVE NAV LINK ON SCROLL
    ========================================= */
    const sections = document.querySelectorAll('section, header');
    
    window.addEventListener('scroll', () => {
        let current = '';
        const scrollY = window.pageYOffset;

        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop - 100;
            
            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === `#${current}`) {
                item.classList.add('active');
            }
        });
    });

    /* =========================================
       4. TYPEWRITER EFFECT
    ========================================= */
    const typeWriterElement = document.getElementById('typewriter');
    const words = ['Full Stack Developer', 'UI/UX Designer', 'Problem Solver', 'Creative Coder'];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 100; // Base typing speed

    function type() {
        // Current word
        const currentWord = words[wordIndex];
        
        // Determine whether to add or remove char
        if (isDeleting) {
            charIndex--;
            typeSpeed = 50; // Faster when deleting
        } else {
            charIndex++;
            typeSpeed = 150; // Normal typing speed
        }

        // Update text
        typeWriterElement.innerHTML = currentWord.substring(0, charIndex) + '<span class="cursor"></span>';

        // Word is fully typed
        if (!isDeleting && charIndex === currentWord.length) {
            typeSpeed = 2000; // Pause at end of word
            isDeleting = true;
        } 
        // Word is fully deleted
        else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex++;
            // Loop back to beginning of array
            if (wordIndex >= words.length) {
                wordIndex = 0;
            }
            typeSpeed = 500; // Pause before typing new word
        }

        setTimeout(type, typeSpeed);
    }

    // Start effect
    setTimeout(type, 1000);

    /* =========================================
       5. SCROLL REVEAL ANIMATION (Intersection Observer)
    ========================================= */
    const revealElements = document.querySelectorAll('.reveal');

    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('active');
                // Optional: stop observing once revealed
                // observer.unobserve(entry.target); 
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });

    /* =========================================
       6. CONTACT FORM HANDLING
    ========================================= */
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            // Ubah teks loading
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Mengecek Email...';
            submitBtn.disabled = true;

            const targetURL = "https://formspree.io/f/mreodqve";
            const formData = new FormData(contactForm);
            const userEmail = formData.get('email');

            // ===== KONFIGURASI ABSTRACT API (VALIDASI EMAIL) =====
            // Ganti tulisan di bawah ini dengan API Key Anda dari app.abstractapi.com
            const abstractApiKey = "4e32666b07c74e4fa6b1481bc8b8856e"; 
            const validationUrl = `https://emailvalidation.abstractapi.com/v1/?api_key=${abstractApiKey}&email=${encodeURIComponent(userEmail)}`;

            try {
                // [TAHAP 1] Validasi Email (Hanya berjalan jika API Key sudah diubah)
                if (abstractApiKey !== "TARUH_API_KEY_ABSTRACT_ANDA_DISINI") {
                    const validationResponse = await fetch(validationUrl);
                    const validationData = await validationResponse.json();

                    // Jika API Key salah atau ada error dari Abstract API
                    if (validationData.error) {
                        formStatus.innerHTML = `<span class="error-msg" style="color:#dc3545; margin-top:10px; display:block;"><i class="fas fa-exclamation-triangle"></i> Sistem Error: ${validationData.error.message} (Cek API Key Anda).</span>`;
                        submitBtn.innerHTML = originalText;
                        submitBtn.disabled = false;
                        setTimeout(() => { formStatus.innerHTML = ''; }, 7000);
                        return; // Hentikan script
                    }

                    // Jika Abstract API membalas bahwa email "UNDELIVERABLE" (mati / palsu) atau "UNKNOWN"
                    if (validationData.deliverability === "UNDELIVERABLE" || validationData.deliverability === "UNKNOWN" || !validationData.is_valid_format.value) {
                        formStatus.innerHTML = '<span class="error-msg" style="color:#dc3545; margin-top:10px; display:block;"><i class="fas fa-times-circle"></i> Alamat email tidak aktif atau menggunakan domain palsu. Harap gunakan email asli.</span>';
                        submitBtn.innerHTML = originalText;
                        submitBtn.disabled = false;
                        
                        setTimeout(() => { formStatus.innerHTML = ''; }, 6000);
                        return; // Hentikan script di sini, jangan kirim pesan ke formspree
                    }
                }

                // [TAHAP 2] Kirim Data ke Formspree
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Mengirim Pesan...';

                const response = await fetch(targetURL, {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                if (response.ok) {
                    contactForm.reset();
                    formStatus.innerHTML = '<span class="success-msg" style="color:#28a745; margin-top:10px; display:block;"><i class="fas fa-check-circle"></i> Pesan berhasil dikirim. Saya akan segera membalas!</span>';
                } else {
                    const data = await response.json();
                    if (Object.hasOwn(data, 'errors')) {
                        formStatus.innerHTML = '<span class="error-msg" style="color:#dc3545; margin-top:10px; display:block;"><i class="fas fa-times-circle"></i> ' + data["errors"].map(error => error["message"]).join(", ") + '</span>';
                    } else {
                        formStatus.innerHTML = '<span class="error-msg" style="color:#dc3545; margin-top:10px; display:block;"><i class="fas fa-times-circle"></i> Ups! Ada masalah saat mengirim formulir Anda.</span>';
                    }
                }

            } catch (error) {
                formStatus.innerHTML = '<span class="error-msg" style="color:#dc3545; margin-top:10px; display:block;"><i class="fas fa-times-circle"></i> Ups! Ada kendala jaringan (API Error). Coba lagi nanti.</span>';
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                
                setTimeout(() => {
                    formStatus.innerHTML = '';
                }, 5000);
            }
        });
    }

    /* =========================================
       7. PROFILE IMAGE SLIDESHOW
    ========================================= */
    const profileImages = document.querySelectorAll('.profile-img');
    if (profileImages.length > 1) {
        let currentImgIndex = 0;
        setInterval(() => {
            profileImages[currentImgIndex].classList.remove('active');
            currentImgIndex = (currentImgIndex + 1) % profileImages.length;
            profileImages[currentImgIndex].classList.add('active');
        }, 5000); // Ganti foto setiap 5 detik
    }

    /* =========================================
       8. PROJECTS SLIDER
    ========================================= */
    const projectsSlider = document.getElementById('projectsSlider');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');

    if (projectsSlider && prevBtn && nextBtn) {
        let cardWidth = projectsSlider.querySelector('.project-card').offsetWidth + 30; // 30 is the gap
        
        window.addEventListener('resize', () => {
            if(projectsSlider.querySelector('.project-card')) {
                cardWidth = projectsSlider.querySelector('.project-card').offsetWidth + 30;
            }
        });

        nextBtn.addEventListener('click', () => {
            projectsSlider.scrollBy({ left: cardWidth, behavior: 'smooth' });
        });

        prevBtn.addEventListener('click', () => {
            projectsSlider.scrollBy({ left: -cardWidth, behavior: 'smooth' });
        });

        // Autoplay (Berupa Efek Hover beruntun satu-per-satu)
        let autoplayInterval;
        let currentHoverIndex = -1;
        const projectCards = projectsSlider.querySelectorAll('.project-card');

        const startAutoplay = () => {
            autoplayInterval = setInterval(() => {
                // Hapus hover dari semua card
                projectCards.forEach(card => card.classList.remove('auto-hover'));
                
                // Pindah ke card selanjutnya
                currentHoverIndex++;
                if (currentHoverIndex >= projectCards.length) {
                    currentHoverIndex = 0;
                    projectsSlider.scrollTo({ left: 0, behavior: 'smooth' });
                }
                
                const activeCard = projectCards[currentHoverIndex];
                activeCard.classList.add('auto-hover');
                
                // Pastikan card yang mendapat efek hover selalu berada di layar (agar slider ikut geser)
                const sliderRect = projectsSlider.getBoundingClientRect();
                const cardRect = activeCard.getBoundingClientRect();
                
                // Gunakan scrollBy khusus untuk slider agar TIDAK menyeret posisi layar utama (window)
                if (cardRect.right > sliderRect.right) {
                    projectsSlider.scrollBy({ left: cardWidth, behavior: 'smooth' });
                } else if (cardRect.left < sliderRect.left && currentHoverIndex !== 0) {
                    projectsSlider.scrollBy({ left: -cardWidth, behavior: 'smooth' });
                }
                
            }, 2000); // Ganti card yang di-hover setiap 2 detik
        };

        const stopAutoplay = () => {
            clearInterval(autoplayInterval);
            projectCards.forEach(card => card.classList.remove('auto-hover')); // Hilangkan gaya saat ter-pause
        };

        // Mulai efek hover otomatis
        startAutoplay();

        // Pause ketika mouse diarahkan/touch aktif
        const sliderContainer = document.querySelector('.projects-slider-container');
        if (sliderContainer) {
            sliderContainer.addEventListener('mouseenter', stopAutoplay);
            sliderContainer.addEventListener('mouseleave', startAutoplay);
            
            // Tambahan untuk HP (sentuhan/touch)
            sliderContainer.addEventListener('touchstart', stopAutoplay, {passive: true});
            sliderContainer.addEventListener('touchend', startAutoplay, {passive: true});
        }
    }

    /* =========================================
       9. SCROLL TO TOP BUTTON
    ========================================= */
    const scrollTopBtn = document.getElementById('scrollTop');
    if (scrollTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                scrollTopBtn.classList.add('show');
            } else {
                scrollTopBtn.classList.remove('show');
            }
        });

        scrollTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

});
