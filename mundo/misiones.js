/* CONTENIDO del mundo: zonas, misiones y cofres.
   Este es el archivo para editar textos y preguntas. No hace falta tocar los demás.
   Cada misión: id (no cambiarlo: guarda el progreso), z = zona, sem = semana del cronograma,
   n = nombre, t = tema, idea = lo que hay que saber, teo = sección de teoria.html, retos = desafíos. */
window.SITIO = '../';
window.ZONAS = [
 { id:'intro', n:'Plaza Partida', mod:'Módulo introductorio', col:'#ffd23f', ini:'2027-03-01', txt:'El punto de encuentro. Acá empieza la temporada.' },
 { id:'m1', n:'Fuerte Firewall', mod:'1. Ciudadanía digital', col:'#38b6ff', ini:'2027-03-15', txt:'Una fortaleza que protege tus datos.' },
 { id:'m2', n:'Puerto Paquete', mod:'2. Dispositivos e Internet', col:'#ff8a1f', ini:'2027-04-05', txt:'Por este muelle entra y sale cada mensaje.' },
 { id:'m3', n:'Barranco Binario', mod:'3. Datos e información', col:'#b44dff', ini:'2027-05-10', txt:'Una mina de cristales de ceros y unos.' },
 { id:'m4', n:'Altos Algoritmo', mod:'4. Algoritmos', col:'#3ddc5b', ini:'2027-06-07', txt:'Ruinas que solo se abren paso a paso.' },
 { id:'m5', n:'Barrio Bloque', mod:'5. Programación', col:'#ff4d6d', ini:'2027-07-05', txt:'Una ciudad construida con código.' },
 { id:'m6', n:'Nevado Neuronal', mod:'6. Inteligencia artificial', col:'#4de8e0', ini:'2027-09-27', txt:'Un laboratorio donde las máquinas aprenden de ejemplos.' },
 { id:'m7', n:'Volcán Victoria', mod:'7. Proyecto final', col:'#ff6b1a', ini:'2027-11-01', txt:'La cima. Desde acá despega tu proyecto.' }
];

