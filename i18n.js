/* A-1 Best Moving — English and Español from one copy of every page (founder, 2026-12-03).
 *
 * The Spanish pages live at /es/ (home), /es/quote (booking) and /es/booking-success. Netlify serves the same
 * page files there; this script swaps the words using the list below. One copy of each page, one word list,
 * so the two languages never drift apart. Prices, phone numbers and rules stay exactly as written.
 *
 * Lines the founder hasn't confirmed as true are left out of the Spanish copy (see HIDE_ES) until he decides,
 * rather than repeating them in a second language.
 */
(function () {
  'use strict';
  var path = location.pathname.replace(/\/+$/, '') || '/';
  var onEs = path === '/es' || path.indexOf('/es/') === 0;
  var remembered = '';
  try { remembered = localStorage.getItem('a1-lang') || ''; } catch (e) { /* private mode */ }
  // Stripe returns every customer to /booking-success; a Spanish customer keeps Spanish there.
  var lang = onEs || (path === '/booking-success' && remembered === 'es') ? 'es' : 'en';
  try { localStorage.setItem('a1-lang', lang); } catch (e) { /* private mode */ }
  window.A1_LANG = lang;

  var SPANISH_PAGES = { '/': '/es/', '/index.html': '/es/', '/quote': '/es/quote', '/quote.html': '/es/quote', '/booking-success': '/es/booking-success',
    '/services': '/es/services', '/service-areas': '/es/service-areas', '/about': '/es/about', '/contact': '/es/contact' };
  function englishPath(p) { return p === '/es' ? '/' : p.replace(/^\/es/, '') || '/'; }

  // ---- the language button: big enough to tap on a phone ----
  function addSwitch() {
    if (document.getElementById('a1-lang-switch')) return;
    var a = document.createElement('a');
    a.id = 'a1-lang-switch';
    a.lang = lang === 'es' ? 'en' : 'es';
    a.textContent = lang === 'es' ? 'English' : 'Español';
    var here = englishPath(path);
    // Keep the query (Stripe's payment reference on the confirmation page) when switching.
    a.href = (lang === 'es' ? here : (SPANISH_PAGES[path] || '/es/')) + location.search + location.hash;
    a.setAttribute('aria-label', lang === 'es' ? 'View this page in English' : 'Ver esta página en español');
    a.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:9999;background:#111;color:#f5c542;border:2px solid #f5c542;' +
      'border-radius:999px;padding:10px 18px;font:700 17px/1 Inter,system-ui,sans-serif;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.35)';
    document.body.appendChild(a);
  }

  if (lang !== 'es') {
    document.addEventListener('DOMContentLoaded', addSwitch);
    return;
  }

  // ---- English → Spanish ----
  var ES = {
    // home
    'A-1 Best Moving | Portland Moving Labor & Local Movers': 'A-1 Best Moving | Ayuda para mudanzas en Portland',
    'A-1 Best Moving provides labor-only moving help in Portland, Oregon, for homes, apartments, and offices. Talk to Mason or request a move date online.':
      'A-1 Best Moving ofrece mano de obra para mudanzas en Portland, Oregón: casas, apartamentos y oficinas. Hable con Mason o solicite su fecha de mudanza en línea.',
    'A-1 Best Moving — talk to Mason and schedule your move': 'A-1 Best Moving — hable con Mason y programe su mudanza',
    'A-1 Best Moving — serving Greater Portland. Talk to Mason, get your price now, and schedule your move.':
      'A-1 Best Moving — al servicio de todo Portland. Hable con Mason, reciba su precio ahora y programe su mudanza.',
    'Talk to Mason for a fast quote': 'Hable con Mason para una cotización rápida',
    'Open the quick move booking calendar': 'Abrir el calendario para reservar su mudanza',
    'Schedule your move': 'Programe su mudanza',
    'Portland moving labor from A-1 Best Moving': 'Mano de obra para mudanzas en Portland con A-1 Best Moving',
    'A-1 Best Moving provides labor-only moving help for homes, apartments, and offices across the Portland metro area. Our crews help with loading, unloading, furniture moving, packing, and same-day moves when available. You provide the rental truck; we provide the moving labor.':
      'A-1 Best Moving ofrece mano de obra para mudanzas de casas, apartamentos y oficinas en toda el área metropolitana de Portland. Nuestro equipo carga, descarga, mueve muebles, ayuda a empacar y atiende mudanzas el mismo día cuando hay disponibilidad. Usted consigue el camión de alquiler y nosotros ponemos la mano de obra.',
    'A-1 Best Moving links': 'Enlaces de A-1 Best Moving',
    'View moving services': 'Ver servicios de mudanza',
    'Request a move date': 'Solicitar fecha de mudanza',
    'Call Mason (971) 353-5572': 'Llame a Mason al (971) 353-5572',
    // Mason chat
    'Talk to Mason': 'Hable con Mason',
    'Mason': 'Mason',
    '● Online now': '● En línea ahora',
    "Mute Mason's voice": 'Silenciar la voz de Mason',
    'Close chat': 'Cerrar el chat',
    'Type to Mason...': 'Escríbale a Mason...',
    'Send': 'Enviar',
    'Questions?': '¿Preguntas?',
    'Ask Mason': 'Pregúntele a Mason',
    'Tap the microphone to talk with Mason, or type below.': 'Toque el micrófono para hablar con Mason, o escriba abajo.',
    'Listening… take your time. Mason replies when you pause.': 'Escuchando… tómese su tiempo. Mason responde cuando usted haga una pausa.',
    'Mason is thinking…': 'Mason está pensando…',
    'Mason is answering. The microphone turns back on when he finishes.': 'Mason está respondiendo. El micrófono se vuelve a activar cuando termine.',
    'Tap the microphone whenever you’re ready to keep talking.': 'Toque el micrófono cuando quiera seguir hablando.',
    'Tap the microphone to answer Mason.': 'Toque el micrófono para responderle a Mason.',
    'To talk out loud, allow the microphone for this site. You can also type below.': 'Para hablar en voz alta, permita el micrófono en este sitio. También puede escribir abajo.',
    'Type your message below to chat with Mason.': 'Escriba su mensaje abajo para conversar con Mason.',
    'Voice input isn’t available in this browser — type your message instead': 'La voz no está disponible en este navegador; escriba su mensaje',
    "Sorry, I'm having trouble connecting right now — mind trying again in a moment?": 'Estoy teniendo problemas de conexión en este momento. ¿Puede intentarlo de nuevo en un momento?',
    'Choose an available date': 'Elija una fecha disponible',
    'View available dates': 'Ver fechas disponibles',
    'Close calendar': 'Cerrar el calendario',
    // booking page
    'Book Portland Moving Help | A-1 Best Moving': 'Reserve ayuda para su mudanza en Portland | A-1 Best Moving',
    'Request Portland moving labor online. Choose a crew, select hours and an available date, and send your move details to A-1 Best Moving.':
      'Solicite mano de obra para su mudanza en Portland en línea. Elija su equipo, las horas y una fecha disponible, y envíe los detalles a A-1 Best Moving.',
    'Home': 'Inicio',
    'Get My Free Estimate': 'Mi cotización gratis',
    'Open menu': 'Abrir el menú',
    '/ Get a Free Estimate': '/ Cotización gratis',
    'Fast hourly booking': 'Reserva rápida por horas',
    'Choose a crew. Mason handles the rest.': 'Elija su equipo. Mason se encarga del resto.',
    'Choose your crew and hours, select your move day or days, and reserve securely. Mason handles the rest.':
      'Elija su equipo y las horas, seleccione el día o los días de su mudanza y reserve de forma segura. Mason se encarga del resto.',
    'A couple minutes': 'Un par de minutos',
    'Pick your date': 'Elija su fecha',
    'Fast confirmation': 'Confirmación rápida',
    'Got it — a move coordinator will follow up within one business hour.': 'Listo: un coordinador de mudanzas le contactará dentro de una hora hábil.',
    'Mason keeps it short, gives pricing directly to you, and answers questions while you request the job.':
      'Mason va al grano, le da el precio directamente y responde sus preguntas mientras solicita el trabajo.',
    'Labor only — customer provides the rental truck. Portland metro. Date and time are confirmed after crew availability is checked.':
      'Solo mano de obra: el cliente consigue el camión de alquiler. Área metropolitana de Portland. La fecha y la hora se confirman después de revisar la disponibilidad del equipo.',
    'Prefer to tap instead of talk? Use the quick booking form below.': '¿Prefiere tocar en vez de hablar? Use el formulario rápido de abajo.',
    'Crew & hours': 'Equipo y horas',
    'Move days': 'Días de mudanza',
    'Route': 'Ruta',
    'You': 'Sus datos',
    "Don't fill this out if you're human:": 'Deje este campo vacío:',
    'How much help do you want?': '¿Cuánta ayuda necesita?',
    'Choose a crew and the number of hours you want to request. Mason gives the hourly rate directly to you.':
      'Elija el equipo y cuántas horas quiere solicitar. Mason le da la tarifa por hora directamente.',
    'Crew size': 'Tamaño del equipo',
    '1 mover': '1 persona',
    '2 movers': '2 personas',
    '3 movers': '3 personas',
    'How many hours?': '¿Cuántas horas?',
    'Hours requested': 'Horas solicitadas',
    '2 hours': '2 horas', '3 hours': '3 horas', '4 hours': '4 horas', '5 hours': '5 horas',
    '6 hours': '6 horas', '7 hours': '7 horas', '8 hours': '8 horas',
    'Moves of 2 or 3 hours need no deposit. For 4 hours or more, a $100 deposit for each move day holds your date and goes toward your final bill.':
      'Las mudanzas de 2 o 3 horas no requieren depósito. Para 4 horas o más, un depósito de $100 por cada día de mudanza aparta su fecha y se aplica a su factura final.',
    "When's your move?": '¿Cuándo es su mudanza?',
    'Tap every move day you need. For moves of 4 hours or more, each day holds with a $100 deposit toward your final bill.':
      'Toque cada día de mudanza que necesite. Para mudanzas de 4 horas o más, cada día se aparta con un depósito de $100 que se aplica a su factura final.',
    'Previous month': 'Mes anterior',
    'Next month': 'Mes siguiente',
    'Available to request': 'Disponible para solicitar',
    'Limited': 'Limitado',
    'Unavailable': 'No disponible',
    'Names and job details stay private. Paid dates appear only as unavailable.': 'Los nombres y detalles de cada trabajo son privados. Las fechas pagadas aparecen solo como no disponibles.',
    'No move days selected yet': 'Aún no ha elegido días de mudanza',
    'Checking selected move days…': 'Revisando los días elegidos…',
    'Checking current availability…': 'Revisando la disponibilidad…',
    'One selected day was taken. Please review the remaining move days.': 'Uno de los días elegidos ya se ocupó. Revise los días que quedan.',
    'Choose a move day — exact availability is checked again before payment.': 'Elija un día de mudanza; la disponibilidad exacta se vuelve a revisar antes del pago.',
    'Preferred start time': 'Hora de inicio preferida',
    'Morning': 'Mañana', 'Afternoon': 'Tarde', 'Flexible': 'Flexible',
    'Where are you moving?': '¿A dónde se muda?',
    'A quick route and access check is enough for now.': 'Por ahora basta con revisar la ruta y el acceso.',
    'Moving from': 'Se muda desde',
    'e.g. Pearl District, Portland': 'p. ej., Pearl District, Portland',
    'Moving to': 'Se muda a',
    'e.g. Beaverton, OR': 'p. ej., Beaverton, OR',
    'Getting in and out': 'Acceso',
    'Ground floor': 'Planta baja', 'Stairs': 'Escaleras', 'Elevator': 'Elevador',
    'Parking for the truck': 'Estacionamiento para el camión',
    'Available': 'Disponible', 'Tight': 'Reducido', 'Not sure': 'No estoy seguro',
    'Anything else we should know?': '¿Algo más que debamos saber?',
    'Fragile items, a piano, tight hallways — whatever helps us plan.': 'Objetos frágiles, un piano, pasillos angostos: todo lo que nos ayude a planear.',
    'Last step — where should we send it?': 'Último paso: ¿a dónde se lo enviamos?',
    'Full name': 'Nombre completo',
    'Jordan Reyes': 'María López',
    'Phone number': 'Número de teléfono',
    'Email address': 'Correo electrónico',
    'you@email.com': 'usted@correo.com',
    'Stripe will email your receipt. Your selected days are confirmed once payment is verified.': 'Stripe le enviará su recibo por correo. Sus días quedan confirmados en cuanto se verifique el pago.',
    'Stripe will email your receipt. Your selected days are confirmed once payment is verified. The deposit goes toward your final bill and is non-refundable.':
      'Stripe le enviará su recibo por correo. Sus días quedan confirmados en cuanto se verifique el pago. El depósito se aplica a su factura final y no es reembolsable.',
    'Mason will confirm your day and crew with you shortly.': 'Mason confirmará pronto con usted el día y el equipo.',
    '← Back': '← Atrás',
    'Next →': 'Siguiente →',
    'Pay Deposit & Reserve': 'Pagar depósito y reservar',
    'Send My Request': 'Enviar mi solicitud',
    'Sending your request…': 'Enviando su solicitud…',
    'Request sent': 'Solicitud enviada',
    'Opening secure checkout…': 'Abriendo el pago seguro…',
    'Your request did not go through. Please try again in a moment.': 'Su solicitud no se envió. Intente de nuevo en un momento.',
    'Your request did not go through. Please try again in a moment, or tell Mason in the chat.': 'Su solicitud no se envió. Intente de nuevo en un momento, o dígaselo a Mason en el chat.',
    'We are getting more requests than usual right now. Please call us at 971-777-6660.': 'Estamos recibiendo más solicitudes de lo normal en este momento. Llámenos al 971-777-6660.',
    'Secure payment could not be opened.': 'El pago seguro no se pudo abrir.',
    'Secure payment could not be opened. Please try again.': 'El pago seguro no se pudo abrir. Intente de nuevo.',
    'Payment was canceled. Your move days are not confirmed; you can review the form and try again.': 'El pago se canceló. Sus días aún están pendientes; puede revisar el formulario e intentarlo de nuevo.',
    'Your information is used only to prepare your estimate. No spam, no third parties, no pressure — ever.':
      'Usamos su información solo para preparar su cotización. Sin correo no deseado, sin terceros y sin presión.',
    'Crew:': 'Equipo:', 'Hours:': 'Horas:', 'Move days:': 'Días de mudanza:', 'Deposit:': 'Depósito:', 'Access:': 'Acceso:', 'Route:': 'Ruta:',
    'Not selected': 'Sin elegir',
    'A-1 Best Moving LLC': 'A-1 Best Moving LLC',
    'Company': 'Empresa',
    'Hours': 'Horario',
    'Get Started': 'Comenzar',
    'Free Estimate': 'Cotización gratis',
    '© 2026 A-1 Best Moving. All rights reserved.': '© 2026 A-1 Best Moving. Todos los derechos reservados.',
    'Powered by Hurkl AI': 'Con tecnología de Hurkl AI',
    // confirmation page
    'Reservation Confirmation | A-1 Best Moving': 'Confirmación de reserva | A-1 Best Moving',
    'Secure reservation': 'Reserva segura',
    'Verifying your payment…': 'Verificando su pago…',
    'This normally takes only a few seconds. Please keep this page open.': 'Normalmente toma unos segundos. Mantenga esta página abierta.',
    'Stripe is emailing your A-1 Best Moving receipt to the address used at checkout.': 'Stripe le está enviando su recibo de A-1 Best Moving al correo que usó al pagar.',
    'Back to A-1 Best Moving': 'Volver a A-1 Best Moving',
    'Payment verified. Your move days are reserved.': 'Pago verificado. Sus días de mudanza están reservados.',
    'A-1 Best Moving received your reservation deposit.': 'A-1 Best Moving recibió su depósito de reserva.',
    'Payment received—confirmation is still processing.': 'Pago recibido; la confirmación sigue en proceso.',
    'Stripe will email your receipt. Refresh this page in a moment to see the verified reservation.': 'Stripe le enviará su recibo. Actualice esta página en un momento para ver la reserva verificada.',
    'We are still checking the confirmation.': 'Seguimos revisando la confirmación.',
    'Do not pay again. Stripe will email your receipt if the payment succeeded.': 'No es necesario pagar de nuevo. Stripe le enviará su recibo si el pago se completó.',
    'We could not identify this payment.': 'No pudimos identificar este pago.',
    'Return to the booking form and try again.': 'Vuelva al formulario de reserva e intente de nuevo.',
    'This reservation was not completed.': 'Esta reserva no se completó.',
    'No move day was confirmed. Return to the booking form to try again.': 'No se confirmó ningún día de mudanza. Vuelva al formulario de reserva para intentarlo de nuevo.',
    // menu and footer
    'Services': 'Servicios', 'About': 'Nosotros', 'Contact': 'Contacto', 'About Us': 'Nosotros',
    'Book Your Move': 'Reserve su mudanza',
    '/ Services': '/ Servicios', '/ About': '/ Nosotros', '/ Contact': '/ Contacto',
    "Labor-only moving help across Greater Portland. The best move you'll make.": 'Mano de obra para mudanzas en todo Portland. La mejor mudanza que hará.',
    'Book Anytime': 'Reserve cuando quiera',
    'Online booking, day or night': 'Reservas en línea, de día o de noche',
    'Mason answers questions anytime': 'Mason responde sus preguntas a cualquier hora',
    // services page
    'Moving Labor Services in Portland | A-1 Best Moving': 'Servicios de mano de obra para mudanzas en Portland | A-1 Best Moving',
    'Labor-only moving help in Portland: loading and unloading, packing, apartment and home moves, POD and storage moves, and furniture and heavy lifting.':
      'Mano de obra para mudanzas en Portland: carga y descarga, empaque, mudanzas de apartamentos y casas, contenedores POD y bodegas, y muebles y objetos pesados.',
    'What we do': 'Lo que hacemos',
    'Moving labor for Portland homes, apartments and offices.': 'Mano de obra para mudanzas de casas, apartamentos y oficinas en Portland.',
    'You bring the rental truck, POD or storage unit. Our crew brings the muscle and the care: loading, unloading and moving your belongings so your move day goes smoothly.':
      'Usted consigue el camión de alquiler, el contenedor POD o la bodega. Nuestro equipo pone la fuerza y el cuidado: cargamos, descargamos y movemos sus pertenencias para que su día de mudanza salga bien.',
    'Loading & Unloading': 'Carga y descarga',
    'We load your rental truck, POD or trailer tight and secure, then unload it at your new place, room by room.': 'Cargamos su camión de alquiler, contenedor POD o remolque de forma firme y segura, y lo descargamos en su nuevo hogar, cuarto por cuarto.',
    'Packing & Unpacking': 'Empaque y desempaque',
    'Help boxing up your home before the move and getting settled after it.': 'Le ayudamos a empacar antes de la mudanza y a acomodarse después.',
    'Apartment & Home Moves': 'Mudanzas de apartamentos y casas',
    'Studios, apartments and houses, including stairs and elevators.': 'Estudios, apartamentos y casas, con escaleras o elevador.',
    'POD & Storage Moves': 'Contenedores POD y bodegas',
    'Loading and unloading portable containers and storage units.': 'Carga y descarga de contenedores portátiles y bodegas.',
    'Furniture & Heavy Lifting': 'Muebles y objetos pesados',
    'Couches, dressers, appliances and the big pieces that need more hands.': 'Sofás, cómodas, electrodomésticos y las piezas grandes que necesitan más manos.',
    'Help When You Need It': 'Ayuda cuando la necesite',
    'Choose your crew size and hours. Same-day help when the schedule allows.': 'Elija el tamaño de su equipo y las horas. Ayuda el mismo día cuando la agenda lo permite.',
    'How booking works': 'Cómo reservar',
    'Pick your crew and hours': 'Elija su equipo y las horas',
    'Choose 1, 2 or 3 movers and the hours you need. Mason gives you your price right away.': 'Elija 1, 2 o 3 personas y las horas que necesita. Mason le da su precio de inmediato.',
    'Reserve your day': 'Aparte su día',
    'Moves of 2 or 3 hours are a simple request with no deposit. For 4 hours or more, a $100 deposit for each move day holds your date and goes toward your final bill.':
      'Las mudanzas de 2 o 3 horas son una solicitud sencilla, sin depósito. Para 4 horas o más, un depósito de $100 por cada día de mudanza aparta su fecha y se aplica a su factura final.',
    'Move day': 'El día de la mudanza',
    'Our crew arrives ready to work. Payments are handled securely online, so move day stays focused on your move.':
      'Nuestro equipo llega listo para trabajar. Los pagos se hacen en línea de forma segura, así el día de la mudanza se enfoca en su mudanza.',
    'Where we work': 'Dónde trabajamos',
        "SE, NE, SW and NW Portland, Lake Oswego, Dunthorpe, West Linn, Milwaukie, Happy Valley, Oregon City, Clackamas, Wilsonville, Tualatin, Sherwood, Tigard, Beaverton, Hillsboro, Gresham, Boring and Estacada, plus Vancouver, Camas and Battle Ground in Washington.":
      "SE, NE, SW y NW de Portland, Lake Oswego, Dunthorpe, West Linn, Milwaukie, Happy Valley, Oregon City, Clackamas, Wilsonville, Tualatin, Sherwood, Tigard, Beaverton, Hillsboro, Gresham, Boring y Estacada, además de Vancouver, Camas y Battle Ground en Washington.",
    // Homepage text and Service Areas page (founder, 2026-12-07)
    "Portland Movers | Labor-Only Moving Help | A-1 Best Moving":
      "Mudanzas en Portland | Mano de obra para mudanzas | A-1 Best Moving",
    "Portland movers for loading, unloading, packing and heavy lifting. Labor-only help for homes, apartments and offices. Book online today.":
      "Ayuda para mudanzas en Portland: carga, descarga, empaque y objetos pesados. Mano de obra para casas, apartamentos y oficinas en toda el área de Portland. Reserve en línea hoy.",
    "Portland Movers: Labor-Only Moving Help":
      "Mudanzas en Portland: mano de obra para su mudanza",
    "What our crew does":
      "Lo que hace nuestro equipo",
    "Loading and unloading rental trucks, PODs and trailers":
      "Carga y descarga de camiones de alquiler, contenedores POD y remolques",
    "Packing and unpacking":
      "Empaque y desempaque",
    "Apartment and home moves, including stairs and elevators":
      "Mudanzas de apartamentos y casas, con escaleras y elevadores",
    "POD and storage unit moves":
      "Mudanzas de contenedores POD y bodegas",
    "Furniture, appliances and heavy lifting":
      "Muebles, electrodomésticos y objetos pesados",
    "Crews work 8 AM to 5 PM, Monday through Saturday. Book online or talk to Mason any time of day.":
      "Nuestros equipos trabajan de 8 AM a 5 PM, de lunes a sábado. Reserve en línea o hable con Mason a cualquier hora.",
    "Common questions":
      "Preguntas frecuentes",
    "Do you bring a moving truck?":
      "¿Ustedes traen el camión de mudanza?",
    "A-1 Best Moving is a labor-only moving company. You choose the rental truck, POD or storage unit that fits your budget, and our crew handles the loading, unloading and heavy lifting.":
      "A-1 Best Moving ofrece mano de obra para mudanzas. Usted elige el camión de alquiler, el contenedor POD o la bodega que mejor se ajuste a su presupuesto, y nuestro equipo se encarga de cargar, descargar y mover lo pesado.",
    "How do I get my price?":
      "¿Cómo obtengo mi precio?",
    "Talk to Mason on this website or call him at (971) 353-5572, any time of day. Tell him your crew size and hours, and he gives you your price right away.":
      "Hable con Mason en este sitio o llámelo al (971) 353-5572, a cualquier hora. Dígale cuántos ayudantes y cuántas horas necesita, y él le da su precio al instante.",
    "How does booking work?":
      "¿Cómo funciona la reserva?",
    "Book online in a couple of minutes. Moves of 2 or 3 hours are a simple request. For 4 hours or more, a $100 deposit for each move day reserves your date and goes toward your final bill. Every job has a 2-hour minimum.":
      "Reserve en línea en un par de minutos. Las mudanzas de 2 o 3 horas son una simple solicitud. Para 4 horas o más, un depósito de $100 por cada día de mudanza reserva su fecha y se aplica a su cuenta final. Cada trabajo tiene un mínimo de 2 horas.",
    "What are your hours?":
      "¿Cuál es su horario?",
    "Our crews work 8 AM to 5 PM, Monday through Saturday. Online booking and Mason are available day or night.":
      "Nuestros equipos trabajan de 8 AM a 5 PM, de lunes a sábado. La reserva en línea y Mason están disponibles de día y de noche.",
    "Where do you work?":
      "¿Dónde trabajan?",
    "Portland and the surrounding cities, including Lake Oswego, West Linn, Beaverton, Hillsboro, Gresham, Oregon City, Wilsonville and Tualatin, plus Vancouver, Camas and Battle Ground in Washington.":
      "Portland y las ciudades cercanas, como Lake Oswego, West Linn, Beaverton, Hillsboro, Gresham, Oregon City, Wilsonville y Tualatin, además de Vancouver, Camas y Battle Ground en Washington.",
    "See our service areas":
      "Vea nuestras áreas de servicio",
    "Service Areas":
      "Áreas de servicio",
    "/ Service Areas":
      "/ Áreas de servicio",
    "Movers Near Portland: Service Areas | A-1 Best Moving":
      "Mudanzas cerca de Portland: áreas de servicio | A-1 Best Moving",
    "A-1 Best Moving helps with moves across Portland, Lake Oswego, West Linn, Beaverton, Hillsboro, Gresham, Oregon City, Wilsonville, Tualatin and Vancouver, WA.":
      "A-1 Best Moving ayuda con mudanzas en Portland, Lake Oswego, West Linn, Beaverton, Hillsboro, Gresham, Oregon City, Wilsonville, Tualatin y Vancouver, WA.",
    "Movers across the Portland metro area.":
      "Mudanzas en toda el área metropolitana de Portland.",
    "A-1 Best Moving brings labor-only moving help to Portland and the cities around it. You choose the rental truck, POD or storage unit, and our crew handles the loading, unloading and heavy lifting.":
      "A-1 Best Moving ofrece mano de obra para mudanzas en Portland y las ciudades cercanas. Usted elige el camión de alquiler, el contenedor POD o la bodega, y nuestro equipo se encarga de cargar, descargar y mover lo pesado.",
    "Movers in Portland":
      "Mudanzas en Portland",
    "Moves in every part of the city: SE, NE, SW and NW Portland. Apartments, condos and houses, including stairs and elevators.":
      "Mudanzas en toda la ciudad: SE, NE, SW y NW de Portland. Apartamentos, condominios y casas, con escaleras y elevadores.",
    "Movers in Lake Oswego, Dunthorpe and West Linn":
      "Mudanzas en Lake Oswego, Dunthorpe y West Linn",
    "Careful, experienced hands for larger homes and fine furniture, from loading the truck to placing each piece in its new room.":
      "Manos cuidadosas y con experiencia para casas grandes y muebles finos, desde cargar el camión hasta colocar cada pieza en su nuevo cuarto.",
    "Movers in Clackamas County":
      "Mudanzas en el condado de Clackamas",
    "Milwaukie, Happy Valley, Oregon City, Clackamas, Boring and Estacada. Help with home moves, storage units and POD loading.":
      "Milwaukie, Happy Valley, Oregon City, Clackamas, Boring y Estacada. Ayuda con mudanzas de casas, bodegas y carga de contenedores POD.",
    "Movers in Washington County":
      "Mudanzas en el condado de Washington",
    "Beaverton, Hillsboro, Tigard, Tualatin, Sherwood and Wilsonville. Apartment and home moves, office moves and heavy lifting.":
      "Beaverton, Hillsboro, Tigard, Tualatin, Sherwood y Wilsonville. Mudanzas de apartamentos, casas y oficinas, y objetos pesados.",
    "Movers in East Multnomah County":
      "Mudanzas en el este del condado de Multnomah",
    "Gresham and the east side. Loading, unloading and moving help on your schedule.":
      "Gresham y el lado este. Carga, descarga y ayuda con su mudanza en el horario que usted elija.",
    "Movers in Southwest Washington":
      "Mudanzas en el suroeste de Washington",
    "Vancouver, Camas and Battle Ground. Our crews cross the river for moves of every size.":
      "Vancouver, Camas y Battle Ground. Nuestros equipos cruzan el río para mudanzas de todo tamaño.",
    "Moving to a city near these areas?":
      "¿Se muda a una ciudad cerca de estas áreas?",
    "Talk to Mason. He checks your location and lets you know right away how our crew can help.":
      "Hable con Mason. Él revisa su ubicación y le dice al instante cómo puede ayudarle nuestro equipo.",
    "Book your day online in a couple of minutes, or talk to Mason for your price.":
      "Reserve su día en línea en un par de minutos, o hable con Mason para recibir su precio.",
    'Ready to plan your move?': '¿Listo para planear su mudanza?',
    'Talk to Mason for your price, or book your day online in a couple of minutes.': 'Hable con Mason para saber su precio, o reserve su día en línea en un par de minutos.',
    // about page
    'About A-1 Best Moving | Portland Moving Labor': 'Sobre A-1 Best Moving | Mano de obra para mudanzas en Portland',
    'A-1 Best Moving LLC is a Portland moving-labor company: careful, hardworking crews for loading, unloading and moving, with easy online booking.':
      'A-1 Best Moving LLC es una empresa de mano de obra para mudanzas en Portland: equipos cuidadosos y trabajadores para cargar, descargar y mover, con reservas fáciles en línea.',
    'About us': 'Nosotros',
    "The best move you'll make.": 'La mejor mudanza que hará.',
    'A-1 Best Moving LLC is a Portland moving-labor company. We focus on one job and do it well: strong, careful hands for loading, unloading and moving your belongings.':
      'A-1 Best Moving LLC es una empresa de mano de obra para mudanzas en Portland. Nos enfocamos en un trabajo y lo hacemos bien: manos fuertes y cuidadosas para cargar, descargar y mover sus pertenencias.',
    'Labor-only, done right': 'Solo mano de obra, bien hecha',
    'You choose the truck or container that fits your budget. We bring a hardworking crew that treats your home and belongings with care.': 'Usted elige el camión o contenedor que le conviene. Nosotros llevamos un equipo trabajador que cuida su hogar y sus pertenencias.',
    'Easy booking with Mason': 'Reservas fáciles con Mason',
    'Mason, our office manager, answers your questions, gives you your price and helps you book, any time of day.': 'Mason, nuestro gerente de oficina, responde sus preguntas, le da su precio y le ayuda a reservar, a cualquier hora.',
    'Clear, simple payments': 'Pagos claros y sencillos',
    'Every payment is handled securely online. Deposits go toward your final bill, and the crew stays focused on the work.': 'Todos los pagos se hacen en línea de forma segura. Los depósitos se aplican a su factura final y el equipo se enfoca en el trabajo.',
    'Local to Portland': 'De aquí, de Portland',
    'We serve Portland and the surrounding cities, from Hillsboro to Gresham and across the river to Vancouver.': 'Atendemos Portland y las ciudades cercanas, desde Hillsboro hasta Gresham y del otro lado del río hasta Vancouver.',
    "Let's get you moved.": 'Hagamos su mudanza.',
    'Talk to Mason or book your day online.': 'Hable con Mason o reserve su día en línea.',
    // contact page
    'Contact A-1 Best Moving | Portland Moving Labor': 'Contacto | A-1 Best Moving',
    'Reach A-1 Best Moving: talk to Mason any time on our website, book your move online, or email us.': 'Comuníquese con A-1 Best Moving: hable con Mason a cualquier hora en nuestro sitio, reserve su mudanza en línea o escríbanos.',
    "Let's get your move on the calendar.": 'Pongamos su mudanza en el calendario.',
    'The fastest way to reach us is Mason, right here on our website, any time of day. He can answer questions, give you your price and help you book.':
      'La forma más rápida de comunicarse con nosotros es Mason, aquí en nuestro sitio, a cualquier hora. Él responde sus preguntas, le da su precio y le ayuda a reservar.',
    'Questions, prices and booking, any time of day.': 'Preguntas, precios y reservas, a cualquier hora.',
    'Book online': 'Reserve en línea',
    'Choose your crew, hours and move day in a couple of minutes.': 'Elija su equipo, las horas y el día de mudanza en un par de minutos.',
    'Email': 'Correo electrónico',
    // what the customer's tap sends to Mason
    'I would like a fast moving quote. Please walk me through it and keep it quick.': 'Quisiera una cotización rápida para mi mudanza. Guíeme paso a paso, por favor, y que sea breve.',
    'I need a moving quote and want to schedule my move. Please walk me through it and keep it quick.': 'Necesito una cotización y quiero programar mi mudanza. Guíeme paso a paso, por favor, y que sea breve.',
  };

  // Not yet confirmed by the founder, so the Spanish copy leaves them out (the English page is unchanged).
  var HIDE_ES = {
    'Licensed, bonded & insured · OR Moving Permit #4471': true,
    'Full-service residential and commercial moving, built around one idea: your belongings deserve to arrive exactly as they left.': true,
    'Mon–Sat: 7am – 8pm': true, 'Sun: 9am – 5pm': true, '24/7 move-day support': true,
  };

  var MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MONTHS_ES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function months(s) {
    // "December 19, 2026" reads "19 de diciembre de 2026" in Spanish.
    s = s.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}), (\d{4})\b/g,
      function (_, mo, d, y) { return d + ' de ' + MONTHS_ES[MONTHS_EN.indexOf(mo)] + ' de ' + y; });
    return s.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/g, function (m) { return MONTHS_ES[MONTHS_EN.indexOf(m)]; });
  }
  // Text built from parts (counts, dates, amounts).
  var PATTERNS = [
    [/^(\d+) (day|days) selected: (.*) — Deposit: \$100 × (\d+) = \$(\d+)$/, function (m) { return m[1] + (m[1] === '1' ? ' día elegido: ' : ' días elegidos: ') + months(m[3]) + ' — Depósito: $100 × ' + m[4] + ' = $' + m[5]; }],
    [/^\$100 × (\d+) = \$(\d+), applied to your final bill$/, function (m) { return '$100 × ' + m[1] + ' = $' + m[2] + ', se aplica a su factura final'; }],
    [/^None needed for a (\d+) hours? move$/, function (m) { return 'No se necesita para una mudanza de ' + m[1] + ' horas'; }],
    [/^(.*) · (Morning|Afternoon|Flexible)$/, function (m) { return (translate(m[1]) || months(m[1])) + ' · ' + ES[m[2]]; }],
    [/^(Ground floor|Stairs|Elevator|—) · (Available|Tight|Not sure)$/, function (m) { return (ES[m[1]] || m[1]) + ' · ' + ES[m[2]]; }],
    [/^Selected: (.*)$/, function (m) { return 'Seleccionado: ' + months(m[1]); }],
    [/^Thank you(, (.+))?! Your request is in\. Our payment page did not open, so no deposit came with this request and your days are not held yet\. A-1 will contact you to confirm them\.$/, function (m) { return '¡Gracias' + (m[2] ? ', ' + m[2] : '') + '! Recibimos su solicitud. Nuestra página de pago no se abrió, así que esta solicitud llegó sin depósito y sus días aún no están reservados. A-1 se comunicará con usted para confirmarlos.'; }],
    [/^Thank you(, (.+))?! Your request is in\. Mason will confirm your day and crew with you shortly\.$/, function (m) { return '¡Gracias' + (m[2] ? ', ' + m[2] : '') + '! Recibimos su solicitud. Mason confirmará pronto con usted el día y el equipo.'; }],
    [/^Move days?: (.*)$/, function (m) { return (m[0].indexOf('Move days') === 0 ? 'Días de mudanza: ' : 'Día de mudanza: ') + months(m[1]); }],
    [/^(January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})$/, function (m) { return months(m[1]) + ' de ' + m[2]; }],
  ];

  function translate(s) {
    var key = s.replace(/\s+/g, ' ').trim();
    if (!key) return null;
    if (Object.prototype.hasOwnProperty.call(ES, key)) return ES[key];
    for (var i = 0; i < PATTERNS.length; i++) {
      var m = key.match(PATTERNS[i][0]);
      if (m) return PATTERNS[i][1](m);
    }
    return null;
  }
  window.A1_T = function (s) { return translate(s) || s; };

  var ATTRS = ['placeholder', 'aria-label', 'alt', 'title', 'data-mason-message'];
  function hideIfUnconfirmed(node) {
    var t = (node.nodeValue || '').replace(/\s+/g, ' ').trim();
    if (!HIDE_ES[t] || !node.parentElement) return false;
    node.parentElement.style.display = 'none';
    return true;
  }
  function doText(node) {
    if (hideIfUnconfirmed(node)) return;
    var out = translate(node.nodeValue);
    if (out !== null && out !== node.nodeValue.trim()) {
      var lead = node.nodeValue.match(/^\s*/)[0], tail = node.nodeValue.match(/\s*$/)[0];
      node.nodeValue = lead + out + tail;
    }
  }
  function doElement(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute && el.getAttribute(ATTRS[i]);
      if (v) { var out = translate(v); if (out !== null && out !== v) el.setAttribute(ATTRS[i], out); }
    }
    if (el.tagName === 'A') {
      var href = el.getAttribute('href');
      if (href && SPANISH_PAGES[href.split('#')[0]]) el.setAttribute('href', SPANISH_PAGES[href.split('#')[0]] + (href.indexOf('#') > -1 ? href.slice(href.indexOf('#')) : ''));
    }
  }
  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 || root.tagName === 'SCRIPT' || root.tagName === 'STYLE' || root.id === 'a1-lang-switch') return;
    // The customer's own words and Mason's replies are never touched.
    if (root.classList && (root.classList.contains('mason-panel-body') || root.id === 'mason-thread')) return;
    doElement(root);
    for (var c = root.firstChild; c; c = c.nextSibling) walk(c);
  }

  function inThread(n) {
    var el = n.nodeType === 1 ? n : n.parentElement;
    return !!(el && el.closest && el.closest('#mason-thread'));
  }

  document.documentElement.lang = 'es';
  document.addEventListener('DOMContentLoaded', function () {
    document.title = translate(document.title) || document.title;
    var d = document.querySelector('meta[name="description"]');
    if (d) { var dt = translate(d.content); if (dt) d.content = dt; }
    var c = document.querySelector('link[rel="canonical"]');
    if (c) c.href = location.origin + (SPANISH_PAGES[englishPath(path)] || '/es/');
    // Calendar weekday letters, Sunday first (the two T's and two S's need their position).
    var DAYS_ES = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
    document.querySelectorAll('.wcal-weekdays, .wcal-dow').forEach(function (row) {
      var spans = row.querySelectorAll('span');
      if (spans.length === 7) spans.forEach(function (sp, i) { sp.textContent = DAYS_ES[i]; });
    });
    // The home picture has English words in it, so the Spanish home adds the same three steps above it.
    var art = document.querySelector('.reference-art');
    if (art && !document.getElementById('a1-es-steps')) {
      var bar = document.createElement('p');
      bar.id = 'a1-es-steps';
      bar.textContent = 'Hable con Mason · Reciba su precio ahora · Programe su mudanza';
      bar.style.cssText = 'margin:0;padding:14px 16px;background:#111;color:#f5c542;text-align:center;font:700 19px/1.35 Inter,system-ui,sans-serif';
      art.parentNode.insertBefore(bar, art);
    }
    walk(document.body);
    addSwitch();
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (inThread(m.target)) return;
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doElement(m.target);
        else m.addedNodes.forEach(function (n) { if (!inThread(n)) walk(n); });
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  });
})();
