// ===== CÓDIGO JAVASCRIPT MEJORADO PARA CARRITO DE COMPRAS =====
class CarritoPanaderia {
    constructor() {
        this.carrito = [];
        this.cuponAplicado = null;
        this.cuponesValidos = {
            'DELICIA10': { descuento: 10, descripcion: '10% de descuento' },
            'PANADERIA15': { descuento: 15, descripcion: '15% de descuento' },
            'BIENVENIDO20': { descuento: 20, descripcion: '20% de descuento en tu primera compra' },
            'PANFRESCO': { descuento: 5, descripcion: '5% de descuento en panes' }
        };
        
        this.init();
    }

    // ===== INICIALIZACIÓN PRINCIPAL =====
    init() {
        console.log('🛒 Carrito de Panadería Delicia - Inicializado');
        
        this.cargarCarrito();
        this.initEventListeners();
        this.renderizarCarrito();
        this.actualizarUI();
    }

    // ===== CARGAR CARRITO DESDE LOCALSTORAGE =====
    cargarCarrito() {
        try {
            const carritoGuardado = localStorage.getItem('carritoPanaderia');
            if (carritoGuardado) {
                this.carrito = JSON.parse(carritoGuardado);
                console.log('📦 Carrito cargado:', this.carrito.length, 'productos');
            }
        } catch (error) {
            console.error('Error al cargar el carrito:', error);
            this.carrito = [];
        }
    }

    // ===== INICIALIZAR EVENT LISTENERS =====
    initEventListeners() {
        // Botones agregar al carrito
        this.initBotonesAgregar();
        
        // Controles del carrito
        this.initControlesCarrito();
        
        // Cupón de descuento
        this.initCuponDescuento();
        
        // Botones de acción
        this.initBotonesAccion();
    }