window.MISIONES = [
/* ───────────── PLAZA PARTIDA ───────────── */
{ id:'i1', z:'intro', sem:'1', n:'Aterrizaje', t:'¿Qué es la Ciencia de la Computación?', teo:'intro-0',
  idea:'La informática estudia cómo se representan, guardan, procesan y transmiten los datos para resolver problemas. Usar una app es como leer un libro. Crearla es como escribirlo.',
  retos:[
   { t:'clasif', q:'¿Es usar tecnología o es crearla?', b:['Usar','Crear'], i:[['Mirar un video en el celular',0],['Programar un juego en Scratch',1],['Mandar un audio',0],['Diseñar los pasos de un robot',1],['Jugar una partida en línea',0],['Inventar un algoritmo para ordenar turnos',1]] },
   { t:'quiz', q:'En este curso, ¿qué hacemos cuando algo sale mal?', o:['Borramos todo y no lo contamos','Buscamos el error, lo registramos y lo corregimos','Esperamos a que se arregle solo'], r:1, f:'Eso es depurar. Equivocarse es parte del trabajo.' } ] },
{ id:'i2', z:'intro', sem:'2', n:'Tu equipamiento', t:'Matriz FODA como estudiantes', teo:'intro-1',
  idea:'La matriz FODA ordena Fortalezas, Oportunidades, Debilidades y Amenazas. Las fortalezas y debilidades son tuyas. Las oportunidades y amenazas vienen de afuera.',
  retos:[
   { t:'clasif', q:'¿En qué casillero de la matriz va cada frase?', b:['Fortaleza','Oportunidad','Debilidad','Amenaza'], i:[['Soy bueno explicando a otros',0],['El liceo tiene sala de informática',1],['Me cuesta organizar mis archivos',2],['En casa se corta seguido Internet',3],['Me gusta resolver acertijos',0],['Hay un club de ciencias abierto',1]] },
   { t:'ficha', q:'Armá tu equipamiento para el año', campos:[['Mi fortaleza para un equipo','Ej.: soy paciente cuando algo no sale'],['Algo que quiero mejorar','Ej.: leer bien la consigna antes de empezar']] } ] },

/* ───────────── FUERTE FIREWALL ───────────── */
{ id:'m1a', z:'m1', sem:'3', n:'Rastro en la arena', t:'Identidad y huella digital', teo:'m1-0',
  idea:'Tu huella digital es el rastro de datos que deja cada cosa que hacés en línea. Es activa si lo compartís a propósito y pasiva si se registra sin que lo notes.',
  retos:[
   { t:'clasif', q:'¿Huella activa o pasiva?', b:['Activa','Pasiva'], i:[['Subir una foto',0],['La ubicación que guarda una app',1],['Comentar una publicación',0],['Las cookies de un sitio',1],['Completar tu perfil',0],['El tiempo que miraste un video',1],['Tu dirección IP al navegar',1]] },
   { t:'quiz', q:'Tu cuenta es privada. ¿Lo que subís puede salir de ahí?', o:['No, privada quiere decir que es imposible','Sí, cualquier contacto puede hacer una captura','Solo si vos lo volvés a subir'], r:1, f:'La cuenta privada ayuda, pero no impide las capturas ni las copias.' } ] },
{ id:'m1b', z:'m1', sem:'3', n:'La bóveda', t:'Datos personales y sensibles', teo:'m1-1',
  idea:'Un dato personal permite identificar a alguien. Un dato sensible, además, puede dar lugar a discriminación: salud, religión, opiniones políticas, origen étnico.',
  retos:[
   { t:'clasif', q:'¿Qué nivel de protección tiene cada dato?', b:['No es personal','Personal','Sensible'], i:[['Tu cédula',1],['Una enfermedad que tenés',2],['La capital de Uruguay',0],['Tu foto con el uniforme',1],['La religión de tu familia',2],['El resultado de un partido',0],['Tu número de teléfono',1]] },
   { t:'quiz', q:'Querés publicar una foto donde aparece una compañera. ¿Qué hacés?', o:['La subo, porque la saqué yo','Le pido permiso antes','La subo y la borro si se queja'], r:1, f:'La imagen es un dato personal. Hace falta el consentimiento de quien aparece.' } ] },
{ id:'m1c', z:'m1', sem:'3', n:'El impostor', t:'Correo electrónico y phishing', teo:'m1-2',
  idea:'El phishing imita a alguien confiable para robarte datos. Usa urgencia, miedo o premios para que no te detengas a pensar.',
  mas:[['Simulador de correo','simuladores/correo.html']],
  retos:[
   { t:'correo', q:'Este correo es una trampa. Tocá las 5 pistas que lo delatan.', l:[
      ['De: Soporte Juegos <premios@juegos-regalo.example>',true,'La dirección no es la de la empresa real.'],
      ['Para: jugador@liceo.example',false],
      ['Asunto: ¡¡GANASTE 5000 MONEDAS!!',true,'Un premio que no pediste es un anzuelo.'],
      ['Hola, jugador:',false],
      ['Tenés solo 10 minutos para reclamarlo o tu cuenta será borrada.',true,'Urgencia y miedo: buscan que no pienses.'],
      ['Entrá con tu usuario y contraseña en http://juegos-gratis.example/login',true,'Nadie serio te pide la contraseña por un enlace.'],
      ['Saludos.',false],
      ['Adjunto: premio.exe',true,'Un archivo inesperado puede ser un programa dañino.'] ] },
   { t:'quiz', q:'Un sitio tiene el candado (https). ¿Qué quiere decir?', o:['Que el sitio es honesto','Que la conexión está cifrada','Que no tiene virus'], r:1, f:'Un sitio falso también puede tener candado. Solo protege el viaje de los datos.' } ] },
{ id:'m1d', z:'m1', sem:'4', n:'Torre de la verdad', t:'Verificar información', teo:'m1-3',
  idea:'Tres criterios para revisar un contenido: credibilidad (quién lo dice), exactitud (si se puede comprobar) y objetividad (si informa o quiere convencer).',
  retos:[
   { t:'clasif', q:'¿Qué criterio estás usando con cada pregunta?', b:['Credibilidad','Exactitud','Objetividad'], i:[['¿Quién escribió esto?',0],['¿Otras fuentes dicen lo mismo?',1],['¿Me quiere vender algo?',2],['¿Es especialista en el tema?',0],['¿El dato se puede comprobar?',1],['¿Muestra una sola opinión?',2]] },
   { t:'multi', q:'Te llega un video viral. ¿Qué pasos te ayudan a verificarlo?', o:[['Leer más allá del título',true],['Confiar porque tiene muchos “me gusta”',false,'La popularidad no prueba que sea cierto.'],['Buscar la fecha',true],['Hacer una búsqueda inversa de la imagen',true],['Reenviarlo para preguntar si es verdad',false,'Reenviar algo sin verificar lo amplifica.'],['Contrastar con dos fuentes serias',true]] } ] },
{ id:'m1e', z:'m1', sem:'4', n:'Escuadrón de cuidado', t:'Redes sociales y riesgos en línea', teo:'m1-2',
  idea:'Ante acoso, engaños o mensajes que incomodan, no estás solo. Contale a una persona adulta de confianza y guardá las pruebas.',
  mas:[['Ciudadanía digital (Agesic)','https://www.gub.uy/agencia-gobierno-electronico-sociedad-informacion-conocimiento/tematica/ciudadania-digital']],
  retos:[
   { t:'pares', q:'Uní cada riesgo con su descripción', p:[['Ciberacoso','Molestar a alguien una y otra vez por medios digitales'],['Suplantación','Hacerse pasar por otra persona'],['Grooming','Un adulto se gana la confianza de un menor para abusar de él'],['Phishing','Mensaje trampa que imita a alguien confiable']] },
   { t:'multi', q:'Una compañera recibe insultos todos los días en un chat. ¿Qué ayuda?', o:[['Hablar con un adulto de confianza',true],['Borrar los mensajes enseguida',false,'Son pruebas. Conviene guardarlas.'],['Hacer capturas de los mensajes',true],['Contestar con más insultos',false,'Eso agranda el conflicto.'],['Bloquear y denunciar la cuenta',true],['Acompañarla y no reenviar',true]] } ] },

/* ───────────── PUERTO PAQUETE ───────────── */
{ id:'m2a', z:'m2', sem:'5', n:'Carga y descarga', t:'Entrada, proceso, salida y almacenamiento', teo:'m2-0',
  idea:'Todo sistema digital hace cuatro cosas: capta datos (entrada), trabaja con ellos (proceso), muestra o actúa (salida) y guarda (almacenamiento).',
  retos:[
   { t:'clasif', q:'¿Qué función cumple cada componente?', b:['Entrada','Proceso','Salida','Almacenamiento'], i:[['Teclado',0],['Parlante',2],['CPU',1],['Pendrive',3],['Micrófono',0],['Impresora',2],['Disco SSD',3],['Cámara',0]] },
   { t:'quiz', q:'Se cortó la luz y perdiste el texto que no guardaste. ¿Por qué?', o:['Estaba en la RAM, que se borra al apagar','Estaba en el disco, que se borra al apagar','El teclado no lo mandó'], r:0, f:'La RAM es rápida pero temporal. El disco guarda aunque no haya energía.' } ] },
{ id:'m2b', z:'m2', sem:'5 y 6', n:'La sala de máquinas', t:'Hardware, software y sistema operativo', teo:'m2-1',
  idea:'El hardware son las partes físicas y el software, los programas. El sistema operativo reparte la memoria y el procesador, ordena los archivos y maneja los periféricos.',
  retos:[
   { t:'clasif', q:'¿Hardware, sistema operativo o aplicación?', b:['Hardware','Sistema operativo','Aplicación'], i:[['Android',1],['Mouse',0],['Scratch',2],['Windows',1],['Placa de memoria',0],['Un navegador web',2],['Linux',1]] },
   { t:'orden', q:'Ordená las capas, desde lo físico hasta vos', i:['Hardware','Sistema operativo','Aplicación','Persona usuaria'], f:'Las aplicaciones funcionan “encima” del sistema operativo.' } ] },
{ id:'m2c', z:'m2', sem:'6', n:'Museo hundido', t:'Hitos de la historia de la computación', teo:'m2-2',
  idea:'De la calculadora mecánica de Pascal al celular pasaron más de 360 años. Cada invento hizo las máquinas más chicas, rápidas y cercanas a la gente.',
  retos:[
   { t:'orden', q:'Ordená los hitos, del más antiguo al más nuevo', i:['Pascalina, calculadora mecánica (Pascal)','Notas de Ada Lovelace: el primer algoritmo para una máquina','ENIAC, computadora que ocupaba una sala','Primer microprocesador comercial','La Web de Tim Berners-Lee','Comienza el Plan Ceibal'], f:'1642, 1843, 1946, 1971, 1991 y 2007.' },
   { t:'pares', q:'Uní cada hito con lo que cambió', p:[['Transistor','Reemplazó a las válvulas: más chico y barato'],['Microprocesador','Toda la CPU en un solo chip'],['World Wide Web','Abrió Internet al público'],['Plan Ceibal','Una computadora por niño en Uruguay']] } ] },
{ id:'m2d', z:'m2', sem:'7', n:'Red de muelles', t:'Redes: dispositivos, red local e Internet', teo:'m2-3',
  idea:'Una red local (LAN) une equipos cercanos con un switch o wifi. El router la conecta con otras redes. Internet es una red de redes.',
  retos:[
   { t:'pares', q:'Uní cada pieza de la red con su trabajo', p:[['Switch','Une los equipos de la red local por cable'],['Router','Conecta la red local con otras redes'],['Cable submarino','Lleva datos entre continentes'],['Punto de acceso wifi','Conecta equipos sin cables']] },
   { t:'quiz', q:'“Internet” y “la web” son…', o:['Lo mismo','Cosas distintas: la web es un servicio que funciona sobre Internet','Cosas distintas: Internet funciona sobre la web'], r:1, f:'El correo y los juegos en línea también usan Internet y no son la web.' } ] },
{ id:'m2e', z:'m2', sem:'8', n:'Entrega urgente', t:'IP, DNS y el viaje de un mensaje', teo:'m2-3',
  idea:'La dirección IP identifica a cada dispositivo. El DNS traduce nombres a IP, como una guía. Los datos viajan en paquetes y los routers eligen el camino.',
  retos:[
   { t:'dns', q:'Hacé de DNS: ¿a qué IP hay que mandar cada pedido?', tabla:[['liceo7.example','192.0.2.15'],['mapas.example','198.51.100.8'],['videos.example','203.0.113.40'],['clima.example','192.0.2.77']], pedidos:['mapas.example','clima.example','liceo7.example'] },
   { t:'ruta', q:'Llevá el paquete de tu compu al servidor. Los routers en rojo están caídos.',
     nodos:{PC:[11,50],A:[27,20],B:[27,80],C:[48,50],D:[68,18],E:[68,82],S:[88,50]}, lin:['PC-A','PC-B','A-C','B-C','A-D','C-D','C-E','B-E','D-S','E-S'], caidas:[['D'],['B','C']] },
   { t:'quiz', q:'¿Qué puede ver un sitio cuando lo visitás?', o:['Nada, si no te registrás','Tu dirección IP y otros datos de la conexión','Todo lo que hay en tu disco'], r:1, f:'Es parte de tu huella digital pasiva.' } ] },
{ id:'m2f', z:'m2', sem:'9', n:'Isla chatarra', t:'Ciclo de vida, obsolescencia y basura electrónica', teo:'m2-4',
  idea:'Todo dispositivo pasa por extracción, fabricación, uso y descarte. Los residuos electrónicos (RAEE) tienen metales valiosos y también sustancias tóxicas.',
  retos:[
   { t:'clasif', q:'¿Obsolescencia programada o percibida?', b:['Programada','Percibida'], i:[['La batería viene pegada y no se puede cambiar',0],['Funciona bien, pero salió uno más lindo',1],['Dejaron de darle actualizaciones',0],['Todos en la clase ya tienen el nuevo',1],['El repuesto no se vende a propósito',0]] },
   { t:'multi', q:'¿Qué decisiones alargan la vida de un equipo o cuidan el ambiente?', o:[['Repararlo',true],['Donarlo si todavía funciona',true],['Tirarlo en la basura común',false,'Puede contaminar con plomo o mercurio.'],['Llevarlo a un punto de recepción de RAEE',true],['Cambiarlo todos los años',false,'Cada equipo nuevo gasta materiales y energía.'],['Usar una funda y cuidar la batería',true]] } ] },

/* ───────────── BARRANCO BINARIO ───────────── */
{ id:'m3a', z:'m3', sem:'10', n:'Cristales 0 y 1', t:'Sistema binario', teo:'m3-0',
  idea:'La computadora trabaja con dos estados: 1 (encendido) y 0 (apagado). En binario cada posición vale el doble que la anterior: 1, 2, 4, 8, 16.',
  mas:[['CS Unplugged','https://www.csunplugged.org/es/']],
  retos:[
   { t:'binario', q:'Encendé los cristales que suman el número pedido', n:[5,13,22], bits:5 },
   { t:'quiz', q:'¿Cuál es el número más grande que podés formar con 5 cristales (16, 8, 4, 2 y 1)?', o:['16','31','32'], r:1, f:'16 + 8 + 4 + 2 + 1 = 31. Con el cero, son 32 números distintos.' } ] },
{ id:'m3b', z:'m3', sem:'11', n:'Mochila sin espacio', t:'Unidades de información', teo:'m3-1',
  idea:'Un bit es un 0 o un 1. Ocho bits forman un byte, que alcanza para una letra. Los múltiplos agrupan de a 1024: KB, MB, GB, TB.',
  retos:[
   { t:'orden', q:'Ordená de menor a mayor', i:['1 bit','1 byte','1 KB','1 MB','1 GB','1 TB'], f:'Un byte son 8 bits. Después, cada unidad es 1024 veces la anterior.' },
   { t:'pares', q:'¿Cuánto ocupa cada archivo, más o menos?', p:[['Una letra','1 byte'],['Un mensaje de texto','Pocos KB'],['Una foto del celular','3 MB'],['Una película','2 GB']] },
   { t:'quiz', q:'¿Cuántas fotos de 4 MB entran en un pendrive de 16 GB?', o:['Unas 40','Unas 400','Unas 4000'], r:2, f:'16 GB son 16 384 MB. Divididos entre 4 dan 4096 fotos.' } ] },
{ id:'m3c', z:'m3', sem:'12', n:'Mural de píxeles', t:'Imágenes pixelares y vectoriales', teo:'m3-2',
  idea:'Una imagen pixelar es una cuadrícula de puntos de color. Una vectorial guarda instrucciones geométricas y se agranda sin perder calidad.',
  mas:[['Taller de formatos','simuladores/formatos.html']],
  retos:[
   { t:'pixel', q:'Pintá el mural: 1 es pintado, 0 es vacío', f:['0110110','1111111','1111111','0111110','0011100','0001000'] },
   { t:'clasif', q:'¿Pixelar o vectorial?', b:['Pixelar','Vectorial'], i:[['Una foto en JPG',0],['Un logo en SVG',1],['Al ampliarla se ven cuadraditos',0],['Se agranda sin perder calidad',1],['Una captura en PNG',0]] },
   { t:'quiz', q:'¿Qué dato extra puede llevar escondido una foto del celular?', o:['Tu contraseña','La fecha y, a veces, la ubicación','La lista de tus contactos'], r:1, f:'Son los metadatos. Pensalo antes de compartir una foto.' } ] },
{ id:'m3d', z:'m3', sem:'13', n:'El archivo de cristal', t:'Bases de datos', teo:'m3-3',
  idea:'Una base de datos organiza información en tablas. Cada fila es un registro, cada columna es un campo y la clave identifica a cada registro.',
  retos:[
   { t:'tabla', q:'Consultá la tabla de jugadores y tocá la respuesta', cab:['id','apodo','nivel','equipo'], fil:[[1,'Tero',12,'Azul'],[2,'Mulita',30,'Rojo'],[3,'Ñandú',21,'Azul'],[4,'Zorro',8,'Rojo']],
     preg:[['Tocá una celda del registro de Ñandú',{f:2}],['Tocá una celda del campo “equipo”',{c:3}],['Tocá el apodo de quien tiene más nivel',{f:1,c:1}],['Tocá una celda del campo que sirve como clave',{c:0}]] },
   { t:'pares', q:'Uní cada operación con un ejemplo', p:[['Consultar','Ver el ranking'],['Agregar','Registrar un jugador nuevo'],['Modificar','Cambiar tu apodo'],['Borrar','Eliminar una cuenta']] } ] },
{ id:'m3e', z:'m3', sem:'13', n:'Permiso denegado', t:'Permisos, Ley 18.331 y URCDP', teo:'m1-1',
  idea:'En Uruguay, la Ley 18.331 protege tus datos personales. Podés pedir acceder a ellos, corregirlos o suprimirlos. La URCDP controla que se cumpla.',
  retos:[
   { t:'clasif', q:'¿Tiene sentido ese permiso para esa app?', b:['Tiene sentido','Sospechoso'], i:[['Mapas pide tu ubicación',0],['Una linterna pide tus contactos',1],['Una app de videollamada pide la cámara',0],['Una calculadora pide el micrófono',1],['Un juego de cartas pide leer tus mensajes',1]] },
   { t:'quiz', q:'Una app tiene tu número de teléfono mal cargado. ¿Qué derecho podés usar?', o:['Pedir la rectificación del dato','Ninguno, los datos son de la app','Pedir que te paguen por él'], r:0, f:'La ley también reconoce el acceso, la actualización, la inclusión y la supresión.' } ] },

/* ───────────── ALTOS ALGORITMO ───────────── */
{ id:'m4a', z:'m4', sem:'14', n:'La cafetería interplanetaria', t:'Descomposición, patrones y abstracción', teo:'m4-0',
  idea:'Pensar como en computación es dividir el problema, ver qué se repite, quedarse con lo importante y diseñar los pasos.',
  retos:[
   { t:'pares', q:'Uní cada práctica con lo que hacés en la cafetería', p:[['Descomposición','Separar un pedido enorme en bebida, plato y postre'],['Patrones','Notar que todos los marcianos piden lo mismo'],['Abstracción','Anotar solo mesa y pedido, sin el color de la nave'],['Algoritmo','Escribir los pasos para servir cada pedido']] },
   { t:'quiz', q:'Los pedidos llegan así: jugo, torta, torta, jugo, torta, torta, jugo… ¿Cuáles son los dos que siguen?', o:['Jugo y torta','Torta y torta','Torta y jugo'], r:1, f:'El patrón que se repite es jugo, torta, torta.' },
   { t:'multi', q:'Vas a dibujar un mapa del ómnibus. ¿Qué dejás? Eso es abstraer.', o:[['Las paradas',true],['El orden de las paradas',true],['El color de cada casa',false,'No ayuda a viajar.'],['El número de línea',true],['La cantidad de árboles',false,'No ayuda a viajar.']] } ] },
{ id:'m4b', z:'m4', sem:'15', n:'El robot literal', t:'Algoritmos: partes y características', teo:'m4-1',
  idea:'Un algoritmo es una serie finita y ordenada de pasos precisos. Tiene entrada, proceso y salida. La máquina no interpreta: hace exactamente lo que dice.',
  retos:[
   { t:'robot', q:'Programá al robot para llegar a la bandera', mapa:['S..','##.','G..'], max:9, sol:'AADAADAA' },
   { t:'clasif', q:'Para una máquina, ¿el paso es preciso o ambiguo?', b:['Preciso','Ambiguo'], i:[['Avanzá 3 pasos',0],['Poné un poco de sal',1],['Girá 90° a la derecha',0],['Esperá un ratito',1],['Repetí 4 veces',0],['Caminá hasta por ahí',1]] },
   { t:'orden', q:'Ordená el algoritmo para preparar un té', i:['Llenar la caldera con agua','Calentar el agua hasta 90 °C','Servir el agua en la taza','Poner el saquito 3 minutos','Sacar el saquito'], f:'Si cambiás el orden, cambia el resultado.' } ] },
{ id:'m4c', z:'m4', sem:'16', n:'Cofre entre 63', t:'Búsqueda lineal y binaria', teo:'m4-2',
  idea:'La búsqueda lineal revisa uno por uno. La binaria necesita datos ordenados: mira el del medio y descarta la mitad en cada paso.',
  retos:[
   { t:'busca', q:'Hay 63 cofres en orden y uno tiene el tesoro. Encontralo en 6 intentos o menos.', max:63, int:6 },
   { t:'quiz', q:'¿Cuándo podés usar búsqueda binaria?', o:['Siempre','Solo si los datos están ordenados','Solo si hay menos de 10 datos'], r:1, f:'Si no hay orden, no sabés qué mitad descartar.' } ] },
{ id:'m4d', z:'m4', sem:'16', n:'Columnas en burbuja', t:'Ordenamiento', teo:'m4-2',
  idea:'El método burbuja compara pares vecinos y los intercambia si están al revés. Repite hasta que no haya cambios.',
  retos:[
   { t:'burbuja', q:'Ordená las columnas de menor a mayor con el método burbuja', v:[4,2,5,1,3] },
   { t:'quiz', q:'¿Cómo ordena el método de selección?', o:['Busca el menor, lo pone primero y repite con el resto','Mezcla todo hasta que quede ordenado','Compara solo el primero con el último'], r:0, f:'Selección y burbuja llegan al mismo resultado por caminos distintos.' } ] },
{ id:'m4e', z:'m4', sem:'16', n:'La tormenta te conoce', t:'Algoritmos de recomendación', teo:'m4-3',
  idea:'Las redes registran qué mirás y cuánto tiempo. Con eso predicen qué te va a retener y te muestran más de lo mismo.',
  retos:[
   { t:'feed', q:'Elegí 6 publicaciones y mirá qué hace el algoritmo con tu pantalla de inicio' },
   { t:'quiz', q:'¿Qué es una burbuja de filtro?', o:['Un filtro de fotos con burbujas','Recibir solo contenidos parecidos a los que ya consumís','Un bloqueo de páginas peligrosas'], r:1, f:'Buscar temas nuevos y seguir cuentas distintas ayuda a salir de la burbuja.' } ] },

/* ───────────── BARRIO BLOQUE ───────────── */
{ id:'m5a', z:'m5', sem:'17', n:'Primeros bloques', t:'Programa, lenguaje y secuencias', teo:'m5-0',
  idea:'Un programa es un algoritmo escrito en un lenguaje que la computadora ejecuta. En Scratch empieza con un evento, como la bandera verde, y sigue bloque por bloque.',
  mas:[['Scratch','https://scratch.mit.edu/']],
  retos:[
   { t:'pares', q:'Uní cada parte de Scratch con su función', p:[['Escenario','Donde pasa todo'],['Objeto','El personaje que programás'],['Paleta de bloques','Las instrucciones por categoría'],['Área de programas','Donde armás el código']] },
   { t:'orden', q:'Armá el programa: el gato saluda, camina y se despide', i:['al presionar 🏳️','decir ¡Hola! por 2 segundos','mover 100 pasos','decir ¡Chau! por 2 segundos'], f:'Las instrucciones se ejecutan de arriba hacia abajo.', bloques:true } ] },
{ id:'m5b', z:'m5', sem:'18', n:'Contador de puntos', t:'Variables y tipos de datos', teo:'m5-1',
  idea:'Una variable es un espacio con nombre que guarda un valor que puede cambiar. Primero se fija un valor inicial y después se modifica.',
  retos:[
   { t:'traza', q:'Seguí el programa. ¿Cuánto vale cada variable al final?', c:['al presionar 🏳️','fijar puntos a 0','fijar vidas a 3','sumar a puntos 10','sumar a puntos 5','sumar a vidas -1'], r:[['puntos',15],['vidas',2]] },
   { t:'clasif', q:'¿Qué tipo de dato es?', b:['Número','Texto','Lógico'], i:[['12',0],['"Ana"',1],['verdadero',2],['3,5',0],['"Hola, equipo"',1],['falso',2]] },
   { t:'quiz', q:'Empezás una partida nueva y ya tenés 40 puntos. ¿Qué faltó?', o:['Sumar 1 a puntos','Fijar puntos a 0 al empezar','Crear otra variable'], r:1, f:'Es un error muy común: no inicializar la variable.' } ] },
{ id:'m5c', z:'m5', sem:'19', n:'Cruce de decisiones', t:'Estructuras selectivas', teo:'m5-3',
  idea:'Con “si… entonces… si no…” el programa decide según una condición, que siempre vale verdadero o falso.',
  retos:[
   { t:'puerta', q:'La puerta es para nivel 10 o más. Completá la condición.', a:['nivel'], gente:[['Tero',{nivel:4},0],['Mulita',{nivel:12},1],['Ñandú',{nivel:9},0],['Zorro',{nivel:10},1],['Carpincho',{nivel:25},1]], val:[[4,9,10,12]] },
   { t:'traza', q:'¿Qué valor queda en “premio”?', c:['fijar nota a 7','si  nota > 8  entonces','    fijar premio a 100','si no','    fijar premio a 30'], r:[['premio',30]] },
   { t:'quiz', q:'¿Cuándo se ejecuta lo que está en “si no”?', o:['Siempre','Cuando la condición es falsa','Cuando la condición es verdadera'], r:1, f:'De los dos caminos, el programa toma uno solo.' } ] },
{ id:'m5d', z:'m5', sem:'20', n:'Portero lógico', t:'Expresiones lógicas y operadores', teo:'m5-3',
  idea:'Con “y” se tienen que cumplir las dos condiciones. Con “o” alcanza con una. “no” invierte el valor.',
  retos:[
   { t:'puerta', q:'Entran quienes tienen más de 11 y menos de 15 años. Completá la condición.', a:['edad','edad'], gente:[['Ana',{edad:12},1],['Bruno',{edad:10},0],['Cata',{edad:14},1],['Dante',{edad:15},0],['Eva',{edad:11},0],['Fede',{edad:40},0]], val:[[10,11,12],[14,15,16]] },
   { t:'clasif', q:'¿Verdadero o falso?', b:['Verdadero','Falso'], i:[['5 > 3 y 2 > 1',0],['5 > 3 y 2 > 8',1],['5 > 9 o 2 > 1',0],['no (5 > 3)',1],['no (4 = 9)',0],['1 > 2 o 3 > 7',1]] } ] },
{ id:'m5e', z:'m5', sem:'21', n:'Bucle infinito', t:'Estructuras iterativas', teo:'m5-4',
  idea:'Un ciclo repite bloques: “repetir n veces”, “repetir hasta que…” o “por siempre”. Con menos bloques hacés mucho más.',
  retos:[
   { t:'robot', q:'Llegá a la bandera con 5 bloques o menos. Vas a necesitar “repetir”.', mapa:['S....#','####.#','####.#','####.#','####G#'], max:5, rep:true, sol:'R4[A]DR4[A]' },
   { t:'pares', q:'¿Qué ciclo usarías?', p:[['Dibujar un hexágono','repetir 6 veces'],['Caminar hasta tocar el borde','repetir hasta que'],['Música de fondo sin parar','por siempre']] },
   { t:'traza', q:'¿Cuánto vale “puntos” al final?', c:['fijar puntos a 2','repetir 4 veces','    sumar a puntos 3'], r:[['puntos',14]] } ] },
{ id:'m5f', z:'m5', sem:'22', n:'Caza de bugs', t:'Integración y depuración', teo:'m5-2',
  idea:'Depurar es encontrar y corregir errores. Probá de a poco, compará lo que esperabas con lo que pasó y pedile a alguien que lo revise.',
  mas:[['Pseudo: pseudocódigo en línea','https://enzou.github.io/pseudocodigo/']],
  retos:[
   { t:'robot', q:'Este programa tiene un bug. Probalo, encontralo y arreglalo.', mapa:['S..#','##.#','##.G'], max:8, prog:'AAIAAIA', sol:'AADAAIA' },
   { t:'correo', q:'La calculadora con menú falla. Tocá las 2 líneas con error.', codigo:true, l:[['leer opción',false],['leer a, b',false],['si opción = "suma" entonces mostrar a + b',false],['si opción = "resta" entonces mostrar a + b',true,'Dice que resta, pero suma. Tiene que ser a - b.'],['si opción = "producto" entonces mostrar a * b',false],['si opción = "división" y b = 0 entonces mostrar a / b',true,'La condición está al revés: hay que dividir solo si b no es 0.']] },
   { t:'orden', q:'Ordená los pasos para depurar', i:['Ejecutar y ver qué pasa','Comparar con lo que esperabas','Ubicar la línea que falla','Corregirla','Volver a probar'], f:'Siempre se vuelve a probar después de corregir.' } ] },
{ id:'m5g', z:'m5', sem:'12 y 23', n:'Torneo Bebras', t:'Desafíos al estilo Bebras', teo:'m4-0',
  idea:'En los desafíos Bebras no se programa: se piensa. Leé dos veces, hacé un dibujo y descartá las opciones imposibles.',
  mas:[['Materiales Bebras','recursos.html#bebras']],
  retos:[
   { t:'quiz', q:'Una pulsera repite estrella, luna, luna. ¿Qué figura está en la posición 10?', o:['Estrella','Luna','No se puede saber'], r:0, f:'El patrón mide 3. Las posiciones 1, 4, 7 y 10 son estrellas.' },
   { t:'quiz', q:'Tero llegó antes que Zorro. Mulita llegó después que Zorro. Ñandú llegó primero. ¿Quién llegó último?', o:['Tero','Zorro','Mulita'], r:2, f:'El orden es Ñandú, Tero, Zorro y Mulita.' },
   { t:'quiz', q:'En un código, cada letra se cambia por la siguiente del abecedario: A se escribe B. ¿Qué dice “NBQB”?', o:['MAPA','NAPA','MASA'], r:0, f:'Para leerlo volvés una letra atrás: N→M, B→A, Q→P, B→A.' } ] },
{ id:'m5h', z:'m5', sem:'24 a 26', n:'Taller de creadores', t:'Proyecto, autoría, licencias e IA', teo:'m5-5',
  idea:'Usar algo de otra persona pide dar créditos y respetar su licencia. La IA puede explicar código, pero el equipo verifica y tiene que poder explicarlo.',
  retos:[
   { t:'pares', q:'¿Qué quiere decir cada parte de una licencia Creative Commons?', p:[['BY','Hay que nombrar a quien lo hizo'],['NC','Sin usos comerciales'],['SA','Compartir con la misma licencia'],['ND','No se puede modificar']] },
   { t:'multi', q:'La IA les sugiere un arreglo para el código. ¿Qué hace un buen equipo?', o:[['Probarlo antes de aceptarlo',true],['Copiarlo sin leer',false,'La IA se equivoca. Hay que verificar.'],['Pedirle que lo explique y entenderlo',true],['Anotar que usaron IA y para qué',true],['Pegar datos personales para que ayude mejor',false,'Nunca subas datos personales.']] },
   { t:'quiz', q:'Reinventaste un proyecto de Scratch. ¿Qué corresponde?', o:['Decir que es todo tuyo','Dar créditos al proyecto original','No publicarlo nunca'], r:1, f:'Usar, modificar y crear es válido si reconocés a quien lo hizo.' } ] },
{ id:'m5i', z:'m5', sem:'27', n:'Tres caminos', t:'Programar con reglas, con datos y con IA', teo:'m5-5',
  idea:'Con reglas, una persona escribe cada condición. Con datos, el programa responde según los datos que recibe. Con IA, el modelo aprende el criterio de ejemplos.',
  retos:[
   { t:'clasif', q:'¿De dónde sale la decisión?', b:['Reglas','Datos','IA'], i:[['Si la nota es 6 o más, muestra “aprobado”',0],['Muestra el más votado de una tabla',1],['Reconoce tu cara después de ver muchas fotos',2],['Alarma que suena a las 7:00',0],['Ranking según los puntajes cargados',1],['Filtro de spam que aprendió de miles de correos',2]] },
   { t:'quiz', q:'¿Cuál puede equivocarse aunque nadie haya escrito mal el código?', o:['El programa con reglas','El modelo de IA','Ninguno'], r:1, f:'El modelo depende de los ejemplos con los que se entrenó.' } ] },

/* ───────────── NEVADO NEURONAL ───────────── */
{ id:'m6a', z:'m6', sem:'28', n:'¿Piensa la máquina?', t:'Qué es la IA. Aprendizaje automático y Big Data', teo:'m6-0',
  idea:'La IA no piensa ni entiende como una persona: encuentra patrones en datos. En el aprendizaje automático, el modelo aprende de muchos ejemplos.',
  retos:[
   { t:'clasif', q:'¿Usa aprendizaje automático?', b:['Sí, aprende de ejemplos','No, sigue reglas fijas'], i:[['Reconocimiento facial',0],['Calculadora',1],['Traductor automático',0],['Alarma con horario',1],['Recomendaciones de videos',0],['Semáforo con tiempos fijos',1]] },
   { t:'quiz', q:'¿Cuál es la forma más correcta de decirlo?', o:['La IA sabe que es un gato','La IA quiere que sea un gato','La IA calcula que lo más probable es un gato'], r:2, f:'Calcula o predice según los datos con que se entrenó.' },
   { t:'quiz', q:'¿Qué es el Big Data?', o:['Una computadora gigante','Enormes volúmenes de datos que se generan todo el tiempo','Un archivo muy pesado'], r:1, f:'Búsquedas, compras, sensores y redes generan datos sin parar.' } ] },
{ id:'m6b', z:'m6', sem:'29', n:'Entrená a tu bot', t:'Datos, patrones y modelos', teo:'m6-1',
  idea:'Entrenar es dar ejemplos con etiqueta, probar con otros nuevos y mejorar. Importan la cantidad y también la variedad.',
  mas:[['Teachable Machine','https://teachablemachine.withgoogle.com/']],
  retos:[
   { t:'entrena', modo:'basico', q:'Elegí 6 ejemplos para que el bot distinga manzanas de bananas. Meta: 90 % de aciertos.' },
   { t:'quiz', q:'Tu modelo conoce solo manzanas y bananas. Le mostrás una pelota. ¿Qué responde?', o:['“No sé qué es”','Manzana o banana, igual elige una','Se apaga'], r:1, f:'Un modelo solo puede responder entre las clases que conoce.' } ] },
{ id:'m6c', z:'m6', sem:'30', n:'Datos torcidos', t:'Sesgos: ver dónde falla', teo:'m6-2',
  idea:'Hay sesgo cuando los datos de entrenamiento no representan bien la realidad. El modelo acierta con lo que vio mucho y falla con lo que vio poco.',
  retos:[
   { t:'entrena', modo:'sesgo', q:'Este bot se entrenó solo con manzanas rojas y bananas amarillas. Probalo y decí con qué grupo falla.' },
   { t:'quiz', q:'Un sistema de voz entiende peor algunos acentos. ¿Cuál es la causa más probable?', o:['Esas personas hablan mal','Había pocos ejemplos de esos acentos','El micrófono está roto'], r:1, f:'Preguntate siempre quién eligió los datos y a quién perjudica el error.' } ] },
{ id:'m6d', z:'m6', sem:'31', n:'Bot justo', t:'Corregir un modelo sesgado', teo:'m6-2',
  idea:'Para corregir un sesgo se suman datos de lo que faltaba, se vuelve a entrenar y se compara el antes con el después.',
  retos:[
   { t:'entrena', modo:'corregir', q:'Sumá 4 ejemplos para que el bot acierte con todos los grupos.' },
   { t:'orden', q:'Ordená el ciclo para corregir un sesgo', i:['Probar con grupos distintos','Detectar con cuál falla','Sumar ejemplos de ese grupo','Volver a entrenar','Comparar antes y después'], f:'Y se repite las veces que haga falta.' } ] },
{ id:'m6e', z:'m6', sem:'32', n:'¿Real o generado?', t:'IA generativa, uso responsable y deepfakes', teo:'m6-3',
  idea:'La IA generativa predice, paso a paso, lo más probable. Por eso escribe con fluidez y también puede inventar datos falsos: son las alucinaciones.',
  retos:[
   { t:'multi', q:'Usaste IA para una tarea. ¿Qué es un uso responsable?', o:[['Declarar para qué la usaste',true],['Verificar los datos en otra fuente',true],['Subir la foto y la cédula de un compañero',false,'Son datos personales de otra persona.'],['Poder explicarlo con tus palabras',true],['Entregarlo sin leer',false,'Puede tener errores y no aprendés.']] },
   { t:'pares', q:'Uní cada término con su significado', p:[['Alucinación','Dato inventado que la IA presenta como cierto'],['Deepfake','Imagen, voz o video falso muy realista'],['Modelo de lenguaje','Predice la próxima palabra más probable'],['Sesgo','Error por datos que no representan la realidad']] },
   { t:'quiz', q:'Ves un video de una figura pública diciendo algo increíble. ¿Qué hacés primero?', o:['Lo comparto','Busco la fuente original y otras noticias serias','Le creo, porque se ve la cara'], r:1, f:'Podés mirar también detalles raros en labios, manos y sombras.' } ] },

/* ───────────── VOLCÁN VICTORIA ───────────── */
{ id:'m7a', z:'m7', sem:'33', n:'Plan de vuelo', t:'Elección del problema, equipo y plan', teo:'m7-0',
  idea:'Un proyecto recorre análisis, diseño, desarrollo, pruebas, documentación y presentación. Empieza por una pregunta: ¿qué problema resolvemos y para quién?',
  retos:[
   { t:'orden', q:'Ordená las etapas del proyecto', i:['Análisis del problema','Diseño: boceto y algoritmo','Desarrollo de la primera versión','Pruebas y mejoras','Presentación'], f:'La documentación acompaña todas las etapas.' },
   { t:'ficha', q:'Escribí el punto de partida de tu proyecto', campos:[['El problema','Ej.: en el recreo no se sabe qué cancha está libre'],['¿Para quién es?','Ej.: estudiantes de 7.º'],['Qué va a hacer el programa','Ej.: mostrar turnos y avisar cuando toca']] } ] },
{ id:'m7b', z:'m7', sem:'34', n:'Motor versión 1', t:'Algoritmo y primera versión', teo:'m7-0',
  idea:'Conviene una versión simple que funcione y después mejorarla. El mínimo técnico es una variable, una estructura selectiva y una iterativa.',
  retos:[
   { t:'clasif', q:'¿Qué parte del mínimo técnico es?', b:['Variable','Selectiva','Iterativa'], i:[['fijar turno a 1',0],['si turno = 5 entonces…',1],['repetir hasta que turno > 20',2],['sumar a puntos 1',0],['repetir 10 veces',2],['si… si no…',1]] },
   { t:'ficha', q:'Diseñá tu versión 1', campos:[['Una variable que voy a usar','Ej.: turno'],['Una decisión (si… entonces…)','Ej.: si turno = mi turno, avisar'],['Algo que se repite','Ej.: repetir hasta que no queden turnos']] } ] },
{ id:'m7c', z:'m7', sem:'35', n:'Banco de pruebas', t:'Pruebas, mejoras y documentación', teo:'m7-0',
  idea:'Probar es buscar errores a propósito. Se registra qué probaste, qué esperabas, qué pasó y qué cambiaste.',
  retos:[
   { t:'multi', q:'Un programa pide una edad. ¿Qué valores conviene probar?', o:[['12',true],['-5',true],['"hola"',true],['0',true],['Solo los que sé que funcionan',false,'Así no aparecen los errores.']] },
   { t:'clasif', q:'¿Va en la bitácora del equipo o no?', b:['Sí, se registra','No hace falta'], i:[['Qué error apareció y cómo se arregló',0],['La merienda de cada uno',1],['Qué cambió entre la versión 1 y la 2',0],['Quién hizo cada parte',0],['La contraseña del equipo',1],['De dónde salieron las imágenes',0]] } ] },
{ id:'m7d', z:'m7', sem:'36', n:'¡Despegue!', t:'Defensa, muestra y cierre', teo:'m7-1',
  idea:'En la defensa, cada integrante explica el código y las decisiones. Se cierra con autoevaluación y coevaluación.',
  retos:[
   { t:'orden', q:'Armá una defensa clara', i:['Presentar el problema y para quién es','Mostrar el programa funcionando','Explicar una parte del código','Contar un error y cómo lo resolvieron','Decir qué mejorarían'], f:'Practicarla en voz alta también es parte del trabajo.' },
   { t:'ficha', q:'Tu cierre de temporada', campos:[['Lo que más aprendí este año','Ej.: a dividir un problema en partes'],['Un error que me enseñó','Ej.: olvidarme de fijar la variable en 0'],['Un aporte de alguien de mi equipo','Ej.: encontró el bug del menú']] } ] },

/* ───────────── CAMPAMENTO MOCHILA (en la Plaza, todo el año) ───────────── */
{ id:'k1', z:'intro', mochila:true, sem:'todo el año', n:'Foto de la isla', t:'Capturas de pantalla', pag:'mochila/capturas.html',
  idea:'Una captura guarda lo que ves en la pantalla. Sirve para documentar tu trabajo.',
  retos:[ { t:'sim', url:'simuladores/capturas.html', q:'Practicá en el simulador de capturas y volvé.' },
   { t:'quiz', q:'Vas a compartir una captura de un chat. ¿Qué revisás antes?', o:['Que tenga muchos colores','Que no muestre datos ni nombres de otras personas','Que sea de toda la pantalla'], r:1, f:'Recortar también sirve para cuidar datos.' } ] },
{ id:'k2', z:'intro', mochila:true, sem:'todo el año', n:'Cada cosa en su formato', t:'Formatos de archivo', pag:'mochila/formatos.html',
  idea:'La extensión dice qué tipo de archivo es. Elegir bien el formato hace que otros puedan abrirlo.',
  retos:[ { t:'sim', url:'simuladores/formatos.html', q:'Practicá en el taller de formatos y volvé.' },
   { t:'pares', q:'Uní cada formato con su tipo', p:[['.jpg','Imagen'],['.mp3','Audio'],['.mp4','Video'],['.docx','Texto']] } ] },
{ id:'k3', z:'intro', mochila:true, sem:'todo el año', n:'Correo aéreo', t:'Correo electrónico', pag:'mochila/correo.html',
  idea:'Un buen correo tiene destinatario correcto, asunto claro, saludo, mensaje breve y firma.',
  retos:[ { t:'sim', url:'simuladores/correo.html', q:'Practicá en el simulador de correo y volvé.' },
   { t:'orden', q:'Ordená las partes de un buen mensaje', i:['Asunto claro','Saludo','Quién sos','Qué necesitás','Despedida y firma'], f:'Antes de enviar, revisá si adjuntaste el archivo.' } ] },
{ id:'k4', z:'intro', mochila:true, sem:'todo el año', n:'Inventario ordenado', t:'Carpetas y archivos', pag:'mochila/carpetas.html',
  idea:'Un nombre claro y una carpeta por tema te ahorran buscar después.',
  retos:[ { t:'sim', url:'simuladores/carpetas.html', q:'Practicá en el simulador de carpetas y volvé.' },
   { t:'quiz', q:'¿Cuál es el mejor nombre de archivo?', o:['asdf.docx','Afiche-ciudadania-7B.docx','Documento sin título (4).docx'], r:1, f:'Dice qué es, de qué tema y de qué grupo.' } ] },
{ id:'k5', z:'intro', mochila:true, sem:'todo el año', n:'Base en la nube', t:'Google Drive', pag:'mochila/drive.html',
  idea:'En la nube tu archivo se abre desde cualquier equipo y varias personas pueden trabajar a la vez.',
  retos:[ { t:'sim', url:'simuladores/drive.html', q:'Practicá en el simulador de Drive y volvé.' },
   { t:'clasif', q:'¿Qué permiso conviene dar?', b:['Lector','Comentador','Editor'], i:[['Mi equipo tiene que escribir conmigo',2],['El liceo solo tiene que verlo',0],['Un compañero me va a dejar sugerencias',1]] } ] }
];

