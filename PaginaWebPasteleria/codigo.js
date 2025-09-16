// ===== CÓDIGO JAVASCRIPT MEJORADO PARA PANADERÍA DELICIA =====
class PanaderiaDelicia {
    constructor() {
        this.ultimaPosicionScroll = window.pageYOffset;
        this.indiceTestimonioActual = 0;
        this.timeoutTestimonios = null;
        this.observador = null;
        
        this.init();
    }

    // ===== INICIALIZACIÓN PRINCIPAL =====
    init() {
        console.log('🏪 Panadería Delicia - Página cargada');
        
        // Inicializar todas las funcionalidades
        this.initFAQAcordeon();
        this.initSmoothScroll();
        this.initNavbarScroll();
        this.initGalleryHover();
        this.initTestimonialRotation();
        this.initIntersectionObserver();
        this.initBackToTop();
        this.initLoadingAnimations();
        this.initProductCounters();
    }

    // ===== FUNCIONALIDAD ACORDEÓN PARA FAQ =====
    initFAQAcordeon() {
        const faqItems = document.querySelectorAll('.faq-item');
        
        if (!faqItems.length) return;
        
        faqItems.forEach(item => {
            const pregunta = item.querySelector('.faq-pregunta');
            
            pregunta.addEventListener('click', () => {
                this.toggleFAQItem(pregunta);
            });
            
            // Soporte para teclado (accesibilidad)
            pregunta.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.toggleFAQItem(pregunta);
                }
            });
        });
    }

    toggleFAQItem(pregunta) {
        const estaAbierto = pregunta.getAttribute('aria-expanded') === 'true';
        const respuesta = pregunta.nextElementSibling;
        
        // Cerrar otros items abiertos
        if (!estaAbierto) {
            const itemsAbiertos = document.querySelectorAll('.faq-pregunta[aria-expanded="true"]');
            itemsAbiertos.forEach(item => {
                item.setAttribute('aria-expanded', 'false');
                const resp = item.nextElementSibling;
                resp.style.maxHeight = '0';
                resp.style.padding = '0';
            });
        }
        
        // Alternar el item actual
        pregunta.setAttribute('aria-expanded', !estaAbierto);
        
        if (!estaAbierto) {
            respuesta.style.maxHeight = respuesta.scrollHeight + 'px';
            respuesta.style.padding = '1.5rem';
        } else {
            respuesta.style.maxHeight = '0';
            respuesta.style.padding = '0';
        }
    }

    // ===== SCROLL SUAVE PARA ENLACES INTERNOS =====
    initSmoothScroll() {
        const enlacesInternos = document.querySelectorAll('a[href^="#"]');
        
        enlacesInternos.forEach(enlace => {
            enlace.addEventListener('click', (e) => {
                this.handleSmoothScroll(e, enlace);
            });
        });
    }

    handleSmoothScroll(e, enlace) {
        e.preventDefault();
        
        const objetivoId = enlace.getAttribute('href');
        if (objetivoId === '#') return;
        
        const objetivo = document.querySelector(objetivoId);
        if (objetivo) {
            const navHeight = document.querySelector('.navbar')?.offsetHeight || 0;
            const objetivoPos = objetivo.offsetTop - navHeight;
            
            window.scrollTo({
                top: objetivoPos,
                behavior: 'smooth'
            });
            
            // Actualizar URL sin recargar la página
            history.pushState(null, null, objetivoId);
            
            // Cerrar menú móvil si está abierto
            this.closeMobileMenu();
        }
    }

    // ===== NAVBAR QUE CAMBIA CON EL SCROLL =====
    initNavbarScroll() {
        const navbar = document.querySelector('.navbar');
        if (!navbar) return;
        
        window.addEventListener('scroll', () => {
            this.handleNavbarScroll(navbar);
        });
    }

    handleNavbarScroll(navbar) {
        const posicionActual = window.pageYOffset;
        
        // Ocultar/mostrar navbar al hacer scroll
        if (posicionActual > 100) {
            navbar.classList.add('scrolled');
            
            if (posicionActual > this.ultimaPosicionScroll && posicionActual > 200) {
                navbar.style.transform = 'translateY(-100%)';
            } else {
                navbar.style.transform = 'translateY(0)';
            }
        } else {
            navbar.classList.remove('scrolled');
            navbar.style.transform = 'translateY(0)';
        }
        
        this.ultimaPosicionScroll = posicionActual;
        
        // Mostrar/ocultar botón "volver arriba"
        this.toggleBackToTopButton(posicionActual);
        
        // Resaltar enlace de navegación activo
        this.resaltarEnlaceActivo();
    }

    // ===== RESALTAR ENLACE DE NAVEGACIÓN ACTIVO =====
    resaltarEnlaceActivo() {
        const secciones = document.querySelectorAll('section[id]');
        const enlacesNav = document.querySelectorAll('.navbar-nav .nav-link');
        const posicionScroll = window.pageYOffset;
        
        secciones.forEach(seccion => {
            const alturaSeccion = seccion.offsetHeight;
            const topSeccion = seccion.offsetTop - 100;
            const idSeccion = seccion.getAttribute('id');
            
            if (posicionScroll >= topSeccion && posicionScroll < topSeccion + alturaSeccion) {
                enlacesNav.forEach(enlace => {
                    enlace.classList.remove('active');
                    if (enlace.getAttribute('href') === `#${idSeccion}`) {
                        enlace.classList.add('active');
                    }
                });
            }
        });
    }

    // ===== EFECTO HOVER PARA GALERÍA =====
    initGalleryHover() {
        const figuras = document.querySelectorAll('.grid-galeria figure');
        
        figuras.forEach(figura => {
            figura.addEventListener('mouseenter', () => {
                figura.style.transform = 'scale(1.03)';
                figura.style.transition = 'transform 0.3s ease';
            });
            
            figura.addEventListener('mouseleave', () => {
                figura.style.transform = 'scale(1)';
            });
        });
    }

    // ===== ROTACIÓN AUTOMÁTICA DE TESTIMONIOS =====
    initTestimonialRotation() {
        const testimonios = document.querySelectorAll('.testimonio-card');
        
        if (testimonios.length <= 1) return;
        
        // Ocultar todos excepto el primero
        testimonios.forEach((testimonio, index) => {
            if (index !== 0) {
                testimonio.style.opacity = '0';
                testimonio.style.display = 'none';
            }
        });
        
        // Iniciar rotación
        this.iniciarRotacionTestimonios(testimonios);
        
        // Pausar rotación al hacer hover
        const contenedorTestimonios = document.querySelector('.grid-testimonios');
        if (contenedorTestimonios) {
            contenedorTestimonios.addEventListener('mouseenter', () => {
                this.pausarRotacionTestimonios();
            });
            
            contenedorTestimonios.addEventListener('mouseleave', () => {
                this.reanudarRotacionTestimonios(testimonios);
            });
        }
    }

    iniciarRotacionTestimonios(testimonios) {
        this.timeoutTestimonios = setInterval(() => {
            this.mostrarSiguienteTestimonio(testimonios);
        }, 5000);
    }

    mostrarSiguienteTestimonio(testimonios) {
        testimonios[this.indiceTestimonioActual].style.opacity = '0';
        testimonios[this.indiceTestimonioActual].style.display = 'none';
        
        this.indiceTestimonioActual = (this.indiceTestimonioActual + 1) % testimonios.length;
        
        testimonios[this.indiceTestimonioActual].style.display = 'block';
        setTimeout(() => {
            testimonios[this.indiceTestimonioActual].style.opacity = '1';
        }, 50);
    }

    pausarRotacionTestimonios() {
        if (this.timeoutTestimonios) {
            clearInterval(this.timeoutTestimonios);
            this.timeoutTestimonios = null;
        }
    }

    reanudarRotacionTestimonios(testimonios) {
        if (!this.timeoutTestimonios) {
            this.iniciarRotacionTestimonios(testimonios);
        }
    }

    // ===== OBSERVADOR DE INTERSECCIÓN PARA ANIMACIONES =====
    initIntersectionObserver() {
        const elementos = document.querySelectorAll('.card, .detail-item, .promo-card, .featurette');
        
        if (!elementos.length) return;
        
        const opciones = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        this.observador = new IntersectionObserver((entradas) => {
            entradas.forEach(entrada => {
                if (entrada.isIntersecting) {
                    entrada.target.classList.add('visible');
                    this.observador.unobserve(entrada.target);
                }
            });
        }, opciones);
        
        elementos.forEach(elemento => {
            this.observador.observe(elemento);
        });
    }
    toggleBackToTopButton(posicionScroll) {
        const backToTopBtn = document.getElementById('back-to-top');
        if (!backToTopBtn) return;
        
        if (posicionScroll > 300) {
            backToTopBtn.style.display = 'block';
            setTimeout(() => {
                backToTopBtn.style.opacity = '1';
            }, 10);
        } else {
            backToTopBtn.style.opacity = '0';
            setTimeout(() => {
                backToTopBtn.style.display = 'none';
            }, 300);
        }
    }

    // ===== ANIMACIONES DE CARGA =====
    initLoadingAnimations() {
        // Simular carga de imágenes
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            if (!img.complete) {
                img.classList.add('loading');
                img.addEventListener('load', () => {
                    img.classList.remove('loading');
                });
                img.addEventListener('error', () => {
                    img.classList.remove('loading');
                    console.error('Error al cargar imagen:', img.src);
                });
            }
        });
    }

    // ===== CONTADORES ANIMADOS PARA ESTADÍSTICAS =====
    initProductCounters() {
        const counters = document.querySelectorAll('.counter');
        
        if (!counters.length) return;
        
        const opciones = {
            threshold: 0.5,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observadorContadores = new IntersectionObserver((entradas) => {
            entradas.forEach(entrada => {
                if (entrada.isIntersecting) {
                    this.animarContador(entrada.target);
                    observadorContadores.unobserve(entrada.target);
                }
            });
        }, opciones);
        
        counters.forEach(contador => {
            observadorContadores.observe(contador);
        });
    }

    animarContador(contador) {
        const objetivo = parseInt(contador.getAttribute('data-target'));
        const duracion = 2000; // 2 segundos
        const incremento = objetivo / (duracion / 16);
        let valorActual = 0;
        
        const timer = setInterval(() => {
            valorActual += incremento;
            if (valorActual >= objetivo) {
                contador.textContent = objetivo.toLocaleString();
                clearInterval(timer);
            } else {
                contador.textContent = Math.floor(valorActual).toLocaleString();
            }
        }, 16);
    }

    // ===== CERRAR MENÚ MÓVIL =====
    closeMobileMenu() {
        const menu = document.querySelector('.navbar-collapse');
        if (menu && menu.classList.contains('show')) {
            const toggler = document.querySelector('.navbar-toggler');
            if (toggler) toggler.click();
        }
    }

    // ===== DETENER TODAS LAS ANIMACIONES =====
    destroy() {
        if (this.timeoutTestimonios) {
            clearInterval(this.timeoutTestimonios);
        }
        
        if (this.observador) {
            this.observador.disconnect();
        }
        
        // Remover event listeners específicos si es necesario
        console.log('🧹 Limpiando recursos de Panadería Delicia');
    }
}

// ===== INICIALIZAR LA APLICACIÓN =====
document.addEventListener('DOMContentLoaded', function() {
    window.panaderiaApp = new PanaderiaDelicia();
});

// ===== MANEJAR CAMBIOS DE PÁGINA (PARA SPA) =====
if (window.astro || window.ALPINE) {
    document.addEventListener('astro:after-swap', () => {
        if (window.panaderiaApp) {
            window.panaderiaApp.destroy();
        }
        window.panaderiaApp = new PanaderiaDelicia();
    });
}

// ===== EXPORTAR PARA MÓDULOS (OPCIONAL) =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PanaderiaDelicia;
}
