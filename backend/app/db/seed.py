"""Idempotent seed script for initial + demo data.

Usage: python -m app.db.seed

Loads:
  - 4 roles (ADMIN, STOCK, PEDIDOS, CLIENT)
  - 6 order states (PENDIENTE, CONFIRMADO, EN_PREP, EN_CAMINO, ENTREGADO, CANCELADO)
  - 3 payment methods (MERCADOPAGO, EFECTIVO, TRANSFERENCIA)
  - 1 admin user (admin@foodstore.com / Admin1234!)
  - 3 test users (stock, pedidos, client) with roles
  - 8 categories (2 with subcategories)
  - 12 ingredients (4 allergens)
  - 15 products with stock, categories, and ingredients
  - 3 delivery addresses for client user
  - 2 system config entries
"""

import asyncio

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import async_session_factory
from app.core.security import hash_password


async def seed() -> None:
    """Run idempotent seed inserts."""
    async with async_session_factory() as session:
        session: AsyncSession

        # ---------------------------------------------------------------
        # 1. Roles
        # ---------------------------------------------------------------
        await session.execute(
            text("""
                INSERT INTO rol (codigo, nombre, descripcion)
                VALUES
                    ('ADMIN', 'Administrador', 'Control total del sistema'),
                    ('STOCK', 'Gestor de Stock', 'Gestión de catálogo e inventario'),
                    ('PEDIDOS', 'Gestor de Pedidos', 'Gestión del ciclo de vida de pedidos'),
                    ('CLIENT', 'Cliente', 'Usuario final de la tienda')
                ON CONFLICT (codigo) DO NOTHING
            """)
        )

        # ---------------------------------------------------------------
        # 2. EstadoPedido
        # ---------------------------------------------------------------
        await session.execute(
            text("""
                INSERT INTO estado_pedido (codigo, nombre, descripcion, orden, es_terminal)
                VALUES
                    ('PENDIENTE',   'Pendiente',       'Pedido creado, esperando pago',    1, false),
                    ('CONFIRMADO',  'Confirmado',      'Pago aprobado, stock reservado',   2, false),
                    ('EN_PREP',     'En Preparación',  'Pedido en preparación',            3, false),
                    ('EN_CAMINO',   'En Camino',       'Pedido en camino al cliente',      4, false),
                    ('ENTREGADO',   'Entregado',       'Pedido entregado al cliente',      5, true),
                    ('CANCELADO',   'Cancelado',       'Pedido cancelado',                 6, true)
                ON CONFLICT (codigo) DO NOTHING
            """)
        )

        # ---------------------------------------------------------------
        # 3. FormaPago
        # ---------------------------------------------------------------
        await session.execute(
            text("""
                INSERT INTO forma_pago (codigo, nombre, habilitado)
                VALUES
                    ('MERCADOPAGO',   'MercadoPago',    true),
                    ('EFECTIVO',      'Efectivo',       true),
                    ('TRANSFERENCIA', 'Transferencia',  true)
                ON CONFLICT (codigo) DO NOTHING
            """)
        )

        # ---------------------------------------------------------------
        # 4. Admin user
        # ---------------------------------------------------------------
        admin_hash = hash_password("Admin1234!")

        await session.execute(
            text("""
                INSERT INTO usuario (nombre, apellido, email, password_hash, activo, creado_en, actualizado_en)
                VALUES (:nombre, :apellido, :email, :password_hash, true, NOW(), NOW())
                ON CONFLICT (email) DO NOTHING
            """),
            {
                "nombre": "Admin",
                "apellido": "FoodStore",
                "email": "admin@foodstore.com",
                "password_hash": admin_hash,
            },
        )

        # ---------------------------------------------------------------
        # 5. UsuarioRol (admin -> ADMIN)
        # ---------------------------------------------------------------
        await session.execute(
            text("""
                INSERT INTO usuario_rol (usuario_id, rol_codigo)
                SELECT u.id, 'ADMIN'
                FROM usuario u
                WHERE u.email = 'admin@foodstore.com'
                ON CONFLICT (usuario_id, rol_codigo) DO NOTHING
            """)
        )

        await session.commit()
        print("Base seed completed (roles, estados, formas pago, admin).")

        # ---------------------------------------------------------------
        # 6. Test users (stock, pedidos, client)
        # ---------------------------------------------------------------
        client_hash = hash_password("Client1234!")
        stock_hash = hash_password("Stock1234!")
        pedidos_hash = hash_password("Pedidos1234!")

        await session.execute(
            text("""
                INSERT INTO usuario (nombre, apellido, email, password_hash, telefono, activo, creado_en, actualizado_en)
                VALUES
                    (:n1, :a1, :e1, :h1, :t1, true, NOW(), NOW()),
                    (:n2, :a2, :e2, :h2, :t2, true, NOW(), NOW()),
                    (:n3, :a3, :e3, :h3, :t3, true, NOW(), NOW())
                ON CONFLICT (email) DO NOTHING
            """),
            {
                "n1": "María",    "a1": "González",  "e1": "cliente@foodstore.com",
                "h1": client_hash,  "t1": "+54 11 5555-1001",
                "n2": "Carlos",   "a2": "López",     "e2": "stock@foodstore.com",
                "h2": stock_hash,   "t2": "+54 11 5555-1002",
                "n3": "Laura",    "a3": "Martínez",  "e3": "pedidos@foodstore.com",
                "h3": pedidos_hash, "t3": "+54 11 5555-1003",
            },
        )

        # Assign roles to test users
        for email, rol in [
            ("cliente@foodstore.com", "CLIENT"),
            ("stock@foodstore.com", "STOCK"),
            ("pedidos@foodstore.com", "PEDIDOS"),
        ]:
            await session.execute(
                text("""
                    INSERT INTO usuario_rol (usuario_id, rol_codigo)
                    SELECT u.id, :rol
                    FROM usuario u
                    WHERE u.email = :email
                    ON CONFLICT (usuario_id, rol_codigo) DO NOTHING
                """),
                {"email": email, "rol": rol},
            )

        await session.commit()
        print("Test users seeded (cliente, stock, pedidos).")

        # ---------------------------------------------------------------
        # 7. Categories (root + subcategories)
        # ---------------------------------------------------------------
        await session.execute(
            text("""
                INSERT INTO categoria (id, nombre, descripcion, padre_id, creado_en, actualizado_en)
                VALUES
                    (1, 'Pizzas',       'Pizzas artesanales a la piedra',     NULL, NOW(), NOW()),
                    (2, 'Empanadas',    'Empanadas al horno y fritas',       NULL, NOW(), NOW()),
                    (3, 'Hamburguesas', 'Hamburguesas gourmet artesanales',  NULL, NOW(), NOW()),
                    (4, 'Bebidas',      'Gaseosas, aguas y jugos',           NULL, NOW(), NOW()),
                    (5, 'Postres',      'Postres caseros y helados',         NULL, NOW(), NOW()),
                    (6, 'Pizzas Especiales', 'Pizzas premium con ingredientes seleccionados', 1, NOW(), NOW()),
                    (7, 'Bebidas Sin Alcohol', 'Gaseosas, aguas minerales y jugos naturales', 4, NOW(), NOW()),
                    (8, 'Bebidas Con Alcohol', 'Cervezas artesanales y vinos',                4, NOW(), NOW())
                ON CONFLICT (id) DO NOTHING
            """)
        )

        # Reset sequence to avoid conflicts on future inserts
        await session.execute(
            text("SELECT setval('categoria_id_seq', (SELECT COALESCE(MAX(id), 0) FROM categoria))")
        )

        await session.commit()
        print("Categories seeded (8 categories, 2 with subcategories).")

        # ---------------------------------------------------------------
        # 8. Ingredients (including allergens)
        # ---------------------------------------------------------------
        await session.execute(
            text("""
                INSERT INTO ingrediente (id, nombre, descripcion, es_alergeno, creado_en, actualizado_en)
                VALUES
                    (1,  'Mozzarella',       'Queso mozzarella',                   true,  NOW(), NOW()),
                    (2,  'Tomate',           'Salsa de tomate casera',             false, NOW(), NOW()),
                    (3,  'Jamón',            'Jamón cocido natural',               false, NOW(), NOW()),
                    (4,  'Cebolla',          'Cebolla blanca',                     false, NOW(), NOW()),
                    (5,  'Huevo',            'Huevo de gallina',                   true,  NOW(), NOW()),
                    (6,  'Harina de trigo',  'Harina 000 para masas',              true,  NOW(), NOW()),
                    (7,  'Carne vacuna',     'Carne de res molida premium',        false, NOW(), NOW()),
                    (8,  'Lechuga',          'Lechuga fresca crespa',              false, NOW(), NOW()),
                    (9,  'Aceitunas',        'Aceitunas verdes descarozadas',      false, NOW(), NOW()),
                    (10, 'Maní',             'Maní tostado (alérgeno)',            true,  NOW(), NOW()),
                    (11, 'Panceta',          'Panceta ahumada artesanal',          false, NOW(), NOW()),
                    (12, 'Cheddar',          'Queso cheddar fundido',             true,  NOW(), NOW())
                ON CONFLICT (id) DO NOTHING
            """)
        )

        await session.execute(
            text("SELECT setval('ingrediente_id_seq', (SELECT COALESCE(MAX(id), 0) FROM ingrediente))")
        )

        await session.commit()
        print("Ingredients seeded (12 ingredients, 4 allergens).")

        # ---------------------------------------------------------------
        # 9. Products
        # ---------------------------------------------------------------
        await session.execute(
            text("""
                INSERT INTO producto (id, nombre, descripcion, precio_base, stock_cantidad, disponible, creado_en, actualizado_en)
                VALUES
                    (1,  'Pizza Margherita',          'Clásica con tomate, mozzarella y albahaca',                1500.00,  50, true, NOW(), NOW()),
                    (2,  'Pizza Napolitana',          'Tomate, mozzarella, aceitunas y anchoas',                  1700.00,  40, true, NOW(), NOW()),
                    (3,  'Pizza Fugazzeta',           'Mozzarella y cebolla caramelizada',                       1600.00,  35, true, NOW(), NOW()),
                    (4,  'Pizza Cuatro Quesos',       'Mozzarella, cheddar, roquefort y parmesano',              2200.00,  25, true, NOW(), NOW()),
                    (5,  'Empanada de Carne',         'Carne cortada a cuchillo con especias',                    350.00, 100, true, NOW(), NOW()),
                    (6,  'Empanada de Jamón y Queso', 'Jamón cocido y mozzarella fundida',                        350.00,  80, true, NOW(), NOW()),
                    (7,  'Empanada de Verdura',       'Acelga, cebolla, huevo y condimentos',                     320.00,  60, true, NOW(), NOW()),
                    (8,  'Hamburguesa Clásica',       'Medallón 200g, lechuga, tomate y cebolla',               1800.00,  45, true, NOW(), NOW()),
                    (9,  'Hamburguesa Doble Bacon',   'Doble medallón, panceta, cheddar y cebolla crispy',      2500.00,  30, true, NOW(), NOW()),
                    (10, 'Hamburguesa Veggie',        'Medallón de lentejas, lechuga, tomate y aderezo',        1600.00,  20, true, NOW(), NOW()),
                    (11, 'Coca-Cola 500ml',           'Gaseosa Coca-Cola línea regular 500ml',                    800.00, 200, true, NOW(), NOW()),
                    (12, 'Agua Mineral 500ml',        'Agua mineral sin gas 500ml',                               500.00, 200, true, NOW(), NOW()),
                    (13, 'Cerveza Artesanal IPA',     'IPA artesanal 473ml, amargor medio',                      1200.00,  60, true, NOW(), NOW()),
                    (14, 'Flan Casero',               'Flan de huevo con caramelo y crema',                       900.00,  30, true, NOW(), NOW()),
                    (15, 'Brownie con Helado',        'Brownie de chocolate con helado de vainilla y maní',      1100.00,  25, true, NOW(), NOW())
                ON CONFLICT (id) DO NOTHING
            """)
        )

        await session.execute(
            text("SELECT setval('producto_id_seq', (SELECT COALESCE(MAX(id), 0) FROM producto))")
        )

        await session.commit()
        print("Products seeded (15 products with stock).")

        # ---------------------------------------------------------------
        # 10. ProductoCategoria (M2M: product → category)
        # ---------------------------------------------------------------
        await session.execute(
            text("""
                INSERT INTO producto_categoria (producto_id, categoria_id)
                VALUES
                    -- Pizzas
                    (1, 1), (2, 1), (3, 1),
                    (4, 1), (4, 6),
                    -- Empanadas
                    (5, 2), (6, 2), (7, 2),
                    -- Hamburguesas
                    (8, 3), (9, 3), (10, 3),
                    -- Bebidas
                    (11, 4), (11, 7),
                    (12, 4), (12, 7),
                    (13, 4), (13, 8),
                    -- Postres
                    (14, 5), (15, 5)
                ON CONFLICT (producto_id, categoria_id) DO NOTHING
            """)
        )

        # ---------------------------------------------------------------
        # 11. ProductoIngrediente (M2M: product → ingredient)
        # ---------------------------------------------------------------
        await session.execute(
            text("""
                INSERT INTO producto_ingrediente (producto_id, ingrediente_id, es_removible)
                VALUES
                    -- Pizza Margherita: mozzarella, tomate, harina
                    (1, 1, false), (1, 2, true),  (1, 6, false),
                    -- Pizza Napolitana: mozzarella, tomate, aceitunas, harina
                    (2, 1, false), (2, 2, true),  (2, 9, true),  (2, 6, false),
                    -- Pizza Fugazzeta: mozzarella, cebolla, harina
                    (3, 1, false), (3, 4, true),  (3, 6, false),
                    -- Pizza Cuatro Quesos: mozzarella, cheddar, harina
                    (4, 1, false), (4, 12, false), (4, 6, false),
                    -- Empanada de Carne: carne, cebolla, huevo, harina
                    (5, 7, false), (5, 4, true),  (5, 5, false), (5, 6, false),
                    -- Empanada J&Q: jamón, mozzarella, harina
                    (6, 3, false), (6, 1, false), (6, 6, false),
                    -- Empanada Verdura: cebolla, huevo, harina
                    (7, 4, false), (7, 5, false), (7, 6, false),
                    -- Hamburguesa Clásica: carne, lechuga, tomate, cebolla, harina (pan)
                    (8, 7, false), (8, 8, true),  (8, 2, true),  (8, 4, true), (8, 6, false),
                    -- Hamburguesa Doble Bacon: carne, panceta, cheddar, cebolla, harina
                    (9, 7, false), (9, 11, true), (9, 12, true), (9, 4, true), (9, 6, false),
                    -- Hamburguesa Veggie: lechuga, tomate, harina
                    (10, 8, true), (10, 2, true), (10, 6, false),
                    -- Flan: huevo
                    (14, 5, false),
                    -- Brownie: huevo, maní
                    (15, 5, false), (15, 10, false)
                ON CONFLICT (producto_id, ingrediente_id) DO NOTHING
            """)
        )

        await session.commit()
        print("Product associations seeded (categories + ingredients).")

        # ---------------------------------------------------------------
        # 12. Delivery addresses for client user
        # ---------------------------------------------------------------
        await session.execute(
            text("""
                INSERT INTO direccion_entrega (id, usuario_id, alias, calle, numero, piso, departamento, ciudad, codigo_postal, referencia, es_predeterminada, creado_en, actualizado_en)
                SELECT
                    v.id, u.id, v.alias, v.calle, v.numero, v.piso, v.depto, v.ciudad, v.cp, v.ref, v.predet, NOW(), NOW()
                FROM usuario u
                CROSS JOIN (VALUES
                    (1, 'Casa',    'Av. Corrientes', '1234', '3',  'A',  'CABA',       '1043', 'Timbre 3A',              true),
                    (2, 'Trabajo', 'Av. Santa Fe',   '2500', '10', '5B', 'CABA',       '1123', 'Oficina 5B, torre sur',  false),
                    (3, 'Mamá',    'Calle Mitre',    '890',  NULL, NULL,  'San Isidro', '1642', 'Casa con rejas blancas', false)
                ) AS v(id, alias, calle, numero, piso, depto, ciudad, cp, ref, predet)
                WHERE u.email = 'cliente@foodstore.com'
                ON CONFLICT (id) DO NOTHING
            """)
        )

        await session.execute(
            text("SELECT setval('direccion_entrega_id_seq', (SELECT COALESCE(MAX(id), 0) FROM direccion_entrega))")
        )

        await session.commit()
        print("Delivery addresses seeded (3 for client user).")

        # ---------------------------------------------------------------
        # 13. System configuration
        # ---------------------------------------------------------------
        await session.execute(
            text("""
                INSERT INTO configuracion (clave, valor, descripcion, actualizado_en)
                VALUES
                    ('costo_envio_default', '500.00', 'Costo de envío por defecto en pesos', NOW()),
                    ('pedido_minimo',       '1500.00', 'Monto mínimo para realizar un pedido en pesos', NOW())
                ON CONFLICT (clave) DO NOTHING
            """)
        )

        await session.commit()
        print("System configuration seeded.")
        print("")
        print("=== SEED COMPLETO ===")
        print("Usuarios de prueba:")
        print("  - admin@foodstore.com    / Admin1234!    (ADMIN)")
        print("  - cliente@foodstore.com  / Client1234!   (CLIENT)")
        print("  - stock@foodstore.com    / Stock1234!    (STOCK)")
        print("  - pedidos@foodstore.com  / Pedidos1234!  (PEDIDOS)")


if __name__ == "__main__":
    asyncio.run(seed())


# Allow running as module: python -m app.db.seed