/* Cofres del glosario: 4 por zona. [zona, término, definición] */
window.COFRES = [
 ['intro','Informática','Ciencia que estudia el tratamiento automático de la información.'],['intro','Depurar','Encontrar y corregir errores en un programa o procedimiento.'],['intro','FODA','Fortalezas, Oportunidades, Debilidades y Amenazas.'],['intro','PRIMM','Predecir, Ejecutar, Investigar, Modificar y Crear: así leemos código.'],
 ['m1','Huella digital','Rastro de datos que deja la actividad en línea.'],['m1','Dato sensible','Dato personal que puede dar lugar a discriminación.'],['m1','URCDP','Unidad Reguladora y de Control de Datos Personales.'],['m1','Ingeniería social','Manipular a las personas para que revelen información.'],
 ['m2','CPU','Unidad central de procesamiento: ejecuta las instrucciones.'],['m2','RAM','Memoria de trabajo, rápida y temporal.'],['m2','DNS','Sistema que traduce nombres de dominio a direcciones IP.'],['m2','RAEE','Residuos de aparatos eléctricos y electrónicos.'],
 ['m3','Bit','Unidad mínima de información: 0 o 1.'],['m3','Píxel','Cada punto de color de una imagen pixelar.'],['m3','Metadatos','Datos sobre los datos: fecha, autor, ubicación de una foto.'],['m3','Registro','Fila de una tabla: todos los datos de un elemento.'],
 ['m4','Algoritmo','Pasos finitos, ordenados y precisos que resuelven un problema.'],['m4','Abstracción','Quedarse con lo esencial de un problema.'],['m4','Búsqueda binaria','Buscar en datos ordenados descartando la mitad en cada paso.'],['m4','Burbuja de filtro','Aislamiento por recibir solo contenidos parecidos a los que ya consumimos.'],
 ['m5','Variable','Espacio con nombre que guarda un valor que puede cambiar.'],['m5','Condición','Expresión que vale verdadero o falso.'],['m5','Iteración','Repetición de un bloque de instrucciones.'],['m5','Creative Commons','Licencias para compartir obras con ciertas condiciones.'],
 ['m6','Modelo','Resultado del entrenamiento: lo que clasifica o predice.'],['m6','Sesgo','Error sistemático por datos que no representan bien la realidad.'],['m6','Alucinación','Respuesta inventada que una IA presenta como cierta.'],['m6','Deepfake','Contenido falso muy realista generado con IA.'],
 ['m7','Versión','Estado del programa en un momento; se numera para seguir los cambios.'],['m7','Bitácora','Registro de decisiones y avances del equipo.'],['m7','Rúbrica','Tabla de criterios y niveles para evaluar.'],['m7','Coevaluación','Evaluación entre pares.'],
 /* Segunda tanda: siempre se agrega al final, porque el código de progreso depende del orden */
 ['intro','Programa','Conjunto de instrucciones que una computadora puede ejecutar.'],['intro','Pensamiento computacional','Forma de resolver problemas descomponiendo, buscando patrones y armando pasos.'],['intro','Bebras','Desafío internacional de pensamiento computacional. No hace falta saber programar.'],['intro','Ciudadanía digital','Participar en internet con derechos, responsabilidad y respeto.'],
 ['m1','Phishing','Mensaje falso que imita a alguien confiable para robar datos.'],['m1','Contraseña segura','Larga, única y difícil de adivinar. No se comparte.'],['m1','Doble factor','Segunda prueba de identidad, además de la contraseña.'],['m1','Consentimiento','Permiso libre e informado para que usen tus datos.'],
 ['m2','Hardware','Las partes físicas de un sistema informático.'],['m2','Sistema operativo','Software que administra el equipo y permite usar los programas.'],['m2','Dirección IP','Número que identifica a un dispositivo dentro de una red.'],['m2','Servidor','Equipo o programa que responde pedidos de otros dispositivos.'],
 ['m3','Byte','Grupo de 8 bits. Permite 256 valores distintos.'],['m3','RGB','Color formado con cantidades de rojo, verde y azul.'],['m3','ASCII','Tabla que asigna un número a cada letra y símbolo.'],['m3','Base de datos','Datos organizados para guardarlos, buscarlos y actualizarlos.'],
 ['m4','Descomposición','Dividir un problema grande en partes más fáciles.'],['m4','Patrón','Algo que se repite y ayuda a encontrar una solución.'],['m4','Diagrama de flujo','Dibujo que muestra los pasos y decisiones de un algoritmo.'],['m4','Sistema de recomendación','Algoritmo que elige qué mostrarte según tu actividad.'],
 ['m5','Evento','Algo que pasa y pone en marcha un programa, como un clic.'],['m5','Función','Bloque de instrucciones con nombre que se puede reutilizar.'],['m5','Entrada y salida','Lo que el programa recibe y lo que devuelve.'],['m5','Pseudocódigo','Algoritmo escrito en palabras, antes de pasarlo a un lenguaje.'],
 ['m6','Aprendizaje automático','Técnica en la que un programa aprende patrones a partir de datos.'],['m6','Datos de entrenamiento','Ejemplos con los que aprende un modelo.'],['m6','Prompt','Pedido que se le escribe a una IA generativa.'],['m6','IA generativa','IA que produce textos, imágenes o sonidos nuevos.'],
 ['m7','Prototipo','Primera versión simple, hecha para probar una idea.'],['m7','Usuario','Persona que va a usar el programa.'],['m7','Prueba','Revisar si el programa hace lo que se espera.'],['m7','Retroalimentación','Comentarios que ayudan a mejorar un trabajo.']
];

