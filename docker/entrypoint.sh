#!/bin/sh
# Render gives the port in $PORT
PORT="${PORT:-10000}"
sed -i "s/Listen 80/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf
# Create or update the database tables (safe to run every time)
php /var/www/backend/database/setup.php || echo "Database setup failed: check the DB_* environment variables"
exec apache2-foreground
