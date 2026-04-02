// Domain types matching backend ERD v5.0

export interface Rol {
  codigo: string
  nombre: string
  descripcion: string | null
}

export interface EstadoPedido {
  codigo: string
  nombre: string
  descripcion: string | null
  orden: number
  es_terminal: boolean
}

export interface FormaPago {
  codigo: string
  nombre: string
  habilitado: boolean
}

export interface Usuario {
  id: number
  nombre: string
  apellido: string
  email: string
  telefono: string | null
  activo: boolean
  creado_en: string
  actualizado_en: string
  roles: string[]
}

export interface Categoria {
  id: number
  nombre: string
  descripcion: string | null
  imagen: string | null
  padre_id: number | null
  children?: Categoria[]
}

export interface Ingrediente {
  id: number
  nombre: string
  descripcion: string | null
  es_alergeno: boolean
}

export interface Producto {
  id: number
  nombre: string
  descripcion: string | null
  imagen: string | null
  precio_base: number
  stock_cantidad: number
  disponible: boolean
  categorias: Categoria[]
  ingredientes: (Ingrediente & { es_removible: boolean })[]
}

export interface CartItem {
  producto_id: number
  nombre: string
  precio: number
  imagen: string | null
  cantidad: number
  exclusiones: number[] // IDs de ingredientes excluidos
}

export interface DireccionEntrega {
  id: number
  usuario_id: number
  alias: string | null
  calle: string
  numero: string | null
  piso: string | null
  departamento: string | null
  ciudad: string
  codigo_postal: string
  referencia: string | null
  es_predeterminada: boolean
}

export interface DetallePedido {
  id: number
  pedido_id: number
  producto_id: number
  nombre_snapshot: string
  precio_snapshot: number
  cantidad: number
  subtotal: number
  personalizacion: Record<string, unknown> | null
}

export interface HistorialEntry {
  id: number
  estado_codigo: string
  usuario_id: number
  comentario: string | null
  creado_en: string
}

export interface PedidoListItem {
  id: number
  estado_codigo: string
  forma_pago_codigo: string
  total: number
  creado_en: string
  item_count: number
}

export interface Pedido {
  id: number
  usuario_id: number
  estado_codigo: string
  direccion_id: number | null
  forma_pago_codigo: string
  costo_envio: number
  total: number
  direccion_snapshot: Record<string, string | null> | null
  notas: string | null
  creado_en: string
  actualizado_en: string
  detalles: DetallePedido[]
  historial: HistorialEntry[]
}

export interface Pago {
  id: number
  pedido_id: number
  monto: number
  mp_payment_id: number | null
  mp_status: string
  external_reference: string
  idempotency_key: string
  creado_en: string
  actualizado_en: string
}

// API response types
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  size: number
  pages: number
}

export interface ApiError {
  detail: string
  code: string
  field: string | null
}
