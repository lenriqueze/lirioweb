-- =====================================================================
-- PERMITIR QUE LOS ADMINISTRADORES VEAN TODOS LOS CLIENTES
-- =====================================================================
-- Ejecuta esto después de 04_add_admins.sql.
-- =====================================================================

create policy "Los admins ven todos los clientes" on customers
  for select using (is_admin());

create policy "Los admins ven todas las direcciones" on customer_addresses
  for select using (is_admin());