    // ===== BOTONES AGREGAR AL CARRITO =====
    initBotonesAgregar() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-agregar') && !e.target.disabled) {
                this.agregarProductoAlCarrito(e.target);
            }
        });
    }

    agregarProductoAlCarrito(boton) {
        const card = boton.closest('.product-card');
        if (!card) return;

        const id = card.getAttribute('data-id');
        const nombre = card.querySelector('h3')?.textContent || 'Producto sin nombre';
        const precioTexto = card.querySelector('.precio')?.textContent || '0';
        const precio = parseFloat(precioTexto.replace('S/ ', '').replace(',', '')) || 0;
        const stockElement = card.querySelector('.stock-value');
        const stock = stockElement ? parseInt(stockElement.textContent) : 1;

        // Verificar stock
        if (stock <= 0) {
            this.mostrarNotificacion('Producto agotado', 'error');
            return;
        }

        // Verificar si es un producto válido
        if (!id || precio <= 0) {
            console.error('Producto inválido:', { id, nombre, precio });
            this.mostrarNotificacion('Error al agregar el producto', 'error');
            return;
        }

        // Agregar al carrito
        this.agregarAlCarrito(id, nombre, precio, 1);

        // Animación de confirmación
        this.animarBotonAgregado(boton);
    }

    animarBotonAgregado(boton) {
        const textoOriginal = boton.textContent;
        boton.textContent = '✓ Agregado';
        boton.classList.add('agregado');
        
        setTimeout(() => {
            boton.textContent = textoOriginal;
            boton.classList.remove('agregado');
        }, 2000);
    }

    agregarAlCarrito(id, nombre, precio, cantidad) {
        // Verificar si el producto ya está en el carrito
        const itemExistente = this.carrito.find(item => item.id === id);
        
        if (itemExistente) {
            itemExistente.cantidad += cantidad;
        } else {
            this.carrito.push({
                id,
                nombre,
                precio,
                cantidad,
                agregadoEn: new Date().toISOString()
            });
        }
        
        this.guardarCarrito();
        this.actualizarUI();
        
        this.mostrarNotificacion(`${nombre} agregado al carrito`, 'success');
    }

    // ===== RENDERIZAR CARRITO =====
    renderizarCarrito() {
        const contenedor = document.querySelector('.carrito-items');
        if (!contenedor) return;
        
        // Limpiar contenedor
        contenedor.innerHTML = '';
        
        if (this.carrito.length === 0) {
            contenedor.innerHTML = `
                <div class="carrito-vacio text-center p-4">
                    <i class="fas fa-shopping-cart fa-3x mb-3 text-muted"></i>
                    <p class="mb-0">Tu carrito está vacío</p>
                    <small class="text-muted">Agrega algunos productos deliciosos</small>
                </div>
            `;
            this.actualizarTotales(0, 0, 0);
            return;
        }
        
        // Renderizar cada item
        this.carrito.forEach(item => {
            const itemHTML = this.crearHTMLItemCarrito(item);
            contenedor.innerHTML += itemHTML;
        });
        
        // Calcular y actualizar totales
        this.calcularTotales();
        
        // Agregar event listeners a los controles
        this.agregarEventListenersControles();
    }

    crearHTMLItemCarrito(item) {
        const subtotal = item.precio * item.cantidad;
        
        return `
            <div class="item-carrito" data-id="${item.id}">
                <div class="info-item-carrito">
                    <h4 class="nombre-item">${item.nombre}</h4>
                    <p class="precio-item">S/ ${item.precio.toFixed(2)}</p>
                </div>
                <div class="controles-item">
                    <button class="btn btn-sm btn-outline-secondary btn-disminuir" aria-label="Disminuir cantidad">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="cantidad-item mx-2">${item.cantidad}</span>
                    <button class="btn btn-sm btn-outline-secondary btn-aumentar" aria-label="Aumentar cantidad">
                        <i class="fas fa-plus"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger eliminar-item ms-2" aria-label="Eliminar producto">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="subtotal-item text-end">
                    <strong>S/ ${subtotal.toFixed(2)}</strong>
                </div>
            </div>
        `;
    }

    // ===== CONTROLES DEL CARRITO =====
    initControlesCarrito() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('.btn-aumentar')) {
                this.aumentarCantidad(e.target.closest('.item-carrito'));
            } else if (e.target.closest('.btn-disminuir')) {
                this.disminuirCantidad(e.target.closest('.item-carrito'));
            } else if (e.target.closest('.eliminar-item')) {
                this.eliminarItem(e.target.closest('.item-carrito'));
            }
        });
    }

    aumentarCantidad(itemElement) {
        const itemId = itemElement.getAttribute('data-id');
        const item = this.carrito.find(item => item.id === itemId);
        
        if (item) {
            item.cantidad += 1;
            this.guardarCarrito();
            this.actualizarUI();
        }
    }

    disminuirCantidad(itemElement) {
        const itemId = itemElement.getAttribute('data-id');
        const item = this.carrito.find(item => item.id === itemId);
        
        if (item) {
            if (item.cantidad > 1) {
                item.cantidad -= 1;
            } else {
                // Eliminar item si la cantidad es 1
                this.eliminarItem(itemElement);
                return;
            }
            
            this.guardarCarrito();
            this.actualizarUI();
        }
    }

    eliminarItem(itemElement) {
        const itemId = itemElement.getAttribute('data-id');
        const item = this.carrito.find(item => item.id === itemId);
        
        if (item) {
            this.carrito = this.carrito.filter(item => item.id !== itemId);
            this.guardarCarrito();
            this.actualizarUI();
            
            this.mostrarNotificacion(`${item.nombre} eliminado del carrito`, 'info');
        }
    }

    agregarEventListenersControles() {
        // Los event listeners se manejan con delegación de eventos en initControlesCarrito
    }

    // ===== CUPÓN DE DESCUENTO =====
    initCuponDescuento() {
        const btnAplicarCupon = document.getElementById('aplicar-cupon');
        const inputCupon = document.getElementById('cupon-code');
        
        if (btnAplicarCupon && inputCupon) {
            btnAplicarCupon.addEventListener('click', () => {
                this.aplicarCupon();
            });
            
            inputCupon.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.aplicarCupon();
                }
            });
        }
    }

    aplicarCupon() {
        const inputCupon = document.getElementById('cupon-code');
        const mensajeCupon = document.querySelector('.cupon-message');
        
        if (!inputCupon || !mensajeCupon) return;
        
        const codigo = inputCupon.value.trim().toUpperCase();
        
        if (!codigo) {
            this.mostrarMensajeCupon('Por favor ingresa un código', false);
            return;
        }
        
        if (this.cuponesValidos[codigo]) {
            this.cuponAplicado = this.cuponesValidos[codigo];
            this.mostrarMensajeCupon(
                `¡Cupón aplicado! ${this.cuponAplicado.descuento}% de descuento - ${this.cuponAplicado.descripcion}`,
                true
            );
            this.calcularTotales();
        } else {
            this.mostrarMensajeCupon('Cupón no válido', false);
        }
    }

    mostrarMensajeCupon(mensaje, esValido) {
        const mensajeCupon = document.querySelector('.cupon-message');
        if (!mensajeCupon) return;
        
        mensajeCupon.textContent = mensaje;
        mensajeCupon.className = esValido ? 
            'cupon-message cupon-valido alert alert-success mt-2' : 
            'cupon-message cupon-invalido alert alert-danger mt-2';
    }

    // ===== BOTONES DE ACCIÓN =====
    initBotonesAccion() {
        const btnVaciar = document.querySelector('.btn-vaciar-carrito');
        const btnCheckout = document.querySelector('.btn-checkout');
        
        if (btnVaciar) {
            btnVaciar.addEventListener('click', () => {
                this.vaciarCarrito();
            });
        }
        
        if (btnCheckout) {
            btnCheckout.addEventListener('click', () => {
                this.procesarCheckout();
            });
        }
    }

    async vaciarCarrito() {
        if (this.carrito.length === 0) {
            this.mostrarNotificacion('El carrito ya está vacío', 'info');
            return;
        }
        
        // Mostrar modal de confirmación personalizado
        const confirmado = await this.mostrarConfirmacion(
            '¿Estás seguro de que quieres vaciar el carrito? Se eliminarán todos los productos.'
        );
        
        if (confirmado) {
            this.carrito = [];
            this.cuponAplicado = null;
            this.guardarCarrito();
            this.actualizarUI();
            
            // Limpiar mensaje de cupón
            this.mostrarMensajeCupon('', false);
            const inputCupon = document.getElementById('cupon-code');
            if (inputCupon) inputCupon.value = '';
            
            this.mostrarNotificacion('Carrito vaciado correctamente', 'info');
        }
    }

    procesarCheckout() {
        if (this.carrito.length === 0) {
            this.mostrarNotificacion('Agrega productos al carrito primero', 'error');
            return;
        }
        
        // Simular proceso de pago
        this.mostrarNotificacion('Procesando pago...', 'info');
        
        // Deshabilitar botones durante el proceso
        this.toggleBotonesCheckout(true);
        
        setTimeout(() => {
            // Éxito en el pago
            this.mostrarNotificacion('¡Compra realizada con éxito!', 'success');
            
            // Registrar la venta
            this.registrarVenta();
            
            // Vaciar carrito después de compra exitosa
            this.carrito = [];
            this.cuponAplicado = null;
            this.guardarCarrito();
            this.actualizarUI();
            
            // Habilitar botones nuevamente
            this.toggleBotonesCheckout(false);
        }, 2000);
    }

    toggleBotonesCheckout(deshabilitar) {
        const botones = document.querySelectorAll('.btn-checkout, .btn-vaciar-carrito');
        botones.forEach(boton => {
            boton.disabled = deshabilitar;
        });
    }

    registrarVenta() {
        const venta = {
            fecha: new Date().toISOString(),
            productos: this.carrito,
            total: this.calcularTotal(),
            descuento: this.cuponAplicado ? this.cuponAplicado.descuento : 0
        };
        
        // Guardar historial de ventas (podría enviarse a un servidor)
        const historial = JSON.parse(localStorage.getItem('historialVentas') || '[]');
        historial.push(venta);
        localStorage.setItem('historialVentas', JSON.stringify(historial));
    }

    // ===== CÁLCULO DE TOTALES =====
    calcularTotales() {
        const subtotal = this.carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
        let descuento = 0;
        
        if (this.cuponAplicado) {
            descuento = subtotal * (this.cuponAplicado.descuento / 100);
        }
        
        const total = subtotal - descuento;
        
        this.actualizarTotales(subtotal, descuento, total);
    }

    calcularTotal() {
        const subtotal = this.carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
        let descuento = 0;
        
        if (this.cuponAplicado) {
            descuento = subtotal * (this.cuponAplicado.descuento / 100);
        }
        
        return subtotal - descuento;
    }

    actualizarTotales(subtotal, descuento, total) {
        const subtotalElem = document.querySelector('.subtotal-valor');
        const descuentoElem = document.querySelector('.descuento-valor');
        const totalElem = document.querySelector('.total-valor');
        
        if (subtotalElem) subtotalElem.textContent = `S/ ${subtotal.toFixed(2)}`;
        if (descuentoElem) descuentoElem.textContent = `S/ ${descuento.toFixed(2)}`;
        if (totalElem) totalElem.textContent = `S/ ${total.toFixed(2)}`;
    }

    // ===== ACTUALIZAR INTERFAZ =====
    actualizarUI() {
        this.renderizarCarrito();
        this.actualizarContadorCarrito();
        this.actualizarEstadoBotones();
    }

    actualizarContadorCarrito() {
        const contadores = document.querySelectorAll('.carrito-contador');
        const totalItems = this.carrito.reduce((total, item) => total + item.cantidad, 0);
        
        contadores.forEach(contador => {
            contador.textContent = totalItems;
            contador.style.display = totalItems > 0 ? 'inline-block' : 'none';
        });
    }

    actualizarEstadoBotones() {
        const btnCheckout = document.querySelector('.btn-checkout');
        const btnVaciar = document.querySelector('.btn-vaciar-carrito');
        
        if (btnCheckout) {
            btnCheckout.disabled = this.carrito.length === 0;
        }
        
        if (btnVaciar) {
            btnVaciar.disabled = this.carrito.length === 0;
        }
    }

    // ===== SISTEMA DE NOTIFICACIONES =====
    mostrarNotificacion(mensaje, tipo = 'info', duracion = 3000) {
        // Crear ID único para el toast
        const toastId = 'toast-' + Date.now();
        
        // Icono según el tipo
        let icono = '';
        switch(tipo) {
            case 'success':
                icono = '<svg class="bi flex-shrink-0 me-2" role="img" aria-label="Éxito:"><use xlink:href="#check-circle-fill"/></svg>';
                break;
            case 'error':
                icono = '<svg class="bi flex-shrink-0 me-2" role="img" aria-label="Error:"><use xlink:href="#exclamation-triangle-fill"/></svg>';
                break;
            case 'warning':
                icono = '<svg class="bi flex-shrink-0 me-2" role="img" aria-label="Advertencia:"><use xlink:href="#exclamation-triangle-fill"/></svg>';
                break;
            default:
                icono = '<svg class="bi flex-shrink-0 me-2" role="img" aria-label="Info:"><use xlink:href="#info-fill"/></svg>';
        }

        // Crear elemento toast
        const toastHTML = `
            <div id="${toastId}" class="toast align-items-center text-bg-${tipo} border-0" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="d-flex">
                    <div class="toast-body">
                        ${icono}
                        ${mensaje}
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            </div>
        `;

        // Agregar al contenedor
        const container = document.getElementById('toast-container');
        if (container) {
            container.insertAdjacentHTML('beforeend', toastHTML);
            
            // Mostrar el toast
            const toastElement = document.getElementById(toastId);
            const toast = new bootstrap.Toast(toastElement, {
                delay: duracion,
                autohide: true
            });
            
            toast.show();

            // Eliminar el elemento del DOM cuando se oculte
            toastElement.addEventListener('hidden.bs.toast', () => {
                toastElement.remove();
            });
        }
    }

    // ===== MODAL DE CONFIRMACIÓN =====
    async mostrarConfirmacion(mensaje) {
        return new Promise((resolve) => {
            const mensajeElement = document.getElementById('confirmacion-mensaje');
            const botonAceptar = document.getElementById('confirmacion-aceptar');
            const modalElement = document.getElementById('confirmacion-modal');
            
            if (!mensajeElement || !botonAceptar || !modalElement) {
                resolve(false);
                return;
            }
            
            // Configurar mensaje
            mensajeElement.innerHTML = `
                <svg class="bi flex-shrink-0 me-2" role="img" aria-label="Info:"><use xlink:href="#info-fill"/></svg>
                <div>${mensaje}</div>
            `;
            
            // Configurar event listeners
            const modal = new bootstrap.Modal(modalElement);
            
            const manejarCierre = (aceptado) => {
                botonAceptar.removeEventListener('click', aceptarHandler);
                modalElement.removeEventListener('hidden.bs.modal', cancelarHandler);
                resolve(aceptado);
            };
            
            const aceptarHandler = () => {
                modal.hide();
                manejarCierre(true);
            };
            
            const cancelarHandler = () => {
                manejarCierre(false);
            };
            
            botonAceptar.addEventListener('click', aceptarHandler);
            modalElement.addEventListener('hidden.bs.modal', cancelarHandler);
            
            // Mostrar modal
            modal.show();
        });
    }

    // ===== FUNCIONES AUXILIARES =====
    guardarCarrito() {
        try {
            localStorage.setItem('carritoPanaderia', JSON.stringify(this.carrito));
        } catch (error) {
            console.error('Error al guardar el carrito:', error);
            this.mostrarNotificacion('Error al guardar el carrito', 'error');
        }
    }
}

// ===== INICIALIZAR LA APLICACIÓN =====
document.addEventListener('DOMContentLoaded', function() {
    window.carritoApp = new CarritoPanaderia();
});