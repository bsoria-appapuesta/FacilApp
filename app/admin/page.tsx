'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import { 
  Calendar, 
  Clock, 
  Plus, 
  Image as ImageIcon, 
  Trash2, 
  Pencil, 
  X, 
  ExternalLink, 
  Globe, 
  UserPlus, 
  Briefcase, 
  User, 
  BarChart3, 
  CalendarCheck2, 
  TrendingUp, 
  DollarSign, 
  Eye, 
  Camera,
  LogOut,
  Link as LinkIcon,
  AlertTriangle,
  Lock,
  CreditCard,
  ShieldCheck,
  Sparkles,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Copy,
  HelpCircle,
  Bell,
  FileText,
  Printer,
  CheckCircle2
} from 'lucide-react'

import { 
  FaWhatsapp, 
  FaInstagram, 
  FaTiktok, 
  FaFacebook, 
  FaLinkedin, 
  FaYoutube 
} from 'react-icons/fa'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
const supabase = createClient(supabaseUrl, supabaseAnonKey)

// CONFIGURACIÓN DE COBRO
const PRECIO_SUSCRIPCION = 16400

// CONFIGURACIÓN POR DÍA DE LA SEMANA (SOPORTA HORARIO CORRIDO Y CORTADO)
interface HorarioDiaConfig {
  abierto: boolean
  desde: string
  hasta: string
  cortado?: boolean
  desde2?: string
  hasta2?: string
}

type HorariosDiasMap = Record<string, HorarioDiaConfig>

const DIAS_SEMANA_CONFIG = [
  { key: '1', nombre: 'Lunes' },
  { key: '2', nombre: 'Martes' },
  { key: '3', nombre: 'Miércoles' },
  { key: '4', nombre: 'Jueves' },
  { key: '5', nombre: 'Viernes' },
  { key: '6', nombre: 'Sábado' },
  { key: '0', nombre: 'Domingo' },
]

type TabModulo = 'turnos' | 'servicios' | 'horarios' | 'catalogo' | 'marca' | 'historial' | 'suscripcion'

const GUIAS_POR_MODULO: Partial<Record<TabModulo, {
  titulo: string
  subtitulo: string
  vinetas: { titulo: string; detalle: string; destacado?: boolean }[]
}>> = {
  turnos: {
    titulo: '📅 Gestión de Turnos',
    subtitulo: 'Acá administrás toda tu agenda diaria y las reservas de tus clientes.',
    vinetas: [
      {
        titulo: 'Solicitudes pendientes',
        detalle: 'Cuando un cliente reserva desde tu link, aparece acá. Al tocar "Confirmar & Abrir WA" se abre su WhatsApp con el mensaje listo.'
      },
      {
        titulo: 'Vista semanal y cronograma',
        detalle: 'Tocá cualquier día de la semana para ver en qué horario viene cada cliente y qué servicio eligió.'
      },
      {
        titulo: 'Turnos manuales y reprogramación',
        detalle: 'Si te piden turno por teléfono o en persona, cargalo con "+ Nuevo Turno Manual" para que ese horario quede bloqueado.'
      },
      {
        titulo: 'Finalizar turnos',
        detalle: 'Cuando terminás de atender a un cliente, tocá "Finalizar" para que el monto sume en tus Balances.',
        destacado: true
      }
    ]
  },
  servicios: {
    titulo: '💼 Tus Servicios',
    subtitulo: 'Es el menú de opciones que tus clientes ven al pedir un turno.',
    vinetas: [
      {
        titulo: 'Nombre, precio y duración',
        detalle: 'Cargá cada servicio con su valor y cuánto tiempo te lleva realizarlo en minutos.'
      },
      {
        titulo: 'Control de superposición',
        detalle: 'Si un servicio dura más que el intervalo de turnos que configuraste en Horarios, el sistema te avisa para evitar choques.',
        destacado: true
      },
      {
        titulo: 'Edición rápida',
        detalle: 'Podés actualizar precios o desactivar servicios cuando quieras sin perder el historial de turnos anteriores.'
      }
    ]
  },
  horarios: {
    titulo: '🕒 Días y Horarios de Atención',
    subtitulo: 'Define exactamente qué días y horas aparecen libres en tu página.',
    vinetas: [
      {
        titulo: 'Intervalo entre turnos',
        detalle: 'Elegí cada cuántos minutos se ofrecen turnos (ej. cada 30 o 60 min).'
      },
      {
        titulo: 'Horario corrido o cortado',
        detalle: 'Activá cada día laboral. Si cerrás al mediodía, tocá "+ Turno tarde" para dividir mañana y tarde.',
        destacado: true
      },
      {
        titulo: 'Aplicar a todos',
        detalle: 'Configurá el lunes y tocá "Aplicar a todos" para copiar ese mismo horario al resto de los días abiertos en un clic.'
      }
    ]
  },
  catalogo: {
    titulo: '🖼️ Catálogo Visual',
    subtitulo: 'Una vidriera de fotos para mostrar tus trabajos o productos.',
    vinetas: [
      {
        titulo: 'Fotos con o sin precio',
        detalle: 'Subí imágenes de tus trabajos, productos o combos. Podés ocultar precios de forma individual o todos juntos.'
      },
      {
        titulo: 'Orden personalizado',
        detalle: 'Usá las flechas arriba/abajo en cada foto para elegir cuáles se muestran primero en tu página.'
      },
      {
        titulo: 'Guardar cambios',
        detalle: 'Recordá tocar "Guardar Catálogo" abajo de todo después de agregar, mover o borrar fotos.',
        destacado: true
      }
    ]
  },
  marca: {
    titulo: '👤 Perfil, WhatsApp y Diseño',
    subtitulo: 'Acá configurás la identidad de tu negocio y tu enlace público.',
    vinetas: [
      {
        titulo: '¡Muy importante! Cargá tu WhatsApp de Notificaciones',
        detalle: 'Es el número donde vas a recibir los avisos cada vez que un cliente te pida un turno desde tu página (ej. 5491122334455).',
        destacado: true
      },
      {
        titulo: 'Tu enlace público (Slug)',
        detalle: 'Elegí el link corto (facilapp.com/tu-negocio) que vas a compartir en tu perfil de Instagram o estados.'
      },
      {
        titulo: 'Diseño en vivo',
        detalle: 'Subí tu logo, cambiá colores, tipografía y agregá tus redes sociales mirando cómo queda en el teléfono de vista previa.'
      }
    ]
  },
  historial: {
    titulo: '📊 Estadísticas y Balances',
    subtitulo: 'El resumen automático de tus ingresos y rendimiento.',
    vinetas: [
      {
        titulo: 'Filtros por fecha',
        detalle: 'Consultá lo recaudado en todo el historial, en un día puntual o entre dos fechas.'
      },
      {
        titulo: '¿De dónde salen los números?',
        detalle: 'Solo se suman los turnos que marcaste como "Finalizado" en la pestaña Turnos.',
        destacado: true
      },
      {
        titulo: 'Comprobantes de atención',
        detalle: 'Podés emitir y compartir por WhatsApp un comprobante sencillo por cada turno finalizado.'
      }
    ]
  }
}

function crearHorariosDiasPorDefecto(desde = '09:00', hasta = '18:00'): HorariosDiasMap {
  return {
    '0': { abierto: false, desde, hasta, cortado: false, desde2: '16:00', hasta2: '20:00' },
    '1': { abierto: true, desde, hasta, cortado: false, desde2: '16:00', hasta2: '20:00' },
    '2': { abierto: true, desde, hasta, cortado: false, desde2: '16:00', hasta2: '20:00' },
    '3': { abierto: true, desde, hasta, cortado: false, desde2: '16:00', hasta2: '20:00' },
    '4': { abierto: true, desde, hasta, cortado: false, desde2: '16:00', hasta2: '20:00' },
    '5': { abierto: true, desde, hasta, cortado: false, desde2: '16:00', hasta2: '20:00' },
    '6': { abierto: true, desde, hasta, cortado: false, desde2: '16:00', hasta2: '20:00' },
  }
}