/* Trajes: se desbloquean al subir de nivel */
window.TRAJES = [
 { n:'Pixel', niv:1, r:'comun', c:['#2f7bff','#22304f','#ffd23f'], piel:'#c98a5e', pelo:'#3a2418', acc:'gorro' },
 { n:'Coral', niv:1, r:'comun', c:['#ff5470','#3b2a5c','#4de8e0'], piel:'#f0c09a', pelo:'#7a2f16', acc:'coleta' },
 { n:'Router', niv:3, r:'raro', c:['#22c07a','#143d3a','#b7ff3c'], piel:'#7a4a30', pelo:'#111418', acc:'antenas' },
 { n:'Carpincho', niv:1, r:'raro', c:['#d8530a','#4a5a3a','#ffd23f'], piel:'#9a6a40', pelo:'#6a4628', acc:'carpincho', cuerpo:'carpincho' },
 { n:'Robot literal', niv:8, r:'epico', c:['#9fb4c8','#4a5b70','#38b6ff'], piel:'#c7d5e2', pelo:'#9fb4c8', acc:'robot' },
 { n:'Astronauta', niv:12, r:'epico', c:['#f4f7ff','#c3cce0','#ff6b1a'], piel:'#a86f48', pelo:'#2a1a12', acc:'casco' },
 { n:'Neurona', niv:16, r:'legendario', c:['#7a2bff','#1b1140','#4de8e0'], piel:'#8ff5ee', pelo:'#ff4dd2', acc:'cresta' },
 { n:'Leyenda dorada', niv:20, r:'legendario', c:['#ffc81f','#a86a00','#ffffff'], piel:'#ffdf7a', pelo:'#fff3c0', acc:'corona' },
 /* Se agregan siempre al final (hasta 16): el código de progreso guarda el número de traje */
 { n:'Cachito', niv:1, r:'epico', c:['#22b8c8','#2f5fb8','#e8483a'], piel:'#f0c22e', pelo:'#7a5a22', acc:'banana', cuerpo:'banana' },
 { n:'Maite', niv:1, r:'comun', c:['#ffb52e','#2f6fd0','#ff4f6a'], piel:'#7b4a2c', pelo:'#1c120d', acc:'afro', fem:true, ropa:'peto', corto:true },
 { n:'Vera', niv:1, r:'comun', c:['#4a78b0','#2a2f3d','#f4efe4'], piel:'#e8b48c', pelo:'#6b3a1e', acc:'largo', fem:true, ropa:'abierta', falda:'#b8324a', aro:'#dfe5ea' },
 { n:'Ada', niv:3, r:'raro', c:['#8a3f5a','#4a3a2e','#d8a13c'], piel:'#f2c8a4', pelo:'#3a2016', acc:'rodete', fem:true, ropa:'abierta', panuelo:'#e8d9b8', botas:true },
 { n:'Luna', niv:7, r:'epico', c:['#3a3f8f','#20233f','#5fe0d8'], piel:'#c08a5e', pelo:'#15131c', acc:'trenza', fem:true, botas:true },
 { n:'Grace', niv:10, r:'legendario', c:['#1f8a6a','#e9e4d6','#ffb52e'], piel:'#d9a078', pelo:'#d8452e', acc:'corto', fem:true, ropa:'peto', panuelo:'#ffb52e' }
];

/* Vecinos de la isla: z = zona, t = número de traje, dice = pista al acercarse */
window.VECINOS = [
 { z:'intro', t:8, baila:true, dice:'¡Hola! Buscá los rombos amarillos: cada uno es una misión.' },
 { z:'m1', t:10, dice:'Antes de compartir una foto, pensá quién la va a poder ver.' },
 { z:'m2', t:9, dice:'Los mensajes viajan partidos en paquetes y se arman al llegar.' },
 { z:'m3', t:12, dice:'Con solo ceros y unos se guardan textos, fotos y canciones.' },
 { z:'m4', t:11, dice:'Si un problema es muy grande, partilo en partes más chicas.' },
 { z:'m5', t:1, dice:'¿No funciona? Leé el programa paso a paso hasta encontrar el error.' },
 { z:'m6', t:3, dice:'Una IA aprende de ejemplos. Si faltan ejemplos, se equivoca.' },
 { z:'m7', t:13, dice:'La primera versión no tiene que ser perfecta. Probala y mejorala.' }
];