function horaAMinutos(horaStr: string): number {
  if (!horaStr || !horaStr.includes(':')) return 0
  const [h, m] = horaStr.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

function sugerirHoraPM(desdeStr: string, hastaStr: string): string {
  if (!hastaStr || !hastaStr.includes(':')) return ''
  const minDesde = horaAMinutos(desdeStr)
  const [hHasta, mHasta] = hastaStr.split(':').map(Number)
  if (hHasta >= 1 && hHasta <= 11 && (hHasta + 12) * 60 + mHasta > minDesde) {
    return `${String(hHasta + 12).padStart(2, '0')}:${String(mHasta).padStart(2, '0')}`
  }
  return ''
}

function formatearNumeroWhatsApp(telefono: string): string {
  let limpio = (telefono || '').replace(/\D/g, '')
  if (!limpio) return ''

  if (limpio.startsWith('0')) {
    limpio = limpio.substring(1)
  }

  if (limpio.length === 10) {
    return `549${limpio}`
  }

  if (limpio.length === 12 && limpio.startsWith('54') && !limpio.startsWith('549')) {
    return `549${limpio.substring(2)}`
  }

  return limpio
}

interface RedItem {
  id: string
  plataforma: 'whatsapp' | 'instagram' | 'facebook' | 'tiktok' | 'linkedin' | 'youtube' | 'web'
  nombreRed: string
  usuarioODetalle: string
  url: string
}

export default function AdminPage() {
  const router = useRouter()
  const [verificandoSesion, setVerificandoSesion] = useState(true)
  const [tab, setTab] = useState<'turnos' | 'servicios' | 'horarios' | 'catalogo' | 'marca' | 'historial' | 'suscripcion'>('turnos')
  const [negocio, setNegocio] = useState<any>(null)
  const [turnos, setTurnos] = useState<any[]>([])
  const [servicios, setServicios] = useState<any[]>([])
  const [cargando, setCargando] = useState(false)
  const [bloqueadoPorVencimiento, setBloqueadoPorVencimiento] = useState(false)
  const [diasRestantes, setDiasRestantes] = useState<number | null>(null)
  const [pagandoMP, setPagandoMP] = useState(false)
  const [modalGuiaModulo, setModalGuiaModulo] = useState<TabModulo | null>(null)

  // NUEVO: Notificaciones (Campanita) & Comprobante
  const [mostrarNotificaciones, setMostrarNotificaciones] = useState(false)
  const [comprobanteTurno, setComprobanteTurno] = useState<any | null>(null)
  const notificacionesRef = useRef<HTMLDivElement>(null)

  // Configuración de Horarios
  const [horaApertura, setHoraApertura] = useState('09:00')
  const [horaCierre, setHoraCierre] = useState('18:00')
  const [intervaloMinutos, setIntervaloMinutos] = useState(30)
  const [horariosDias, setHorariosDias] = useState<HorariosDiasMap>(() => crearHorariosDiasPorDefecto('09:00', '18:00'))
  const [horariosCopiados, setHorariosCopiados] = useState(false)

  const obtenerFechaLocal = () => {
    const d = new Date()
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }
  const fechaHoy = obtenerFechaLocal()

  const extraerFechaLocalDeISO = (isoStr: string) => {
    if (!isoStr) return ''
    const d = new Date(isoStr)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }

  const extraerHoraLocalDeISO = (isoStr: string) => {
    if (!isoStr) return ''
    const d = new Date(isoStr)
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  }

  // Calendario Semanal / Diario de Turnos
  const [fechaTurnosFiltro, setFechaTurnosFiltro] = useState(fechaHoy)
  const [offsetDiasSemana, setOffsetDiasSemana] = useState(0)

  const seleccionarFechaEspecifica = (fechaStr: string) => {
    if (!fechaStr) return
    setFechaTurnosFiltro(fechaStr)
    const [y, m, d] = fechaStr.split('-').map(Number)
    const fechaElegida = new Date(y, m - 1, d)
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)
    fechaElegida.setHours(0, 0, 0, 0)

    const diffTiempo = fechaElegida.getTime() - hoy.getTime()
    const diffDias = Math.round(diffTiempo / (1000 * 60 * 60 * 24))
    setOffsetDiasSemana(diffDias)
  }

  // Modales
  const [mostrarModalManual, setMostrarModalManual] = useState(false)
  const [manualNombre, setManualNombre] = useState('')
  const [manualWhatsapp, setManualWhatsapp] = useState('')
  const [manualServicioId, setManualServicioId] = useState('')
  const [manualFecha, setManualFecha] = useState(fechaHoy)
  const [manualHora, setManualHora] = useState('')

  const [turnoAEditar, setTurnoAEditar] = useState<any | null>(null)
  const [editFecha, setEditFecha] = useState(fechaHoy)
  const [editHora, setEditHora] = useState('')
  const [editServicioId, setEditServicioId] = useState('')

  // Formulario Servicio
  const [servicioEditandoId, setServicioEditandoId] = useState<string | null>(null)
  const [nomServicio, setNomServicio] = useState('')
  const [precioServicio, setPrecioServicio] = useState('')
  const [duracionServicio, setDuracionServicio] = useState('30')

  // Datos, Slug y Redes
  const [nombreNegocio, setNombreNegocio] = useState('')
  const [slug, setSlug] = useState('')
  const [ubicacion, setUbicacion] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [logoUrl, setLogoUrl] = useState('')

  const [tipoFuente, setTipoFuente] = useState('Plus Jakarta Sans')
  const [tamanoFuente, setTamanoFuente] = useState('mediano')

  const [redes, setRedes] = useState<RedItem[]>([])
  const [redPlataforma, setRedPlataforma] = useState<RedItem['plataforma']>('instagram')
  const [redNombre, setRedNombre] = useState('Instagram')
  const [redUsuario, setRedUsuario] = useState('')
  const [redUrl, setRedUrl] = useState('')

  // AJUSTES PARA REDES
  const [estiloRedes, setEstiloRedes] = useState<'tarjetas' | 'solo_iconos'>('tarjetas')
  const [textoIconosRedes, setTextoIconosRedes] = useState<'ninguno' | 'nombre' | 'usuario'>('ninguno')
  const [colorRedes, setColorRedes] = useState('#ffffff')

  const [colorPrincipal, setColorPrincipal] = useState('#6366f1')
  const [colorFondo, setColorFondo] = useState('#0f172a')
  const [colorCarta, setColorCarta] = useState('#ffffff')
  const [colorTexto, setColorTexto] = useState('#0f172a')
  const [tipoFondo, setTipoFondo] = useState('color')
  const [fondoImagenUrl, setFondoImagenUrl] = useState('')
  const [fondoCartaUrl, setFondoCartaUrl] = useState('')

  // Catálogo Visual
  const [galeria, setGaleria] = useState<any[]>([])
  const [itemTitulo, setItemTitulo] = useState('')
  const [itemPrecio, setItemPrecio] = useState('')
  const [itemImagenUrl, setItemImagenUrl] = useState('')
  const [itemMostrarPrecio, setItemMostrarPrecio] = useState(true)
  const [mostrarPreciosCatalogo, setMostrarPreciosCatalogo] = useState(true)

  // Balances
  const [filtroHistorial, setFiltroHistorial] = useState<'todo' | 'dia' | 'rango'>('todo')
  const [fechaFiltroHistorial, setFechaFiltroHistorial] = useState(fechaHoy)
  const [fechaDesdeHistorial, setFechaDesdeHistorial] = useState(fechaHoy)
  const [fechaHastaHistorial, setFechaHastaHistorial] = useState(fechaHoy)

  useEffect(() => {
    cargarDatos()
  }, [])

  // Cerrar el menú desplegable de la campanita si se hace clic afuera
  useEffect(() => {
    function handleClickFuera(e: MouseEvent) {
      if (notificacionesRef.current && !notificacionesRef.current.contains(e.target as Node)) {
        setMostrarNotificaciones(false)
      }
    }
    if (mostrarNotificaciones) {
      document.addEventListener('mousedown', handleClickFuera)
    }
    return () => document.removeEventListener('mousedown', handleClickFuera)
  }, [mostrarNotificaciones])

  // Suscripción en tiempo real a nuevos turnos para actualizar la campanita al instante
  useEffect(() => {
    if (!negocio?.id) return

    const canal = supabase
      .channel(`turnos-notificaciones-${negocio.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'turnos',
          filter: `negocio_id=eq.${negocio.id}`,
        },
        () => {
          cargarSoloTurnos(negocio.id)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(canal)
    }
  }, [negocio?.id])

  useEffect(() => {
    if (verificandoSesion || bloqueadoPorVencimiento || !negocio?.id) return
    if (!GUIAS_POR_MODULO[tab]) return

    const keyVista = `facilapp_guia_mod_${negocio.id}_${tab}`
    const yaLaVio = localStorage.getItem(keyVista)

    if (!yaLaVio) {
      setModalGuiaModulo(tab)
    }
  }, [tab, verificandoSesion, bloqueadoPorVencimiento, negocio?.id])

  function cerrarModalGuia() {
    if (modalGuiaModulo && negocio?.id) {
      localStorage.setItem(`facilapp_guia_mod_${negocio.id}_${modalGuiaModulo}`, 'true')
    }
    setModalGuiaModulo(null)
  }

  async function cargarSoloTurnos(negocioId: string) {
    const { data: turnosData } = await supabase
      .from('turnos')
      .select('*, servicios(nombre)')
      .eq('negocio_id', negocioId)
      .order('fecha_hora', { ascending: false })

    if (turnosData) setTurnos(turnosData)
  }

  async function handlePagarConMercadoPago() {
    try {
      setPagandoMP(true)
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        alert('Tu sesión expiró. Volvé a iniciar sesión.')
        return
      }

      const { data, error } = await supabase.functions.invoke('swift-endpoint', {
        headers: { Authorization: `Bearer ${session.access_token}` }
      })

      if (error || !data?.init_point) {
        const detalleError = data?.error || error?.message || 'Intentá nuevamente.'
        alert('No se pudo iniciar el pago con Mercado Pago: ' + detalleError)
        return
      }

      window.location.href = data.init_point
    } catch (err: any) {
      alert('Error al conectar con Mercado Pago: ' + (err?.message || String(err)))
    } finally {
      setPagandoMP(false)
    }
  }

  function generarHorarios(desde: string, hasta: string, paso: number): string[] {
    if (!desde || !hasta || !desde.includes(':') || !hasta.includes(':')) return []
    const lista: string[] = []
    const [hInicio, mInicio] = desde.split(':').map(Number)
    const [hFin, mFin] = hasta.split(':').map(Number)

    let actualMin = hInicio * 60 + mInicio
    const limiteMin = hFin * 60 + mFin

    while (actualMin < limiteMin) {
      const h = Math.floor(actualMin / 60)
      const m = actualMin % 60
      lista.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
      actualMin += paso
    }
    return lista
  }

  function obtenerHorariosParaFecha(fechaStr: string, excluirTurnoId?: string): string[] {
    if (!fechaStr) return []
    const [y, m, d] = fechaStr.split('-').map(Number)
    const diaSemana = String(new Date(y, m - 1, d).getDay())
    const configDia = horariosDias[diaSemana]

    let slots: string[] = []

    if (configDia) {
      if (!configDia.abierto) return []
      const bloque1 = generarHorarios(configDia.desde || '09:00', configDia.hasta || '18:00', intervaloMinutos)
      const bloque2 = configDia.cortado
        ? generarHorarios(configDia.desde2 || '16:00', configDia.hasta2 || '20:00', intervaloMinutos)
        : []
      slots = Array.from(new Set([...bloque1, ...bloque2]))
    } else {
      slots = generarHorarios(horaApertura, horaCierre, intervaloMinutos)
    }

    const horasOcupadas = new Set(
      turnos
        .filter(t => 
          t.id !== excluirTurnoId &&
          t.estado !== 'cancelado' &&
          extraerFechaLocalDeISO(t.fecha_hora) === fechaStr
        )
        .map(t => extraerHoraLocalDeISO(t.fecha_hora))
    )

    return slots.filter(h => !horasOcupadas.has(h))
  }

  function handleActualizarDia(diaKey: string, campo: keyof HorarioDiaConfig, valor: string | boolean) {
    setHorariosDias(prev => ({
      ...prev,
      [diaKey]: {
        ...prev[diaKey],
        [campo]: valor
      }
    }))
  }

  function handleCopiarHorarioALosDemas(diaOrigenKey: string) {
    const origen = horariosDias[diaOrigenKey]
    if (!origen) return

    if (horaAMinutos(origen.hasta) <= horaAMinutos(origen.desde)) {
      alert('Corregí primero el horario de origen: la hora de cierre debe ser posterior a la de apertura.')
      return
    }
    if (origen.cortado) {
      const d2 = origen.desde2 || '16:00'
      const h2 = origen.hasta2 || '20:00'
      if (horaAMinutos(d2) < horaAMinutos(origen.hasta)) {
        alert('El turno tarde no puede empezar antes de que cierre el turno mañana.')
        return
      }
      if (horaAMinutos(h2) <= horaAMinutos(d2)) {
        alert('El cierre del turno tarde debe ser posterior a su apertura.')
        return
      }
    }

    setHorariosDias(prev => {
      const nuevo: HorariosDiasMap = { ...prev }
      Object.keys(nuevo).forEach(k => {
        if (nuevo[k].abierto) {
          nuevo[k] = {
            ...nuevo[k],
            desde: origen.desde,
            hasta: origen.hasta,
            cortado: Boolean(origen.cortado),
            desde2: origen.desde2 || '16:00',
            hasta2: origen.hasta2 || '20:00',
          }
        }
      })
      return nuevo
    })
    setHorariosCopiados(true)
    setTimeout(() => setHorariosCopiados(false), 2000)
  }

  const obtenerDiasSemanaAdmin = () => {
    const base = new Date()
    base.setDate(base.getDate() + offsetDiasSemana)
    const diaSem = base.getDay()
    const diffALunes = diaSem === 0 ? -6 : 1 - diaSem
    const lunes = new Date(base)
    lunes.setDate(base.getDate() + diffALunes)

    const dias = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(lunes)
      d.setDate(lunes.getDate() + i)
      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      const iso = `${year}-${month}-${day}`
      dias.push({
        iso,
        numero: d.getDate(),
        nombreDia: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][d.getDay()],
        mesCorto: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'][d.getMonth()]
      })
    }
    return dias
  }

  const diasSemanaVisible = obtenerDiasSemanaAdmin()

  const turnosDelDia = turnos
    .filter(t => extraerFechaLocalDeISO(t.fecha_hora) === fechaTurnosFiltro && t.estado !== 'finalizado')
    .sort((a, b) => new Date(a.fecha_hora).getTime() - new Date(b.fecha_hora).getTime())

  async function cargarDatos() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    let { data: negData } = await supabase
      .from('negocios')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    if (!negData) {
      const slugSugerido = `local-${user.id.slice(0, 6)}`
      const fechaExpiracion = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString()
      const horariosDefault = crearHorariosDiasPorDefecto('09:00', '18:00')

      const { data: nuevoNegocio, error: errCrear } = await supabase
        .from('negocios')
        .insert([
          {
            user_id: user.id,
            nombre: 'Mi Negocio',
            slug: slugSugerido,
            ubicacion: 'Buenos Aires, Argentina',
            descripcion: '¡Bienvenidos a nuestra página de reservas!',
            whatsapp: '',
            hora_apertura: '09:00',
            hora_cierre: '18:00',
            intervalo_minutos: 30,
            horarios_dias: horariosDefault,
            tipo_fuente: 'Plus Jakarta Sans',
            tamano_fuente: 'mediano',
            redes_sociales: [],
            estilo_redes: 'tarjetas',
            texto_iconos_redes: 'ninguno',
            color_redes: '#ffffff',
            color_principal: '#6366f1',
            color_fondo: '#0f172a',
            color_carta: '#ffffff',
            color_texto: '#0f172a',
            tipo_fondo: 'color',
            fondo_carta_url: '',
            galeria_detallada: [],
            estado: 'prueba',
            fecha_vencimiento: fechaExpiracion
          }
        ])
        .select()
        .single()

      if (errCrear) {
        alert('Error al inicializar el negocio: ' + errCrear.message)
        setVerificandoSesion(false)
        return
      }
      negData = nuevoNegocio
    }

    const hoy = new Date()
    const fechaVenc = negData.fecha_vencimiento ? new Date(negData.fecha_vencimiento) : null
    const diasDiff = fechaVenc ? Math.ceil((fechaVenc.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24)) : 0
    setDiasRestantes(diasDiff)

    const estadoLimpio = (negData.estado || '').toLowerCase()
    const estaBloqueadoManual = ['vencido', 'bloqueado', 'suspendido', 'inactivo'].includes(estadoLimpio)
    const estaVencidoPorFecha = estadoLimpio !== 'activo' && fechaVenc && hoy > fechaVenc

    if (estaBloqueadoManual || estaVencidoPorFecha) {
      setBloqueadoPorVencimiento(true)
    } else {
      setBloqueadoPorVencimiento(false)
    }

    setNegocio(negData)
    setNombreNegocio(negData.nombre || '')
    setSlug(negData.slug || '')
    setUbicacion(negData.ubicacion || '')
    setDescripcion(negData.descripcion || '')
    setWhatsapp(negData.whatsapp || '')
    setLogoUrl(negData.logo_url || '')

    const ap = negData.hora_apertura || '09:00'
    const ci = negData.hora_cierre || '18:00'
    setHoraApertura(ap)
    setHoraCierre(ci)
    setIntervaloMinutos(negData.intervalo_minutos || 30)

    if (negData.horarios_dias && typeof negData.horarios_dias === 'object') {
      const base = crearHorariosDiasPorDefecto(ap, ci)
      const combinado: HorariosDiasMap = { ...base }
      Object.keys(base).forEach(k => {
        if (negData.horarios_dias[k]) {
          combinado[k] = {
            abierto: Boolean(negData.horarios_dias[k].abierto),
            desde: negData.horarios_dias[k].desde || ap,
            hasta: negData.horarios_dias[k].hasta || ci,
            cortado: Boolean(negData.horarios_dias[k].cortado),
            desde2: negData.horarios_dias[k].desde2 || '16:00',
            hasta2: negData.horarios_dias[k].hasta2 || '20:00',
          }
        }
      })
      setHorariosDias(combinado)
    } else {
      setHorariosDias(crearHorariosDiasPorDefecto(ap, ci))
    }

    setTipoFuente(negData.tipo_fuente || 'Plus Jakarta Sans')
    setTamanoFuente(negData.tamano_fuente || 'mediano')

    if (Array.isArray(negData.redes_sociales)) {
      setRedes(negData.redes_sociales)
    }

    setEstiloRedes(negData.estilo_redes || 'tarjetas')
    setTextoIconosRedes(negData.texto_iconos_redes || 'ninguno')
    setColorRedes(negData.color_redes || '#ffffff')

    setColorPrincipal(negData.color_principal || '#6366f1')
    setColorFondo(negData.color_fondo || '#0f172a')
    setColorCarta(negData.color_carta || '#ffffff')
    setColorTexto(negData.color_texto || '#0f172a')
    setTipoFondo(negData.tipo_fondo || 'color')
    setFondoImagenUrl(negData.fondo_imagen_url || '')
    setFondoCartaUrl(negData.fondo_carta_url || '')
    
    const galeriaCargada = Array.isArray(negData.galeria_detallada) ? negData.galeria_detallada : []
    setGaleria(galeriaCargada)
    if (typeof negData.mostrar_precios_catalogo === 'boolean') {
      setMostrarPreciosCatalogo(negData.mostrar_precios_catalogo)
    }

    const { data: turnosData } = await supabase
      .from('turnos')
      .select('*, servicios(nombre)')
      .eq('negocio_id', negData.id)
      .order('fecha_hora', { ascending: false })

    if (turnosData) setTurnos(turnosData)

    const { data: servData, error: errServ } = await supabase
      .from('servicios')
      .select('*')
      .eq('negocio_id', negData.id)
      .eq('activo', true)

    if (errServ) {
      alert('Error al cargar servicios: ' + errServ.message)
    }

    if (servData) {
      setServicios(servData)
      if (servData.length > 0 && !manualServicioId) setManualServicioId(servData[0].id)
    }

    setVerificandoSesion(false)
  }

  async function handleCerrarSesion() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>, campo: 'logo' | 'fondo' | 'fondo_carta' | 'catalogo') {
    const file = e.target.files?.[0]
    if (!file || !negocio?.id) return

    if (!file.type.startsWith('image/')) {
      alert('Solo se permiten archivos de imagen (JPG, PNG, WEBP).')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('La imagen no puede superar los 5 MB.')
      e.target.value = ''
      return
    }

    setCargando(true)
    const fileExt = file.name.split('.').pop()
    const fileName = `${negocio.id}/${Date.now()}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('facilapp-uploads')
      .upload(fileName, file)

    if (uploadError) {
      alert('Error al subir: ' + uploadError.message)
      setCargando(false)
      return
    }

    const { data: publicUrlData } = supabase.storage
      .from('facilapp-uploads')
      .getPublicUrl(fileName)

    setCargando(false)
    if (campo === 'logo') setLogoUrl(publicUrlData.publicUrl)
    if (campo === 'fondo') setFondoImagenUrl(publicUrlData.publicUrl)
    if (campo === 'fondo_carta') setFondoCartaUrl(publicUrlData.publicUrl)
    if (campo === 'catalogo') setItemImagenUrl(publicUrlData.publicUrl)
    alert('Imagen cargada con éxito')
  }

  async function handleConfirmarTurno(turno: any) {
    setCargando(true)
    const { error } = await supabase
      .from('turnos')
      .update({ estado: 'confirmado' })
      .eq('id', turno.id)

    setCargando(false)
    if (error) {
      alert('Error: ' + error.message)
    } else {
      cargarDatos()
      avisarWhatsApp(turno, 'confirmar')
    }
  }

  async function handleCambiarEstadoTurno(turnoId: string, nuevoEstado: 'confirmado' | 'finalizado') {
    setCargando(true)
    const { error } = await supabase
      .from('turnos')
      .update({ estado: nuevoEstado })
      .eq('id', turnoId)

    setCargando(false)
    if (!error) cargarDatos()
  }

  function avisarWhatsApp(turno: any, accion: 'confirmar' | 'reprogramar' | 'cancelar', nuevaFecha = '', nuevaHora = '') {
    const celular = formatearNumeroWhatsApp(turno.cliente_whatsapp || '')
    if (!celular) {
      alert('El cliente no tiene un teléfono de WhatsApp válido registrado.')
      return
    }

    const fechaTurno = new Date(turno.fecha_hora)
    const fechaTxt = fechaTurno.toLocaleDateString()
    const horaTxt = fechaTurno.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const nombreServicio = turno.servicios?.nombre || 'tu servicio'

    let mensaje = ''
    if (accion === 'confirmar') {
      mensaje = `¡Hola ${turno.cliente_nombre}! Te confirmo tu turno para *${nombreServicio}* el día *${fechaTxt}* a las *${horaTxt} hs* en *${negocio?.nombre || 'nuestro local'}*. ¡Te esperamos!`
    } else if (accion === 'reprogramar') {
      mensaje = `¡Hola ${turno.cliente_nombre}! Tu turno para *${nombreServicio}* ha sido reprogramado para el día *${nuevaFecha}* a las *${nuevaHora} hs*.`
    } else if (accion === 'cancelar') {
      mensaje = `Hola ${turno.cliente_nombre}. Te informamos que tu reserva para *${nombreServicio}* del día *${fechaTxt}* a las *${horaTxt} hs* ha sido cancelada.`
    }

    window.open(`https://wa.me/${celular}?text=${encodeURIComponent(mensaje)}`, '_blank')
  }

  function enviarComprobanteWhatsApp(turno: any) {
    const celular = formatearNumeroWhatsApp(turno.cliente_whatsapp || '')
    if (!celular) {
      alert('Este turno no tiene un teléfono de WhatsApp válido registrado.')
      return
    }

    const f = new Date(turno.fecha_hora)
    const fechaTxt = f.toLocaleDateString('es-AR')
    const horaTxt = f.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const servicioTxt = turno.servicios?.nombre || 'Servicio general'
    const montoTxt = `$${Number(turno.monto_cobrado || 0).toLocaleString('es-AR')}`
    const nroComprobante = String(turno.id || '').slice(0, 8).toUpperCase()

    const mensaje =
      `🧾 *COMPROBANTE DE ATENCIÓN*\n` +
      `*${negocio?.nombre || 'FacilApp'}*\n` +
      `Comprobante N°: #${nroComprobante}\n` +
      `--------------------------\n` +
      `• *Cliente:* ${turno.cliente_nombre}\n` +
      `• *Servicio:* ${servicioTxt}\n` +
      `• *Fecha:* ${fechaTxt}\n` +
      `• *Hora:* ${horaTxt} hs\n` +
      `• *Total abonado:* ${montoTxt}\n` +
      `--------------------------\n` +
      `_Comprobante interno no válido como factura._\n` +
      `¡Gracias por elegirnos!`

    window.open(`https://wa.me/${celular}?text=${encodeURIComponent(mensaje)}`, '_blank')
  }

  async function handleEliminarTurno(turno: any) {
    if (!confirm(`¿Estás seguro de cancelar el turno de ${turno.cliente_nombre}?`)) return

    if (confirm('¿Deseas enviar el aviso de cancelación por WhatsApp al cliente?')) {
      avisarWhatsApp(turno, 'cancelar')
    }

    setCargando(true)
    const { error } = await supabase.from('turnos').delete().eq('id', turno.id)
    setCargando(false)

    if (!error) cargarDatos()
  }

  async function handleGuardarReprogramacion(e: React.FormEvent) {
    e.preventDefault()
    if (!turnoAEditar || !editFecha || !editHora) return

    setCargando(true)
    const nuevaFechaHora = `${editFecha}T${editHora}:00-03:00`
    const servElegido = servicios.find(s => s.id === editServicioId)

    const { error } = await supabase
      .from('turnos')
      .update({
        fecha_hora: nuevaFechaHora,
        servicio_id: editServicioId,
        monto_cobrado: servElegido?.precio || turnoAEditar.monto_cobrado
      })
      .eq('id', turnoAEditar.id)

    setCargando(false)

    if (!error) {
      if (confirm('¿Notificar la nueva fecha y hora por WhatsApp al cliente?')) {
        avisarWhatsApp(turnoAEditar, 'reprogramar', editFecha, editHora)
      }
      setTurnoAEditar(null)
      cargarDatos()
    }
  }

  async function handleGuardarTurnoManual(e: React.FormEvent) {
    e.preventDefault()
    if (!manualNombre || !manualFecha || !manualHora || !manualServicioId) {
      alert('Completá todos los campos')
      return
    }

    setCargando(true)
    const servElegido = servicios.find(s => s.id === manualServicioId)
    const fechaHora = `${manualFecha}T${manualHora}:00-03:00`

    const { error } = await supabase.from('turnos').insert([
      {
        negocio_id: negocio.id,
        servicio_id: manualServicioId,
        cliente_nombre: manualNombre,
        cliente_whatsapp: manualWhatsapp || 'Manual Admin',
        fecha_hora: fechaHora,
        monto_cobrado: servElegido?.precio || 0,
        estado: 'confirmado'
      }
    ])

    setCargando(false)
    if (!error) {
      setManualNombre('')
      setManualWhatsapp('')
      setManualHora('')
      setMostrarModalManual(false)
      cargarDatos()
    }
  }

  async function handleGuardarServicio(e: React.FormEvent) {
    e.preventDefault()
    if (!nomServicio || !precioServicio || !negocio) {
      alert('Falta completar datos o no cargó el negocio')
      return
    }

    const precioNum = parseFloat(precioServicio)
    const duracionNum = parseInt(duracionServicio || '30')

    if (isNaN(precioNum) || precioNum < 0) {
      alert('Ingresá un precio válido.')
      return
    }
    if (isNaN(duracionNum) || duracionNum <= 0) {
      alert('La duración debe ser mayor a 0 minutos.')
      return
    }

    if (duracionNum > intervaloMinutos) {
      const continuar = confirm(
        `⚠️ Atención: Este servicio dura ${duracionNum} min y tus turnos están configurados cada ${intervaloMinutos} min.\n\nEsto puede hacer que se superponga con el turno siguiente.\n\n¿Querés guardarlo de todas formas?`
      )
      if (!continuar) return
    }

    setCargando(true)
    if (servicioEditandoId) {
      const { error } = await supabase.from('servicios')
        .update({
          nombre: nomServicio,
          precio: precioNum,
          duracion_minutos: duracionNum
        })
        .eq('id', servicioEditandoId)

      setCargando(false)
      if (error) {
        alert('Error al actualizar servicio: ' + error.message)
      } else {
        cancelarEdicionServicio()
        cargarDatos()
      }
    } else {
      const { error } = await supabase.from('servicios').insert([
        {
          negocio_id: negocio.id,
          nombre: nomServicio,
          precio: precioNum,
          duracion_minutos: duracionNum,
          activo: true
        }
      ])

      setCargando(false)
      if (error) {
        alert('Error al guardar servicio: ' + error.message)
      } else {
        setNomServicio('')
        setPrecioServicio('')
        setDuracionServicio('30')
        cargarDatos()
      }
    }
  }

  function iniciarEdicionServicio(serv: any) {
    setServicioEditandoId(serv.id)
    setNomServicio(serv.nombre || '')
    setPrecioServicio(serv.precio ? String(serv.precio) : '')
    setDuracionServicio(serv.duracion_minutos ? String(serv.duracion_minutos) : '30')
  }

  function cancelarEdicionServicio() {
    setServicioEditandoId(null)
    setNomServicio('')
    setPrecioServicio('')
    setDuracionServicio('30')
  }

  async function handleEliminarServicio(servicioId: string) {
    if (!confirm('¿Eliminar servicio?')) return
    setCargando(true)
    const { error } = await supabase.from('servicios').update({ activo: false }).eq('id', servicioId)
    setCargando(false)
    if (error) {
      alert('Error al eliminar servicio: ' + error.message)
    } else {
      cargarDatos()
    }
  }

  function cambiarPlataformaRed(plat: RedItem['plataforma']) {
    setRedPlataforma(plat)
    const nombres: Record<RedItem['plataforma'], string> = {
      whatsapp: 'WhatsApp',
      instagram: 'Instagram',
      facebook: 'Facebook',
      tiktok: 'TikTok',
      linkedin: 'LinkedIn',
      youtube: 'YouTube',
      web: 'Sitio Web'
    }
    setRedNombre(nombres[plat])
  }

  function handleAgregarRed() {
    if (!redUsuario.trim() && !redUrl.trim()) {
      alert('Ingresá el usuario o la URL de la red.')
      return
    }

    let urlFinal = redUrl.trim()
    if (!urlFinal) {
      if (redPlataforma === 'whatsapp') {
        const telNorm = formatearNumeroWhatsApp(redUsuario)
        urlFinal = `https://wa.me/${telNorm}`
      }
      else if (redPlataforma === 'instagram') urlFinal = `https://instagram.com/${redUsuario.replace('@', '')}`
      else if (redPlataforma === 'tiktok') urlFinal = `https://tiktok.com/@${redUsuario.replace('@', '')}`
      else if (redPlataforma === 'facebook') urlFinal = `https://facebook.com/${redUsuario}`
      else if (redPlataforma === 'linkedin') urlFinal = `https://linkedin.com/in/${redUsuario}`
      else if (redPlataforma === 'youtube') urlFinal = `https://youtube.com/@${redUsuario.replace('@', '')}`
      else urlFinal = `https://${redUsuario}`
    } else if (!urlFinal.startsWith('http://') && !urlFinal.startsWith('https://')) {
      urlFinal = `https://${urlFinal}`
    }

    const nuevoItem: RedItem = {
      id: `${Date.now()}`,
      plataforma: redPlataforma,
      nombreRed: redNombre.trim() || 'Red Social',
      usuarioODetalle: redUsuario.trim() || urlFinal,
      url: urlFinal
    }

    setRedes([...redes, nuevoItem])
    setRedUsuario('')
    setRedUrl('')
  }

  function handleEliminarRed(id: string) {
    setRedes(redes.filter((r) => r.id !== id))
  }

  function renderIconoRed(plat: RedItem['plataforma']) {
    switch (plat) {
      case 'whatsapp': return <FaWhatsapp className="w-5 h-5 text-emerald-400" />
      case 'instagram': return <FaInstagram className="w-5 h-5 text-pink-400" />
      case 'tiktok': return <FaTiktok className="w-5 h-5 text-slate-100" />
      case 'facebook': return <FaFacebook className="w-5 h-5 text-blue-400" />
      case 'linkedin': return <FaLinkedin className="w-5 h-5 text-sky-400" />
      case 'youtube': return <FaYoutube className="w-5 h-5 text-rose-500" />
      default: return <Globe className="w-5 h-5 text-indigo-400" />
    }
  }

  function handleAgregarItemGaleria() {
    if (!itemTitulo || !itemImagenUrl) return
    const nuevo = {
      titulo: itemTitulo,
      precio: itemPrecio,
      imagen_url: itemImagenUrl,
      mostrar_precio: itemMostrarPrecio
    }
    setGaleria([...galeria, nuevo])
    setItemTitulo('')
    setItemPrecio('')
    setItemImagenUrl('')
    setItemMostrarPrecio(true)
  }

  function handleTogglePrecioItem(index: number) {
    const nuevaGaleria = [...galeria]
    const estadoActual = nuevaGaleria[index].mostrar_precio !== false
    nuevaGaleria[index] = {
      ...nuevaGaleria[index],
      mostrar_precio: !estadoActual
    }
    setGaleria(nuevaGaleria)
  }

  function handleEliminarItemGaleria(index: number) {
    setGaleria(galeria.filter((_, i) => i !== index))
  }

  function handleMoverItemGaleria(index: number, direccion: 'arriba' | 'abajo') {
    const nuevoIndice = direccion === 'arriba' ? index - 1 : index + 1
    if (nuevoIndice < 0 || nuevoIndice >= galeria.length) return
    const nuevaGaleria = [...galeria]
    const temp = nuevaGaleria[index]
    nuevaGaleria[index] = nuevaGaleria[nuevoIndice]
    nuevaGaleria[nuevoIndice] = temp
    setGaleria(nuevaGaleria)
  }

  async function handleGuardarConfiguracion(e: React.FormEvent) {
    e.preventDefault()
    if (!negocio) return

    const diasAbiertos = Object.values(horariosDias).filter(d => d.abierto)
    if (diasAbiertos.length === 0) {
      alert('Debés dejar al menos un día abierto para recibir turnos.')
      return
    }

    for (const dia of DIAS_SEMANA_CONFIG) {
      const cfg = horariosDias[dia.key]
      if (!cfg?.abierto) continue

      if (horaAMinutos(cfg.hasta) <= horaAMinutos(cfg.desde)) {
        alert(
          `⚠️ Error en el horario del ${dia.nombre} (Turno 1): la hora de cierre (${cfg.hasta}) no puede ser anterior o igual a la apertura (${cfg.desde}).\n\nRecordá usar formato de 24 hs (ej. 13:00 o 19:00).`
        )
        return
      }

      if (cfg.cortado) {
        const d2 = cfg.desde2 || '16:00'
        const h2 = cfg.hasta2 || '20:00'

        if (horaAMinutos(d2) < horaAMinutos(cfg.hasta)) {
          alert(
            `⚠️ Error en el horario cortado del ${dia.nombre}: el turno tarde (${d2}) no puede empezar antes de que cierre el turno mañana (${cfg.hasta}).`
          )
          return
        }

        if (horaAMinutos(h2) <= horaAMinutos(d2)) {
          alert(
            `⚠️ Error en el horario del ${dia.nombre} (Turno tarde): la hora de cierre (${h2}) no puede ser anterior o igual a la apertura (${d2}).\n\nRecordá usar formato de 24 hs (ej. 20:00 para las 8 de la noche).`
          )
          return
        }
      }
    }

    const primerDiaActivo = DIAS_SEMANA_CONFIG.find(d => horariosDias[d.key]?.abierto)
    const cfgPrimerDia = primerDiaActivo ? horariosDias[primerDiaActivo.key] : null
    const aperturaRespaldo = cfgPrimerDia ? cfgPrimerDia.desde : horaApertura
    const cierreRespaldo = cfgPrimerDia
      ? (cfgPrimerDia.cortado ? (cfgPrimerDia.hasta2 || cfgPrimerDia.hasta) : cfgPrimerDia.hasta)
      : horaCierre

    const galeriaActualizada = galeria.map(item => ({
      ...item,
      mostrar_precio: mostrarPreciosCatalogo ? (item.mostrar_precio !== false) : false
    }))

    setCargando(true)
    const slugLimpio = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-')

    const { error } = await supabase
      .from('negocios')
      .update({
        nombre: nombreNegocio,
        slug: slugLimpio,
        ubicacion,
        descripcion,
        whatsapp,
        logo_url: logoUrl,
        hora_apertura: aperturaRespaldo,
        hora_cierre: cierreRespaldo,
        intervalo_minutos: parseInt(String(intervaloMinutos)),
        horarios_dias: horariosDias,
        tipo_fuente: tipoFuente,
        tamano_fuente: tamanoFuente,
        redes_sociales: redes,
        estilo_redes: estiloRedes,
        texto_iconos_redes: textoIconosRedes,
        color_redes: colorRedes,
        color_principal: colorPrincipal,
        color_fondo: colorFondo,
        color_carta: colorCarta,
        color_texto: colorTexto,
        tipo_fondo: tipoFondo,
        fondo_imagen_url: fondoImagenUrl,
        fondo_carta_url: fondoCartaUrl,
        galeria_detallada: galeriaActualizada
      })
      .eq('id', negocio.id)

    setCargando(false)
    if (!error) {
      alert('¡Configuración guardada exitosamente!')
      cargarDatos()
    } else {
      if (error.code === '23505') {
        alert('El enlace/slug ya está en uso por otro negocio. Elegí otro por favor.')
      } else {
        alert('Error: ' + error.message)
      }
    }
  }

  if (verificandoSesion) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <p className="text-xs text-slate-500 flex items-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" /> Cargando panel...
        </p>
      </div>
    )
  }

  // PANTALLA DE BLOQUEO POR VENCIMIENTO (SOLO MERCADO PAGO)
  if (bloqueadoPorVencimiento) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-rose-500/30 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
          <div className="w-14 h-14 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>

          <div className="text-center space-y-1.5">
            <h2 className="text-xl font-black text-white">Suscripción vencida</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Tu acceso para <strong className="text-white">{negocio?.nombre}</strong> se encuentra pausado. Aboná la suscripción mensual con Mercado Pago para reactivar tu panel y tu página al instante.
            </p>
          </div>

          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Estado:</span>
              <span className="font-bold text-rose-400 uppercase">Suspendido</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Plan mensual:</span>
              <span className="font-black text-emerald-400">${PRECIO_SUSCRIPCION.toLocaleString()} / mes</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePagarConMercadoPago}
            disabled={pagandoMP}
            className="w-full py-3.5 px-4 bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 rounded-2xl text-xs font-black flex items-center justify-center gap-2 transition shadow-lg shadow-sky-950"
          >
            <CreditCard className="w-4 h-4" />
            {pagandoMP ? 'Redirigiendo a Mercado Pago...' : `Pagar $${PRECIO_SUSCRIPCION.toLocaleString()} con Mercado Pago`}
          </button>

          <p className="text-[11px] text-center text-slate-500">
            Activación automática por 30 días apenas se acredita el pago.
          </p>

          <button
            onClick={handleCerrarSesion}
            className="text-xs text-slate-500 hover:text-slate-300 font-bold transition block mx-auto pt-1"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    )
  }

  const horariosDisponiblesManual = obtenerHorariosParaFecha(manualFecha)
  const horariosDisponiblesEdit = obtenerHorariosParaFecha(editFecha, turnoAEditar?.id)

  const duracionIngresadaNum = parseInt(duracionServicio || '0')
  const haySuperposicionEnFormServicio = duracionIngresadaNum > intervaloMinutos
  const serviciosConSuperposicion = servicios.filter(s => (s.duracion_minutos || 30) > intervaloMinutos)

  const turnosPendientes = turnos.filter(t => t.estado === 'pendiente')
  const turnosConfirmados = turnos.filter(t => t.estado === 'confirmado')
  const turnosHistorial = turnos.filter(t => t.estado === 'finalizado')

  const turnosFiltradosHistorial = turnosHistorial.filter(t => {
    if (filtroHistorial === 'todo') return true
    const fechaTurno = extraerFechaLocalDeISO(t.fecha_hora)
    if (filtroHistorial === 'dia') return fechaTurno === fechaFiltroHistorial
    if (filtroHistorial === 'rango') {
      if (fechaDesdeHistorial && fechaTurno < fechaDesdeHistorial) return false
      if (fechaHastaHistorial && fechaTurno > fechaHastaHistorial) return false
      return true
    }
    return true
  })

  const totalRecaudado = turnosFiltradosHistorial.reduce((acc, t) => acc + (Number(t.monto_cobrado) || 0), 0)
  const promedioPorTurno = turnosFiltradosHistorial.length > 0 
    ? Math.round(totalRecaudado / turnosFiltradosHistorial.length) 
    : 0

  const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
  const facturacionPorDiaSemana = [0, 0, 0, 0, 0, 0, 0]
  const ventasPorServicio: Record<string, { cantidad: number, total: number }> = {}

  turnosFiltradosHistorial.forEach(t => {
    const d = new Date(t.fecha_hora)
    facturacionPorDiaSemana[d.getDay()] += Number(t.monto_cobrado) || 0

    const nom = t.servicios?.nombre || 'General'
    if (!ventasPorServicio[nom]) ventasPorServicio[nom] = { cantidad: 0, total: 0 }
    ventasPorServicio[nom].cantidad += 1
    ventasPorServicio[nom].total += Number(t.monto_cobrado) || 0
  })

  const maxVentaDia = Math.max(...facturacionPorDiaSemana, 1)
  const inicialNegocio = (negocio?.nombre?.trim()?.charAt(0) || 'A').toUpperCase()

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <link 
        href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Cinzel:wght@500;700;800&family=Dancing+Script:wght@600;700&family=Inter:wght@400;500;600;700&family=Lora:ital,wght@0,500;0,600;0,700;1,400&family=Montserrat:wght@400;500;600;700;800&family=Oswald:wght@500;600;700&family=Outfit:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap" 
        rel="stylesheet" 
      />

      {/* ESTILO DE IMPRESIÓN SOLO PARA EL COMPROBANTE */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #area-impresion-comprobante,
          #area-impresion-comprobante * {
            visibility: visible;
          }
          #area-impresion-comprobante {
            position: fixed;
            left: 0;
            top: 0;
            width: 100%;
            background: #ffffff !important;
            color: #0f172a !important;
            box-shadow: none !important;
            border: none !important;
          }
        }
      `}</style>
      
      {/* ENCABEZADO SUPERIOR */}
      <header className="w-full bg-slate-900 border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-white text-base shadow-lg shrink-0 select-none">
                <span>{inicialNegocio}</span>
              </div>
              <div className="min-w-0">
                <h1 className="font-extrabold text-sm text-white leading-tight truncate max-w-[160px] sm:max-w-[260px]">
                  {negocio?.nombre || 'Administración'}
                </h1>
                <p className="text-[11px] text-slate-400">Panel de Control</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {negocio?.estado === 'prueba' && diasRestantes !== null && (
                <button
                  type="button"
                  onClick={() => setTab('suscripcion')}
                  className="bg-amber-500/10 border border-amber-500/30 px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 text-[11px] text-amber-300 font-bold hover:bg-amber-500/20 transition"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="hidden sm:inline">Prueba:</span>
                  <span>{diasRestantes > 0 ? `${diasRestantes}d` : '0d'}</span>
                </button>
              )}

              {/* CAMPANITA DE NOTIFICACIONES DE TURNOS */}
              <div className="relative" ref={notificacionesRef}>
                <button
                  type="button"
                  onClick={() => setMostrarNotificaciones((prev) => !prev)}
                  title="Notificaciones de turnos"
                  aria-label="Notificaciones de turnos"
                  className="relative py-2 px-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1 border border-slate-700 transition"
                >
                  <Bell className={`w-3.5 h-3.5 shrink-0 ${turnosPendientes.length > 0 ? 'text-amber-400' : 'text-slate-300'}`} />
                  {turnosPendientes.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[9px] min-w-[17px] h-[17px] px-1 flex items-center justify-center rounded-full font-black ring-2 ring-slate-900">
                      {turnosPendientes.length}
                    </span>
                  )}
                </button>

                {mostrarNotificaciones && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden">
                    <div className="p-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-amber-400" />
                        <span className="text-xs font-black text-white">
                          Notificaciones de Turnos
                        </span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        {turnosPendientes.length} pendiente{turnosPendientes.length === 1 ? '' : 's'}
                      </span>
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/70">
                      {turnosPendientes.length === 0 ? (
                        <div className="p-6 text-center space-y-1">
                          <p className="text-xs font-bold text-slate-400">Sin notificaciones nuevas</p>
                          <p className="text-[11px] text-slate-500">
                            Cuando un cliente reserve un turno aparecerá acá.
                          </p>
                        </div>
                      ) : (
                        turnosPendientes.map((t) => {
                          const f = new Date(t.fecha_hora)
                          return (
                            <div key={t.id} className="p-3.5 hover:bg-slate-950/60 transition space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-extrabold text-white truncate">
                                    {t.cliente_nombre}
                                  </p>
                                  <p className="text-[11px] text-slate-400 truncate">
                                    {t.servicios?.nombre || 'Servicio'} • ${t.monto_cobrado}
                                  </p>
                                  <p className="text-[10px] font-bold text-amber-400 mt-0.5">
                                    📅 {f.toLocaleDateString()} • {f.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} hs
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMostrarNotificaciones(false)
                                    handleConfirmarTurno(t)
                                  }}
                                  className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] py-1.5 px-2.5 rounded-xl flex items-center justify-center gap-1 transition"
                                >
                                  <FaWhatsapp className="w-3.5 h-3.5" /> Confirmar & WA
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setTab('turnos')
                                    seleccionarFechaEspecifica(extraerFechaLocalDeISO(t.fecha_hora))
                                    setMostrarNotificaciones(false)
                                  }}
                                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] py-1.5 px-2.5 rounded-xl transition"
                                >
                                  Ver
                                </button>
                              </div>
                            </div>
                          )
                        })
                      )}
                    </div>

                    <div className="p-2.5 bg-slate-950 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setTab('turnos')
                          setMostrarNotificaciones(false)
                        }}
                        className="w-full text-center text-[11px] font-bold text-indigo-400 hover:text-indigo-300 py-1 transition"
                      >
                        Ir a Gestión de Turnos →
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {GUIAS_POR_MODULO[tab] && (
                <button
                  type="button"
                  onClick={() => setModalGuiaModulo(tab)}
                  title="¿Cómo funciona esta sección?"
                  className="py-2 px-2.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 rounded-xl text-xs font-bold flex items-center gap-1 border border-indigo-500/30 transition"
                >
                  <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Ayuda</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (!slug) {
                    alert('Aún no se ha cargado o configurado el enlace/slug de tu negocio. Completa y guarda tus datos en la pestaña "Perfil".')
                    return
                  }
                  window.open(`/${slug}`, '_blank')
                }}
                className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Ver Mi Página</span>
                <span className="sm:hidden">Página</span>
              </button>

              <button
                type="button"
                onClick={handleCerrarSesion}
                title="Cerrar Sesión"
                className="py-2 px-3 bg-slate-950 hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-800 transition"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden md:inline">Salir</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* CONTENIDO CENTRAL */}
      <main className="flex-1 w-full mx-auto p-4 sm:p-8 max-w-6xl" style={{ paddingBottom: '140px' }}>
          
        {/* PESTAÑA 1: TURNOS */}
        {tab === 'turnos' && (
          <div className="space-y-6">

            {diasRestantes !== null && diasRestantes <= 5 && (
              <div className="bg-slate-900 border border-amber-500/30 p-4 sm:p-5 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xl">
                <div className="flex items-center gap-2.5 text-amber-300 font-bold text-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    Tu período finaliza pronto ({diasRestantes > 0 ? `${diasRestantes} días restantes` : 'vencido hoy'}).
                  </span>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handlePagarConMercadoPago}
                    disabled={pagandoMP}
                    className="flex-1 sm:flex-initial px-4 py-2 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 transition shadow"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    {pagandoMP ? 'Conectando...' : `Renovar ($${PRECIO_SUSCRIPCION.toLocaleString()})`}
                  </button>

                  <button
                    onClick={() => setTab('suscripcion')}
                    className="px-3 py-2 text-xs text-indigo-400 hover:underline font-bold"
                  >
                    Ver plan
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-between items-center flex-wrap gap-3 bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
              <div>
                <h2 className="text-lg font-black text-white">Turnos Reservados</h2>
                <p className="text-xs text-slate-400">Confirmá y abrí el chat de WhatsApp al instante</p>
              </div>
              <button
                onClick={() => setMostrarModalManual(true)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 transition"
              >
                <UserPlus className="w-4 h-4" /> Nuevo Turno Manual
              </button>
            </div>

            {/* MINI CALENDARIO SEMANAL */}
            <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    Vista Semanal de Turnos
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Seleccioná un día para ver su cronograma detallado
                  </p>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      const nuevoOffset = offsetDiasSemana - 7
                      setOffsetDiasSemana(nuevoOffset)
                      const d = new Date()
                      d.setDate(d.getDate() + nuevoOffset)
                      const y = d.getFullYear()
                      const m = String(d.getMonth() + 1).padStart(2, '0')
                      const dia = String(d.getDate()).padStart(2, '0')
                      setFechaTurnosFiltro(`${y}-${m}-${dia}`)
                    }}
                    className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs text-slate-300 font-bold transition"
                  >
                    ‹ Ant
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOffsetDiasSemana(0)
                      setFechaTurnosFiltro(fechaHoy)
                    }}
                    className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-[11px] text-indigo-300 font-bold transition"
                  >
                    Hoy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nuevoOffset = offsetDiasSemana + 7
                      setOffsetDiasSemana(nuevoOffset)
                      const d = new Date()
                      d.setDate(d.getDate() + nuevoOffset)
                      const y = d.getFullYear()
                      const m = String(d.getMonth() + 1).padStart(2, '0')
                      const dia = String(d.getDate()).padStart(2, '0')
                      setFechaTurnosFiltro(`${y}-${m}-${dia}`)
                    }}
                    className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs text-slate-300 font-bold transition"
                  >
                    Sig ›
                  </button>
                  <input
                    type="date"
                    value={fechaTurnosFiltro}
                    onChange={(e) => seleccionarFechaEspecifica(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-1 text-xs text-white"
                    title="Ir a una fecha específica"
                  />
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {diasSemanaVisible.map(d => {
                  const esSeleccionado = fechaTurnosFiltro === d.iso
                  const esHoy = d.iso === fechaHoy
                  const cantTurnos = turnos.filter(t => extraerFechaLocalDeISO(t.fecha_hora) === d.iso && t.estado !== 'finalizado').length

                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setFechaTurnosFiltro(d.iso)}
                      className={`p-2 rounded-2xl flex flex-col items-center justify-center transition border ${
                        esSeleccionado
                          ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg'
                          : esHoy
                          ? 'bg-slate-950 border-indigo-500/50 text-indigo-300'
                          : 'bg-slate-950/70 hover:bg-slate-800 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span className="text-[10px] font-medium opacity-80">{d.nombreDia}</span>
                      <span className="text-sm font-black leading-tight my-0.5">{d.numero}</span>
                      <span className="text-[9px] opacity-70">{d.mesCorto}</span>

                      {cantTurnos > 0 && (
                        <span className={`mt-1 text-[9px] px-1.5 rounded-full font-black ${
                          esSeleccionado ? 'bg-white text-indigo-700' : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        }`}>
                          {cantTurnos}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
                  <span className="text-xs font-bold text-slate-300">
                    Cronograma del {fechaTurnosFiltro.split('-').reverse().join('/')}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {turnosDelDia.length} turno{turnosDelDia.length === 1 ? '' : 's'}
                  </span>
                </div>

                {turnosDelDia.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-3">
                    No hay turnos registrados para este día.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-800/50">
                    {turnosDelDia.map(t => {
                      const d = new Date(t.fecha_hora)
                      const horaMin = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      const esPendiente = t.estado === 'pendiente'

                      return (
                        <div key={t.id} className="py-2.5 flex items-center justify-between gap-2 first:pt-1 last:pb-1">
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <span className="px-2 py-1 rounded-xl bg-slate-900 border border-slate-800 text-indigo-300 font-black text-xs shrink-0 whitespace-nowrap">
                              {horaMin} hs
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-xs text-white leading-tight truncate">
                                {t.cliente_nombre}
                              </p>
                              <p className="text-[10px] text-slate-400 truncate">
                                {t.servicios?.nombre || 'General'} • WA: {t.cliente_whatsapp}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                              esPendiente 
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            }`}>
                              {t.estado}
                            </span>
                            <span className="font-bold text-xs text-emerald-400 whitespace-nowrap">
                              ${t.monto_cobrado}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Reprogramación */}
            {turnoAEditar && (
              <div className="bg-slate-900 border border-slate-700 p-5 rounded-2xl space-y-4 shadow-2xl">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <h3 className="font-bold text-sm text-white">Reprogramar Turno de {turnoAEditar.cliente_nombre}</h3>
                  <button onClick={() => setTurnoAEditar(null)} className="text-slate-400 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleGuardarReprogramacion} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Servicio</label>
                      <select
                        value={editServicioId}
                        onChange={(e) => setEditServicioId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                        required
                      >
                        {servicios.map((s) => (
                          <option key={s.id} value={s.id}>{s.nombre} (${s.precio})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Nueva Fecha</label>
                      <input
                        type="date"
                        min={fechaHoy}
                        value={editFecha}
                        onChange={(e) => {
                          setEditFecha(e.target.value)
                          setEditHora('')
                        }}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Nuevo Horario</label>
                      <select
                        value={editHora}
                        onChange={(e) => setEditHora(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                        required
                      >
                        <option value="">
                          {horariosDisponiblesEdit.length === 0 ? 'Sin horarios disponibles' : 'Elegir horario'}
                        </option>
                        {horariosDisponiblesEdit.map((h) => (
                          <option key={h} value={h}>{h} hs</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={cargando}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs transition"
                    >
                      Guardar y Notificar
                    </button>
                    <button
                      type="button"
                      onClick={() => setTurnoAEditar(null)}
                      className="px-4 bg-slate-800 text-slate-300 font-bold py-2.5 rounded-xl text-xs"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Modal Turno Manual */}
            {mostrarModalManual && (
              <div className="bg-slate-900 border border-slate-700 p-5 rounded-2xl space-y-4 shadow-2xl">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <h3 className="font-bold text-sm text-white">Agendar Turno Manualmente</h3>
                  <button onClick={() => setMostrarModalManual(false)} className="text-slate-400 hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleGuardarTurnoManual} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Nombre del cliente"
                      value={manualNombre}
                      onChange={(e) => setManualNombre(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                      required
                    />
                    <input
                      type="text"
                      placeholder="WhatsApp (ej. 1122334455)"
                      value={manualWhatsapp}
                      onChange={(e) => setManualWhatsapp(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={manualServicioId}
                      onChange={(e) => setManualServicioId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                      required
                    >
                      {servicios.map((s) => (
                        <option key={s.id} value={s.id}>{s.nombre} (${s.precio})</option>
                      ))}
                    </select>

                    <input
                      type="date"
                      min={fechaHoy}
                      value={manualFecha}
                      onChange={(e) => {
                        setManualFecha(e.target.value)
                        setManualHora('')
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                      required
                    />

                    <select
                      value={manualHora}
                      onChange={(e) => setManualHora(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                      required
                    >
                      <option value="">
                        {horariosDisponiblesManual.length === 0 ? 'Sin horarios disponibles' : 'Seleccionar hora'}
                      </option>
                      {horariosDisponiblesManual.map((h) => (
                        <option key={h} value={h}>{h} hs</option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={cargando}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl text-xs transition"
                  >
                    Confirmar Turno
                  </button>
                </form>
              </div>
            )}

            {/* Solicitudes Pendientes */}
            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-amber-400">⏳ Solicitudes Pendientes ({turnosPendientes.length})</h3>
              <div className="space-y-3">
                {turnosPendientes.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3 text-center">No tenés solicitudes pendientes.</p>
                ) : (
                  turnosPendientes.map((t) => {
                    const f = new Date(t.fecha_hora)
                    return (
                      <div key={t.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-between items-center flex-wrap gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-sm text-white truncate">{t.cliente_nombre}</p>
                          <p className="text-xs text-slate-400 truncate">WA: {t.cliente_whatsapp} • {t.servicios?.nombre || 'General'}</p>
                          <p className="text-xs font-semibold text-amber-400 mt-1">
                            📅 {f.toLocaleDateString()} a las {f.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} hs
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleConfirmarTurno(t)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow"
                          >
                            <FaWhatsapp className="w-4 h-4" /> Confirmar & Abrir WA
                          </button>

                          <button
                            onClick={() => handleEliminarTurno(t)}
                            className="p-2.5 bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 rounded-xl border border-rose-500/30 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            {/* Turnos Confirmados */}
            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-emerald-400">✓ Turnos Confirmados & Próximos ({turnosConfirmados.length})</h3>
              <div className="space-y-3">
                {turnosConfirmados.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3 text-center">No hay turnos confirmados activos.</p>
                ) : (
                  turnosConfirmados.map((t) => {
                    const f = new Date(t.fecha_hora)
                    return (
                      <div key={t.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-between items-center flex-wrap gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-sm text-white truncate">{t.cliente_nombre}</p>
                          <p className="text-xs text-slate-400 truncate">WA: {t.cliente_whatsapp} • {t.servicios?.nombre || 'General'}</p>
                          <p className="text-xs font-semibold text-emerald-400 mt-1">
                            📅 {f.toLocaleDateString()} a las {f.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} hs
                          </p>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap shrink-0">
                          <button
                            onClick={() => avisarWhatsApp(t, 'confirmar')}
                            className="p-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 rounded-xl border border-emerald-500/30 transition text-xs font-bold flex items-center gap-1"
                            title="Abrir chat de WhatsApp"
                          >
                            <FaWhatsapp className="w-3.5 h-3.5" /> Chat
                          </button>

                          <button
                            onClick={() => {
                              setTurnoAEditar(t)
                              setEditFecha(extraerFechaLocalDeISO(t.fecha_hora))
                              setEditHora(extraerHoraLocalDeISO(t.fecha_hora))
                              setEditServicioId(t.servicio_id)
                            }}
                            className="p-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 rounded-xl border border-indigo-500/30 transition text-xs font-bold flex items-center gap-1"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Reprogramar
                          </button>

                          <button
                            onClick={() => handleCambiarEstadoTurno(t.id, 'finalizado')}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-3 py-2 rounded-xl transition flex items-center gap-1"
                          >
                            <CalendarCheck2 className="w-3.5 h-3.5" /> Finalizar
                          </button>

                          <button
                            onClick={() => handleEliminarTurno(t)}
                            className="p-2 bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 rounded-xl border border-rose-500/30 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* PESTAÑA 2: SERVICIOS */}
        {tab === 'servicios' && (
          <div className="space-y-6">
            <form onSubmit={handleGuardarServicio} className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-black text-white">
                  {servicioEditandoId ? '✏️ Editar Servicio' : '➕ Agregar Nuevo Servicio'}
                </h2>
                {servicioEditandoId && (
                  <button
                    type="button"
                    onClick={cancelarEdicionServicio}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800"
                  >
                    <X className="w-3.5 h-3.5" /> Cancelar
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Nombre del servicio"
                  value={nomServicio}
                  onChange={(e) => setNomServicio(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white"
                  required
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Precio ($)"
                  value={precioServicio}
                  onChange={(e) => setPrecioServicio(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white"
                  required
                />
                <input
                  type="number"
                  min="5"
                  placeholder="Duración (minutos)"
                  value={duracionServicio}
                  onChange={(e) => setDuracionServicio(e.target.value)}
                  className={`bg-slate-950 border rounded-xl p-3 text-xs text-white ${
                    haySuperposicionEnFormServicio ? 'border-amber-500/60' : 'border-slate-800'
                  }`}
                  required
                />
              </div>

              {haySuperposicionEnFormServicio && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3 flex items-start gap-2.5 text-amber-300 text-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong>Atención:</strong> Este servicio dura <strong>{duracionIngresadaNum} min</strong> y tus turnos están configurados cada <strong>{intervaloMinutos} min</strong>. Esto se puede superponer con el turno siguiente (podés cambiar el intervalo en la pestaña <strong>Horarios</strong>).
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={cargando}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-2xl text-xs transition shadow-lg"
              >
                {cargando ? 'Guardando...' : servicioEditandoId ? 'Actualizar Servicio' : 'Guardar Servicio'}
              </button>
            </form>

            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-3 shadow-xl">
              <h3 className="text-sm font-bold text-slate-400">Listado de Servicios Activos</h3>
              {servicios.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">No tenés servicios agregados.</p>
              ) : (
                servicios.map((s) => {
                  const dur = s.duracion_minutos || 30
                  const excedeIntervalo = dur > intervaloMinutos
                  return (
                    <div key={s.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-between items-center gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm text-white truncate">{s.nombre}</p>
                        <div className="flex items-center gap-2 flex-wrap mt-0.5">
                          <p className="text-xs text-slate-400">⏱️ {dur} minutos</p>
                          {excedeIntervalo && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 text-amber-400" /> Supera intervalo ({intervaloMinutos} min)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <span className="font-black text-emerald-400 text-sm whitespace-nowrap">${s.precio}</span>
                        <button
                          type="button"
                          onClick={() => iniciarEdicionServicio(s)}
                          className="p-2 bg-indigo-600/20 text-indigo-400 rounded-xl"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEliminarServicio(s.id)}
                          className="p-2 bg-rose-600/20 text-rose-400 rounded-xl"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}

        {/* PESTAÑA 3: HORARIOS */}
        {tab === 'horarios' && (
          <form onSubmit={handleGuardarConfiguracion} className="space-y-6">
            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h2 className="text-lg font-black text-white flex items-center gap-2">
                    <Clock className="w-5 h-5 text-indigo-400" />
                    Días y Horarios de Atención
                  </h2>
                  <p className="text-xs text-slate-400">
                    Activá cada día y elegí horario corrido o cortado (mañana y tarde) en formato 24 hs
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-slate-950 px-3 py-2 rounded-xl border border-slate-800">
                  <label className="text-[11px] font-bold text-slate-400 shrink-0">Turnos cada:</label>
                  <select
                    value={intervaloMinutos}
                    onChange={(e) => setIntervaloMinutos(Number(e.target.value))}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white"
                  >
                    <option value={15}>15 min</option>
                    <option value={20}>20 min</option>
                    <option value={30}>30 min</option>
                    <option value={45}>45 min</option>
                    <option value={60}>60 min</option>
                  </select>
                </div>
              </div>

              {serviciosConSuperposicion.length > 0 && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3 flex items-start gap-2.5 text-amber-300 text-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong>Atención:</strong> Tenés {serviciosConSuperposicion.length === 1 ? 'un servicio' : `${serviciosConSuperposicion.length} servicios`} ({serviciosConSuperposicion.map(s => `${s.nombre} - ${s.duracion_minutos} min`).join(', ')}) que duran más que tus turnos cada <strong>{intervaloMinutos} min</strong> y podrían superponerse.
                  </p>
                </div>
              )}

              <div className="space-y-2.5">
                {DIAS_SEMANA_CONFIG.map((dia, idx) => {
                  const config = horariosDias[dia.key] || {
                    abierto: false,
                    desde: '09:00',
                    hasta: '18:00',
                    cortado: false,
                    desde2: '16:00',
                    hasta2: '20:00'
                  }

                  const minDesde = horaAMinutos(config.desde)
                  const minHasta = horaAMinutos(config.hasta)
                  const turno1Invalido = config.abierto && minHasta <= minDesde
                  const sugerenciaPM1 = turno1Invalido ? sugerirHoraPM(config.desde, config.hasta) : ''

                  const d2 = config.desde2 || '16:00'
                  const h2 = config.hasta2 || '20:00'
                  const minDesde2 = horaAMinutos(d2)
                  const minHasta2 = horaAMinutos(h2)
                  const superposicionCortado = config.abierto && Boolean(config.cortado) && minDesde2 < minHasta
                  const turno2Invalido = config.abierto && Boolean(config.cortado) && minHasta2 <= minDesde2
                  const sugerenciaPM2 = turno2Invalido ? sugerirHoraPM(d2, h2) : ''

                  const hayAlgunErrorDia = turno1Invalido || superposicionCortado || turno2Invalido

                  return (
                    <div
                      key={dia.key}
                      className={`p-3.5 rounded-2xl border transition space-y-2.5 ${
                        hayAlgunErrorDia
                          ? 'bg-rose-950/20 border-rose-500/50'
                          : config.abierto
                          ? 'bg-slate-950 border-slate-800'
                          : 'bg-slate-950/40 border-slate-800/50 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div className="flex items-center gap-3 min-w-[130px]">
                          <button
                            type="button"
                            onClick={() => handleActualizarDia(dia.key, 'abierto', !config.abierto)}
                            className={`w-10 h-6 rounded-full transition relative shrink-0 ${
                              config.abierto ? 'bg-indigo-600' : 'bg-slate-700'
                            }`}
                            aria-label={`Alternar ${dia.nombre}`}
                          >
                            <span
                              className={`block w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                                config.abierto ? 'translate-x-5' : 'translate-x-1'
                              }`}
                            />
                          </button>
                          <span className="text-xs font-extrabold text-white">{dia.nombre}</span>
                        </div>

                        {config.abierto ? (
                          <div className="flex items-center gap-2 flex-wrap flex-1 justify-end">
                            {config.cortado && (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 bg-indigo-500/10 border border-indigo-500/30 px-2 py-0.5 rounded-lg">
                                Turno 1
                              </span>
                            )}

                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] text-slate-400">De</span>
                              <input
                                type="time"
                                value={config.desde}
                                onChange={(e) => handleActualizarDia(dia.key, 'desde', e.target.value)}
                                className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
                                required={config.abierto}
                              />
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] text-slate-400">a</span>
                              <input
                                type="time"
                                value={config.hasta}
                                onChange={(e) => handleActualizarDia(dia.key, 'hasta', e.target.value)}
                                className={`bg-slate-900 border rounded-xl px-2.5 py-1.5 text-xs text-white ${
                                  turno1Invalido ? 'border-rose-500 text-rose-300' : 'border-slate-700'
                                }`}
                                required={config.abierto}
                              />
                            </div>

                            {!config.cortado && (
                              <button
                                type="button"
                                onClick={() => {
                                  const esDefault = config.desde === '09:00' && config.hasta === '18:00'
                                  setHorariosDias(prev => ({
                                    ...prev,
                                    [dia.key]: {
                                      ...prev[dia.key],
                                      cortado: true,
                                      hasta: esDefault ? '13:00' : config.hasta,
                                      desde2: prev[dia.key]?.desde2 || '16:00',
                                      hasta2: prev[dia.key]?.hasta2 || '20:00',
                                    }
                                  }))
                                }}
                                title="Dividir el día en turno mañana y turno tarde"
                                className="px-2.5 py-1.5 bg-slate-900 hover:bg-indigo-600/20 border border-slate-700 hover:border-indigo-500/40 rounded-xl text-[11px] font-bold text-slate-300 hover:text-indigo-300 flex items-center gap-1 transition"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Turno tarde</span>
                              </button>
                            )}

                            {idx === 0 && (
                              <button
                                type="button"
                                onClick={() => handleCopiarHorarioALosDemas(dia.key)}
                                title="Aplicar este mismo horario a todos los días abiertos"
                                className={`px-2.5 py-1.5 border rounded-xl text-[11px] font-bold flex items-center gap-1 transition ${
                                  horariosCopiados
                                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-indigo-300'
                                }`}
                              >
                                <Copy className="w-3 h-3" />
                                <span>{horariosCopiados ? '¡Aplicado!' : 'Aplicar a todos'}</span>
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs font-bold text-slate-500 px-3 py-1.5">Cerrado</span>
                        )}
                      </div>

                      {config.abierto && config.cortado && (
                        <div className="flex items-center justify-end gap-2 flex-wrap pt-2 border-t border-slate-800/70">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-lg">
                            Turno 2
                          </span>

                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-slate-400">De</span>
                            <input
                              type="time"
                              value={d2}
                              onChange={(e) => handleActualizarDia(dia.key, 'desde2', e.target.value)}
                              className={`bg-slate-900 border rounded-xl px-2.5 py-1.5 text-xs text-white ${
                                superposicionCortado ? 'border-rose-500 text-rose-300' : 'border-slate-700'
                              }`}
                              required
                            />
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-slate-400">a</span>
                            <input
                              type="time"
                              value={h2}
                              onChange={(e) => handleActualizarDia(dia.key, 'hasta2', e.target.value)}
                              className={`bg-slate-900 border rounded-xl px-2.5 py-1.5 text-xs text-white ${
                                turno2Invalido ? 'border-rose-500 text-rose-300' : 'border-slate-700'
                              }`}
                              required
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => handleActualizarDia(dia.key, 'cortado', false)}
                            title="Quitar turno tarde (volver a horario corrido)"
                            className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 rounded-xl transition flex items-center gap-1 text-[11px] font-bold px-2"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Quitar</span>
                          </button>
                        </div>
                      )}

                      {turno1Invalido && (
                        <div className="flex items-center justify-between gap-2 flex-wrap pt-1.5 border-t border-rose-500/20 text-[11px] text-rose-300">
                          <span className="flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            Turno 1: el cierre ({config.hasta}) no puede ser anterior o igual a la apertura ({config.desde}).
                          </span>
                          {sugerenciaPM1 && (
                            <button
                              type="button"
                              onClick={() => handleActualizarDia(dia.key, 'hasta', sugerenciaPM1)}
                              className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 rounded-lg font-bold text-rose-200 transition"
                            >
                              ¿Quisiste decir {sugerenciaPM1} hs? Corregir
                            </button>
                          )}
                        </div>
                      )}

                      {superposicionCortado && (
                        <div className="flex items-center gap-1.5 pt-1.5 border-t border-rose-500/20 text-[11px] text-rose-300">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          <span>
                            El Turno 2 ({d2}) no puede empezar antes de que termine el Turno 1 ({config.hasta}).
                          </span>
                        </div>
                      )}

                      {turno2Invalido && (
                        <div className="flex items-center justify-between gap-2 flex-wrap pt-1.5 border-t border-rose-500/20 text-[11px] text-rose-300">
                          <span className="flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            Turno 2: el cierre ({h2}) no puede ser anterior o igual a la apertura ({d2}).
                          </span>
                          {sugerenciaPM2 && (
                            <button
                              type="button"
                              onClick={() => handleActualizarDia(dia.key, 'hasta2', sugerenciaPM2)}
                              className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 rounded-lg font-bold text-rose-200 transition"
                            >
                              ¿Quisiste decir {sugerenciaPM2} hs? Corregir
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-2xl text-xs transition shadow-lg"
            >
              Guardar Días y Horarios
            </button>
          </form>
        )}

        {/* PESTAÑA 4: CATÁLOGO */}
        {tab === 'catalogo' && (
          <form onSubmit={handleGuardarConfiguracion} className="space-y-6">
            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-indigo-400" />
                  Catálogo Visual / Fotos con Precio
                </h2>

                <label className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={mostrarPreciosCatalogo}
                    onChange={(e) => setMostrarPreciosCatalogo(e.target.checked)}
                    className="accent-indigo-500 w-3.5 h-3.5 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-slate-300">Mostrar precios en vista</span>
                </label>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Título del producto"
                    value={itemTitulo}
                    onChange={(e) => setItemTitulo(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Precio ($)"
                      value={itemPrecio}
                      onChange={(e) => setItemPrecio(e.target.value)}
                      disabled={!itemMostrarPrecio}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white disabled:opacity-40"
                    />
                    <label className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-300 cursor-pointer shrink-0 select-none">
                      <input
                        type="checkbox"
                        checked={itemMostrarPrecio}
                        onChange={(e) => setItemMostrarPrecio(e.target.checked)}
                        className="accent-indigo-500"
                      />
                      <span>Mostrar</span>
                    </label>
                  </div>
                </div>

                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'catalogo')}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-xs text-slate-400"
                />

                {itemImagenUrl && (
                  <div className="flex items-center gap-3 bg-slate-900 p-2 rounded-xl">
                    <img src={itemImagenUrl} alt="Preview" className="w-12 h-12 object-cover rounded-lg" />
                    <span className="text-xs text-emerald-400 font-bold">✓ Imagen lista</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleAgregarItemGaleria}
                  className="w-full bg-slate-800 hover:bg-slate-750 text-indigo-300 font-bold py-2.5 rounded-xl text-xs border border-indigo-500/30"
                >
                  + Agregar Foto al Catálogo
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {galeria.map((item, index) => {
                  const precioVisible = mostrarPreciosCatalogo && item.mostrar_precio !== false

                  return (
                    <div key={index} className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden relative">
                      <img src={item.imagen_url} alt={item.titulo} className="w-full h-28 object-cover" />
                      <div className="p-2.5 space-y-1.5">
                        <p className="font-bold text-xs text-white truncate">{item.titulo}</p>

                        <div className="flex items-center justify-between gap-1">
                          {item.precio ? (
                            precioVisible ? (
                              <p className="text-xs text-emerald-400 font-black">${item.precio}</p>
                            ) : (
                              <p className="text-[11px] text-slate-500 italic">Precio oculto</p>
                            )
                          ) : (
                            <span className="text-[10px] text-slate-600">Sin precio</span>
                          )}

                          {item.precio && (
                            <button
                              type="button"
                              onClick={() => handleTogglePrecioItem(index)}
                              className={`text-[10px] px-2 py-0.5 rounded-lg font-bold border transition ${
                                item.mostrar_precio !== false
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                  : 'bg-slate-900 text-slate-400 border-slate-700'
                              }`}
                            >
                              {item.mostrar_precio !== false ? 'Visible' : 'Oculto'}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="absolute top-2 left-2 flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleMoverItemGaleria(index, 'arriba')}
                          disabled={index === 0}
                          title="Mover arriba"
                          className="bg-slate-900/90 hover:bg-indigo-600 disabled:opacity-40 text-white p-1.5 rounded-lg text-xs transition"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoverItemGaleria(index, 'abajo')}
                          disabled={index === galeria.length - 1}
                          title="Mover abajo"
                          className="bg-slate-900/90 hover:bg-indigo-600 disabled:opacity-40 text-white p-1.5 rounded-lg text-xs transition"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleEliminarItemGaleria(index)}
                        className="absolute top-2 right-2 bg-rose-600 text-white p-1.5 rounded-lg text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-2xl text-xs transition shadow-lg"
            >
              Guardar Catálogo
            </button>
          </form>
        )}

        {/* PESTAÑA 5: PERFIL + SLUG */}
        {tab === 'marca' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            <form onSubmit={handleGuardarConfiguracion} className="lg:col-span-7 bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-6 shadow-xl">
              <div>
                <h2 className="text-lg font-black text-white">Datos del Negocio, Redes & Diseño</h2>
                <p className="text-xs text-slate-400">Configurá la foto de perfil, tu enlace personalizado y estilo</p>
              </div>

              {/* FOTO DE PERFIL */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Camera className="w-4 h-4 text-indigo-400" />
                  Foto de Perfil / Logo Oficial
                </label>
                
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-slate-900 border-2 border-indigo-500 overflow-hidden flex items-center justify-center shrink-0">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white font-black text-xl">{nombreNegocio?.charAt(0) || 'F'}</span>
                    )}
                  </div>

                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'logo')}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-xs text-slate-400"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">Formato cuadrado recomendado (PNG o JPG)</p>
                  </div>
                </div>
              </div>

              {/* SLUG */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <LinkIcon className="w-3.5 h-3.5 text-indigo-400" />
                  Tu Enlace Público (Link-in-bio)
                </label>
                <div className="flex items-center bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs">
                  <span className="text-slate-500 shrink-0">facilapp.com/</span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                    placeholder="mi-local"
                    className="bg-transparent text-white font-bold w-full focus:outline-none pl-1"
                    required
                  />
                </div>
                <p className="text-[10px] text-slate-500">Este es el link que compartirás con tus clientes.</p>
              </div>

              {/* DATOS PRINCIPALES */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Nombre</label>
                  <input
                    type="text"
                    value={nombreNegocio}
                    onChange={(e) => setNombreNegocio(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Ubicación</label>
                  <input
                    type="text"
                    value={ubicacion}
                    onChange={(e) => setUbicacion(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">WhatsApp de Notificaciones</label>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="5491122334455"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Descripción</label>
                  <input
                    type="text"
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white"
                  />
                </div>
              </div>

              {/* TIPOGRAFÍA & TAMAÑO */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Tipografía & Estilo</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">Fuente</label>
                    <select
                      value={tipoFuente}
                      onChange={(e) => setTipoFuente(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                    >
                      <option value="Plus Jakarta Sans">Moderna (Plus Jakarta Sans)</option>
                      <option value="Montserrat">Geométrica / Corporativa (Montserrat)</option>
                      <option value="Poppins">Redondeada / Amigable (Poppins)</option>
                      <option value="Outfit">Limpia / Tech (Outfit)</option>
                      <option value="Inter">Minimalista (Inter)</option>
                      <option value="Playfair Display">Elegante con serif (Playfair Display)</option>
                      <option value="Lora">Editorial Clásica (Lora)</option>
                      <option value="Cinzel">Premium / Lujo (Cinzel)</option>
                      <option value="Space Grotesk">Urbana / Estilo Poster (Space Grotesk)</option>
                      <option value="Oswald">Condensada / Fuerte (Oswald)</option>
                      <option value="Dancing Script">Manuscrita Cursiva (Dancing Script)</option>
                      <option value="Caveat">Manuscrita Casual (Caveat)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">Tamaño de Letra</label>
                    <select
                      value={tamanoFuente}
                      onChange={(e) => setTamanoFuente(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                    >
                      <option value="chico">Chico</option>
                      <option value="mediano">Mediano</option>
                      <option value="grande">Grande</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* COLORES Y FONDO DE LA TARJETA */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Colores y Personalización</h3>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Fondo General</label>
                    <input
                      type="color"
                      value={colorFondo}
                      onChange={(e) => setColorFondo(e.target.value)}
                      className="w-full h-10 bg-slate-900 border border-slate-800 rounded-xl cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Fondo Tarjeta</label>
                    <input
                      type="color"
                      value={colorCarta}
                      onChange={(e) => setColorCarta(e.target.value)}
                      className="w-full h-10 bg-slate-900 border border-slate-800 rounded-xl cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Color del Texto</label>
                    <input
                      type="color"
                      value={colorTexto}
                      onChange={(e) => setColorTexto(e.target.value)}
                      className="w-full h-10 bg-slate-900 border border-slate-800 rounded-xl cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Botón Principal</label>
                    <input
                      type="color"
                      value={colorPrincipal}
                      onChange={(e) => setColorPrincipal(e.target.value)}
                      className="w-full h-10 bg-slate-900 border border-slate-800 rounded-xl cursor-pointer"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-3">
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Imagen de Fondo para la Tarjeta (Opcional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'fondo_carta')}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-xs text-slate-400"
                  />
                  {fondoCartaUrl && (
                    <div className="flex items-center justify-between gap-3 bg-slate-900 p-2 rounded-xl mt-2">
                      <div className="flex items-center gap-2">
                        <img src={fondoCartaUrl} alt="Fondo Tarjeta" className="w-10 h-10 object-cover rounded-lg" />
                        <span className="text-[11px] text-emerald-400 font-bold">Imagen de tarjeta activa</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFondoCartaUrl('')}
                        className="text-rose-400 hover:text-rose-300 text-xs px-2 py-1 bg-rose-500/10 rounded-lg"
                      >
                        Quitar
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* REDES SOCIALES */}
              <div className="border-t border-slate-800 pt-4 space-y-3">
                <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Enlaces & Diseño de Redes Sociales</h3>
                
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">Diseño de visualización</label>
                    <select
                      value={estiloRedes}
                      onChange={(e) => setEstiloRedes(e.target.value as 'tarjetas' | 'solo_iconos')}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                    >
                      <option value="tarjetas">Lista en tarjetas (con nombre y usuario)</option>
                      <option value="solo_iconos">Fila de solo iconos (compacto)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">Color fondo de los botones</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={colorRedes}
                        onChange={(e) => setColorRedes(e.target.value)}
                        className="w-12 h-9 bg-slate-900 border border-slate-700 rounded-xl cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        value={colorRedes}
                        onChange={(e) => setColorRedes(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  {estiloRedes === 'solo_iconos' && (
                    <div className="sm:col-span-2 pt-2 border-t border-slate-800/80">
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">Etiqueta debajo del icono (Opcional)</label>
                      <select
                        value={textoIconosRedes}
                        onChange={(e) => setTextoIconosRedes(e.target.value as 'ninguno' | 'nombre' | 'usuario')}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                      >
                        <option value="ninguno">Solo el icono (sin texto)</option>
                        <option value="nombre">Mostrar nombre de la red (ej. Instagram)</option>
                        <option value="usuario">Mostrar usuario o detalle (ej. @usuario)</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">Plataforma</label>
                      <select
                        value={redPlataforma}
                        onChange={(e) => cambiarPlataformaRed(e.target.value as RedItem['plataforma'])}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                      >
                        <option value="whatsapp">WhatsApp</option>
                        <option value="instagram">Instagram</option>
                        <option value="facebook">Facebook</option>
                        <option value="tiktok">TikTok</option>
                        <option value="linkedin">LinkedIn</option>
                        <option value="youtube">YouTube</option>
                        <option value="web">Sitio Web</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">Texto del Botón</label>
                      <input
                        type="text"
                        placeholder="Ej. Instagram"
                        value={redNombre}
                        onChange={(e) => setRedNombre(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">Detalle (@ o número)</label>
                      <input
                        type="text"
                        placeholder="@usuario"
                        value={redUsuario}
                        onChange={(e) => setRedUsuario(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">URL / Link Directo</label>
                    <input
                      type="text"
                      placeholder="https://... (si lo dejas vacío se genera solo con tu usuario)"
                      value={redUrl}
                      onChange={(e) => setRedUrl(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleAgregarRed}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-indigo-300 font-bold py-2.5 rounded-xl text-xs border border-indigo-500/30 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Agregar Red Social
                  </button>
                </div>

                <div className="space-y-2">
                  {redes.map((r) => (
                    <div key={r.id} className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center shrink-0 border border-slate-800">
                          {renderIconoRed(r.plataforma)}
                        </div>
                        <div className="truncate">
                          <p className="text-xs font-bold text-white truncate">{r.nombreRed}</p>
                          <p className="text-[10px] text-slate-400 truncate">{r.usuarioODetalle} • {r.url}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-slate-400 hover:text-white"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button type="button" onClick={() => handleEliminarRed(r.id)} className="text-rose-400 p-1.5">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={cargando}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-2xl text-xs transition shadow-lg"
              >
                Guardar Todos los Cambios
              </button>
            </form>

            {/* PREVIEW EN TIEMPO REAL */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="sticky top-28 w-full max-w-[320px] bg-slate-900 border-4 border-slate-700 rounded-[40px] p-3 shadow-2xl overflow-hidden">
                <div className="w-20 h-4 bg-slate-800 rounded-full mx-auto mb-3"></div>

                <div 
                  className={`rounded-[30px] p-4 text-center transition-all duration-300 overflow-y-auto max-h-[550px] shadow-inner ${
                    tamanoFuente === 'chico' ? 'text-xs' : tamanoFuente === 'grande' ? 'text-base' : 'text-sm'
                  }`}
                  style={{ 
                    backgroundColor: colorFondo,
                    fontFamily: `'${tipoFuente}', sans-serif`
                  }}
                >
                  <div 
                    className="p-5 rounded-2xl shadow-lg border border-white/20 transition-all duration-300 relative overflow-hidden"
                    style={{ 
                      backgroundColor: colorCarta,
                      backgroundImage: fondoCartaUrl ? `url(${fondoCartaUrl})` : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      color: colorTexto
                    }}
                  >
                    {fondoCartaUrl && (
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] pointer-events-none"></div>
                    )}

                    <div className="relative z-10">
                      <div className="w-16 h-16 rounded-full mx-auto mb-2 bg-slate-900 border-2 border-white overflow-hidden flex items-center justify-center text-white font-black text-xl shadow">
                        {logoUrl ? <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" /> : nombreNegocio?.charAt(0) || 'L'}
                      </div>

                      <h3 className={`font-extrabold ${tamanoFuente === 'chico' ? 'text-xs' : tamanoFuente === 'grande' ? 'text-base' : 'text-sm'}`} style={{ color: colorTexto }}>{nombreNegocio || 'Tu Negocio'}</h3>
                      <p className={`${tamanoFuente === 'chico' ? 'text-[9px]' : tamanoFuente === 'grande' ? 'text-xs' : 'text-[10px]'} opacity-80`} style={{ color: colorTexto }}>{ubicacion || 'Tu Ubicación'}</p>
                      <p className={`${tamanoFuente === 'chico' ? 'text-[9px]' : tamanoFuente === 'grande' ? 'text-xs' : 'text-[10px]'} mt-1 opacity-80`} style={{ color: colorTexto }}>{descripcion || 'Descripción del negocio'}</p>

                      <div className="mt-4">
                        {estiloRedes === 'solo_iconos' ? (
                          <div className="flex flex-wrap items-start justify-center gap-2.5 mb-3">
                            {redes.map(r => (
                              <div key={r.id} className="flex flex-col items-center gap-1 max-w-[64px]">
                                <div
                                  style={{ backgroundColor: colorRedes }}
                                  className="w-9 h-9 rounded-xl border border-black/10 flex items-center justify-center shadow-sm"
                                >
                                  {renderIconoRed(r.plataforma)}
                                </div>
                                {textoIconosRedes !== 'ninguno' && (
                                  <span
                                    className={`${tamanoFuente === 'chico' ? 'text-[8px]' : tamanoFuente === 'grande' ? 'text-[11px]' : 'text-[9px]'} font-bold leading-tight truncate w-full text-center opacity-90`}
                                    style={{ color: colorTexto }}
                                  >
                                    {textoIconosRedes === 'nombre' ? r.nombreRed : r.usuarioODetalle}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="space-y-2 mb-3">
                            {redes.map(r => (
                              <div
                                key={r.id}
                                style={{ backgroundColor: colorRedes }}
                                className={`border border-black/10 p-2 rounded-xl flex items-center justify-between ${tamanoFuente === 'chico' ? 'text-[10px]' : tamanoFuente === 'grande' ? 'text-xs' : 'text-[11px]'} font-bold text-slate-800`}
                              >
                                <div className="flex items-center gap-2">
                                  {renderIconoRed(r.plataforma)}
                                  <span>{r.nombreRed}</span>
                                </div>
                                <span className="text-slate-400">›</span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div 
                          style={{ backgroundColor: colorPrincipal, color: '#ffffff' }}
                          className={`p-2.5 rounded-xl ${tamanoFuente === 'chico' ? 'text-[10px]' : tamanoFuente === 'grande' ? 'text-xs' : 'text-[11px]'} font-bold shadow`}
                        >
                          📅 Solicitar Turno / Pedido
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-center text-[10px] text-slate-500 mt-3 font-semibold flex items-center justify-center gap-1">
                  <Eye className="w-3 h-3" /> Vista previa en tiempo real
                </p>
              </div>
            </div>

          </div>
        )}

        {/* PESTAÑA 6: HISTORIAL Y BALANCES */}
        {tab === 'historial' && (
          <div className="space-y-6">
            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4">
              <div className="flex justify-between items-center flex-wrap gap-3">
                <div>
                  <h2 className="text-lg font-black text-white flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-indigo-400" />
                    Estadísticas & Balances Financieros
                  </h2>
                  <p className="text-xs text-slate-400">Control de ingresos por turnos finalizados</p>
                </div>

                <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 text-xs">
                  <button
                    onClick={() => setFiltroHistorial('todo')}
                    className={`px-3 py-1.5 rounded-xl font-bold transition ${filtroHistorial === 'todo' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                  >
                    Todo
                  </button>
                  <button
                    onClick={() => setFiltroHistorial('dia')}
                    className={`px-3 py-1.5 rounded-xl font-bold transition ${filtroHistorial === 'dia' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                  >
                    Por Día
                  </button>
                  <button
                    onClick={() => setFiltroHistorial('rango')}
                    className={`px-3 py-1.5 rounded-xl font-bold transition ${filtroHistorial === 'rango' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                  >
                    Desde - Hasta
                  </button>
                </div>
              </div>

              {filtroHistorial === 'dia' && (
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800 max-w-sm">
                  <span className="text-xs text-slate-400">Fecha:</span>
                  <input
                    type="date"
                    value={fechaFiltroHistorial}
                    onChange={(e) => setFechaFiltroHistorial(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-white"
                  />
                </div>
              )}

              {filtroHistorial === 'rango' && (
                <div className="flex flex-wrap items-center gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800 max-w-lg">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Desde:</span>
                    <input
                      type="date"
                      value={fechaDesdeHistorial}
                      onChange={(e) => setFechaDesdeHistorial(e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-white"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Hasta:</span>
                    <input
                      type="date"
                      value={fechaHastaHistorial}
                      onChange={(e) => setFechaHastaHistorial(e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-white"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Facturación Total
                  </span>
                  <p className="text-2xl font-black text-emerald-400 tracking-tight">
                    ${totalRecaudado.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-slate-500">Período seleccionado</p>
                </div>

                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <CalendarCheck2 className="w-3.5 h-3.5 text-sky-400" /> Turnos Finalizados
                  </span>
                  <p className="text-2xl font-black text-sky-400 tracking-tight">
                    {turnosFiltradosHistorial.length}
                  </p>
                  <p className="text-[10px] text-slate-500">Clientes atendidos</p>
                </div>

                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-indigo-400" /> Promedio / Turno
                  </span>
                  <p className="text-2xl font-black text-indigo-400 tracking-tight">
                    ${promedioPorTurno.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-slate-500">Ticket promedio</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
                <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                  Facturación por Día de la Semana ($)
                </h3>

                <div className="flex items-end justify-between h-44 pt-6 pb-2 px-2 bg-slate-950 rounded-2xl border border-slate-800">
                  {facturacionPorDiaSemana.map((monto, idx) => {
                    const porcentaje = Math.max((monto / maxVentaDia) * 100, 4)
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                        <span className="text-[9px] text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                          ${monto}
                        </span>
                        <div className="w-full max-w-[24px] bg-slate-800 rounded-lg overflow-hidden flex items-end h-28">
                          <div 
                            style={{ height: `${porcentaje}%` }} 
                            className="w-full bg-indigo-500 group-hover:bg-indigo-400 transition-all rounded-t-md"
                          ></div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">{diasSemana[idx]}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
                <h3 className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                  Servicios Más Vendidos
                </h3>

                <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800 max-h-48 overflow-y-auto">
                  {Object.keys(ventasPorServicio).length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-6">Sin registros suficientes para graficar.</p>
                  ) : (
                    Object.entries(ventasPorServicio).map(([nombre, datos]) => {
                      const porcentaje = Math.min((datos.total / (totalRecaudado || 1)) * 100, 100)
                      return (
                        <div key={nombre} className="space-y-1">
                          <div className="flex justify-between text-xs gap-2">
                            <span className="font-bold text-white truncate">{nombre} ({datos.cantidad})</span>
                            <span className="font-black text-emerald-400 shrink-0 whitespace-nowrap">${datos.total}</span>
                          </div>
                          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              style={{ width: `${porcentaje}%` }} 
                              className="h-full bg-emerald-500 rounded-full"
                            ></div>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            </div>

            {/* DETALLE DE TURNOS FACTURADOS + BOTÓN COMPROBANTE */}
            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-3 shadow-xl">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-sm font-bold text-slate-300">Detalle de Turnos Facturados</h3>
                <span className="text-[11px] text-slate-500">
                  Tocá "Comprobante" para ver o compartir el recibo
                </span>
              </div>

              <div className="space-y-2">
                {turnosFiltradosHistorial.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">No hay turnos finalizados en este período.</p>
                ) : (
                  turnosFiltradosHistorial.map((t) => {
                    const f = new Date(t.fecha_hora)
                    return (
                      <div key={t.id} className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800/80 flex justify-between items-center gap-2 flex-wrap">
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-xs text-white truncate">{t.cliente_nombre}</p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {t.servicios?.nombre || 'Servicio'} • {f.toLocaleDateString()} a las {f.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} hs
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setComprobanteTurno(t)}
                            className="px-2.5 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-xl text-[11px] font-bold flex items-center gap-1 transition"
                            title="Ver comprobante de atención"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Comprobante</span>
                          </button>

                          <span className="font-black text-emerald-400 text-sm bg-emerald-950/40 border border-emerald-900/50 px-2.5 py-1 rounded-xl whitespace-nowrap">
                            +${t.monto_cobrado}
                          </span>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* PESTAÑA 7: SUSCRIPCIÓN & PLAN (SOLO MERCADO PAGO) */}
        {tab === 'suscripcion' && (
          <div className="space-y-6 max-w-3xl">
            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-2">
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-indigo-400" />
                Tu Suscripción & Acceso
              </h2>
              <p className="text-xs text-slate-400">
                Información de tu plan y renovación automática con Mercado Pago
              </p>
            </div>

            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-slate-800">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Estado de la Cuenta
                  </span>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs font-black uppercase px-2.5 py-1 rounded-full ${
                      negocio?.estado === 'activo'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}>
                      {negocio?.estado === 'activo' ? 'Suscripción Activa' : 'Prueba Gratuita'}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      ({diasRestantes !== null && diasRestantes > 0 ? `${diasRestantes} días restantes` : 'Vencido'})
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Próximo Vencimiento
                  </span>
                  <span className="text-sm font-black text-white mt-1 block">
                    {negocio?.fecha_vencimiento 
                      ? new Date(negocio.fecha_vencimiento).toLocaleDateString() 
                      : 'Sin fecha'}
                  </span>
                </div>
              </div>

              <div className="bg-indigo-950/40 border border-indigo-500/30 p-6 rounded-2xl space-y-4">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-400" /> Plan Completo FacilApp
                  </span>
                  <p className="text-2xl font-black text-emerald-400">
                    ${PRECIO_SUSCRIPCION.toLocaleString()} <span className="text-xs text-slate-400 font-semibold">/ mes</span>
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Turnos ilimitados • 0% de comisiones por reserva • Activación instantánea
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handlePagarConMercadoPago}
                  disabled={pagandoMP}
                  className="w-full py-3.5 px-4 bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 rounded-2xl text-xs font-black flex items-center justify-center gap-2 transition shadow-lg"
                >
                  <CreditCard className="w-4 h-4" />
                  {pagandoMP ? 'Conectando con Mercado Pago...' : `Renovar 30 días con Mercado Pago ($${PRECIO_SUSCRIPCION.toLocaleString()})`}
                </button>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>¿Cómo funciona la renovación?</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Al completar el pago con tarjeta, dinero en cuenta o cualquier medio habilitado en Mercado Pago, el sistema acredita automáticamente 30 días adicionales a partir de tu fecha de vencimiento actual sin necesidad de enviar comprobantes.
                </p>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* MODAL COMPROBANTE NO FISCAL */}
      {comprobanteTurno && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setComprobanteTurno(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-3xl max-w-sm w-full p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-400" /> Vista de Comprobante
              </span>
              <button
                type="button"
                onClick={() => setComprobanteTurno(null)}
                className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl border border-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* TICKET / COMPROBANTE IMPRIMIBLE */}
            <div
              id="area-impresion-comprobante"
              className="bg-white text-slate-900 rounded-2xl p-6 shadow-inner space-y-4 border border-slate-200"
            >
              {/* Encabezado del negocio */}
              <div className="text-center border-b border-dashed border-slate-300 pb-4 space-y-1.5">
                {logoUrl && (
                  <img
                    src={logoUrl}
                    alt={negocio?.nombre || 'Logo'}
                    className="w-12 h-12 rounded-full object-cover mx-auto border border-slate-200"
                  />
                )}
                <h4 className="font-black text-base text-slate-900 leading-tight">
                  {negocio?.nombre || 'Mi Negocio'}
                </h4>
                {ubicacion && (
                  <p className="text-[11px] text-slate-500">{ubicacion}</p>
                )}
                <div className="pt-1">
                  <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full border border-slate-200">
                    Comprobante de Servicio
                  </span>
                </div>
              </div>

              {/* Datos del turno */}
              {(() => {
                const fechaObj = new Date(comprobanteTurno.fecha_hora)
                const fechaFormateada = fechaObj.toLocaleDateString('es-AR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                })
                const horaFormateada = fechaObj.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })
                const codigoCorto = String(comprobanteTurno.id || '').slice(0, 8).toUpperCase()

                return (
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Comprobante N°</span>
                      <span className="font-mono font-bold text-slate-700">#{codigoCorto}</span>
                    </div>

                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Cliente:</span>
                      <span className="font-bold text-slate-900 text-right truncate">
                        {comprobanteTurno.cliente_nombre}
                      </span>
                    </div>

                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Servicio:</span>
                      <span className="font-bold text-slate-900 text-right">
                        {comprobanteTurno.servicios?.nombre || 'Servicio general'}
                      </span>
                    </div>

                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Fecha:</span>
                      <span className="font-semibold text-slate-800">{fechaFormateada}</span>
                    </div>

                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Hora:</span>
                      <span className="font-semibold text-slate-800">{horaFormateada} hs</span>
                    </div>

                    <div className="border-t border-dashed border-slate-300 pt-3 mt-3 flex items-center justify-between">
                      <span className="font-extrabold text-xs uppercase text-slate-700">Total Abonado</span>
                      <span className="text-xl font-black text-emerald-600">
                        ${Number(comprobanteTurno.monto_cobrado || 0).toLocaleString('es-AR')}
                      </span>
                    </div>
                  </div>
                )
              })()}

              {/* Pie aclaratorio no fiscal */}
              <div className="border-t border-dashed border-slate-300 pt-3 text-center space-y-1">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Servicio Finalizado
                </p>
                <p className="text-[9px] text-slate-400">
                  Documento interno de control — No válido como factura fiscal.
                </p>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => enviarComprobanteWhatsApp(comprobanteTurno)}
                className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition shadow"
              >
                <FaWhatsapp className="w-4 h-4" /> Enviar por WA
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 border border-slate-700 transition"
              >
                <Printer className="w-4 h-4" /> Imprimir / PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VENTANA MODAL EXPLICATIVA POR MÓDULO */}
      {modalGuiaModulo && GUIAS_POR_MODULO[modalGuiaModulo] && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={cerrarModalGuia}
        >
          <div
            className="bg-slate-900 border border-indigo-500/40 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3.5">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Guía de sección
                </span>
                <h3 className="text-lg font-black text-white mt-1.5">
                  {GUIAS_POR_MODULO[modalGuiaModulo]!.titulo}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {GUIAS_POR_MODULO[modalGuiaModulo]!.subtitulo}
                </p>
              </div>

              <button
                type="button"
                onClick={cerrarModalGuia}
                className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl border border-slate-800 transition shrink-0"
                aria-label="Cerrar guía"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ul className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
              {GUIAS_POR_MODULO[modalGuiaModulo]!.vinetas.map((item, i) => (
                <li
                  key={i}
                  className={`p-3.5 rounded-2xl border space-y-1 ${
                    item.destacado
                      ? 'bg-indigo-950/40 border-indigo-500/40'
                      : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                      item.destacado ? 'bg-amber-400' : 'bg-indigo-400'
                    }`} />
                    <div>
                      <p className={`text-xs font-extrabold ${
                        item.destacado ? 'text-amber-300' : 'text-white'
                      }`}>
                        {item.titulo}
                      </p>
                      <p className="text-[11px] text-slate-300 leading-relaxed mt-0.5">
                        {item.detalle}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={cerrarModalGuia}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-2xl transition shadow-lg"
            >
              ¡Entendido!
            </button>
          </div>
        </div>
      )}

      {/* MENÚ DE NAVEGACIÓN INFERIOR */}
      <nav className="fixed bottom-4 inset-x-0 z-40 px-3 flex justify-center pointer-events-none">
        <div className="pointer-events-auto max-w-full flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar bg-slate-900/90 backdrop-blur-2xl border border-white/15 px-3 py-2 rounded-[26px] shadow-[0_18px_45px_-10px_rgba(0,0,0,0.95),0_0_28px_-4px_rgba(139,92,246,0.35)]">
          <button
            onClick={() => setTab('turnos')}
            className={`relative shrink-0 flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-2xl transition-all duration-200 ${
              tab === 'turnos'
                ? 'bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-lg shadow-violet-500/40 scale-105'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <div className="relative">
              <Calendar className="w-5 h-5" />
              {turnosPendientes.length > 0 && (
                <span className="absolute -top-1.5 -right-2.5 bg-rose-500 text-white text-[9px] min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full font-black ring-2 ring-slate-900">
                  {turnosPendientes.length}
                </span>
              )}
            </div>
            <span className="text-[11px] font-bold tracking-tight">Turnos</span>
          </button>

          <button
            onClick={() => setTab('servicios')}
            className={`shrink-0 flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-2xl transition-all duration-200 ${
              tab === 'servicios'
                ? 'bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-lg shadow-violet-500/40 scale-105'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Briefcase className="w-5 h-5" />
            <span className="text-[11px] font-bold tracking-tight">Servicios</span>
          </button>

          <button
            onClick={() => setTab('horarios')}
            className={`shrink-0 flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-2xl transition-all duration-200 ${
              tab === 'horarios'
                ? 'bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-lg shadow-violet-500/40 scale-105'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Clock className="w-5 h-5" />
            <span className="text-[11px] font-bold tracking-tight">Horarios</span>
          </button>

          <button
            onClick={() => setTab('catalogo')}
            className={`shrink-0 flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-2xl transition-all duration-200 ${
              tab === 'catalogo'
                ? 'bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-lg shadow-violet-500/40 scale-105'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <ImageIcon className="w-5 h-5" />
            <span className="text-[11px] font-bold tracking-tight">Catálogo</span>
          </button>

          <button
            onClick={() => setTab('marca')}
            className={`shrink-0 flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-2xl transition-all duration-200 ${
              tab === 'marca'
                ? 'bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-lg shadow-violet-500/40 scale-105'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[11px] font-bold tracking-tight">Perfil</span>
          </button>

          <button
            onClick={() => setTab('historial')}
            className={`shrink-0 flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-2xl transition-all duration-200 ${
              tab === 'historial'
                ? 'bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-lg shadow-violet-500/40 scale-105'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="text-[11px] font-bold tracking-tight">Balances</span>
          </button>

          <button
            onClick={() => setTab('suscripcion')}
            className={`shrink-0 flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-2xl transition-all duration-200 ${
              tab === 'suscripcion'
                ? 'bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-lg shadow-violet-500/40 scale-105'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <CreditCard className="w-5 h-5" />
            <span className="text-[11px] font-bold tracking-tight">Suscripción</span>
          </button>
        </div>
      </nav>
    </div>
  )
}